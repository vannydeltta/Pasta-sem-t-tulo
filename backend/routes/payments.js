const express = require('express');
const { body, validationResult } = require('express-validator');
const { run, get, all } = require('../database/init');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/payments
// @desc    Obter pagamentos
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    let payments;

    if (req.user.user_type === 'client') {
      // Clientes veem seus próprios pagamentos
      payments = await all(`
        SELECT p.*, c.service_type, c.scheduled_date
        FROM payments p
        JOIN cleanings c ON p.cleaning_id = c.id
        WHERE c.client_id = ?
        ORDER BY p.created_at DESC
      `, [req.user.id]);
    } else if (req.user.user_type === 'cleaner') {
      // Cleaners veem pagamentos relacionados às suas limpezas
      payments = await all(`
        SELECT p.*, c.service_type, c.scheduled_date, u.name as client_name
        FROM payments p
        JOIN cleanings c ON p.cleaning_id = c.id
        JOIN users u ON c.client_id = u.id
        WHERE c.cleaner_id = ?
        ORDER BY p.created_at DESC
      `, [req.user.id]);
    } else {
      // Admin vê todos
      payments = await all(`
        SELECT p.*, c.service_type, c.scheduled_date,
               cu.name as client_name, clu.name as cleaner_name
        FROM payments p
        JOIN cleanings c ON p.cleaning_id = c.id
        LEFT JOIN users cu ON c.client_id = cu.id
        LEFT JOIN users clu ON c.cleaner_id = clu.id
        ORDER BY p.created_at DESC
      `);
    }

    res.json({ payments });
  } catch (error) {
    console.error('Erro ao obter pagamentos:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   GET /api/payments/:id
// @desc    Obter pagamento específico
// @access  Private
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const payment = await get(`
      SELECT p.*, c.service_type, c.scheduled_date,
             cu.name as client_name, clu.name as cleaner_name
      FROM payments p
      JOIN cleanings c ON p.cleaning_id = c.id
      LEFT JOIN users cu ON c.client_id = cu.id
      LEFT JOIN users clu ON c.cleaner_id = clu.id
      WHERE p.id = ?
    `, [id]);

    if (!payment) {
      return res.status(404).json({ error: 'Pagamento não encontrado' });
    }

    // Verificar permissões
    const cleaning = await get('SELECT client_id, cleaner_id FROM cleanings WHERE id = ?', [payment.cleaning_id]);
    if (req.user.user_type === 'client' && cleaning.client_id !== req.user.id) {
      return res.status(403).json({ error: 'Acesso negado' });
    }
    if (req.user.user_type === 'cleaner' && cleaning.cleaner_id !== req.user.id) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    res.json({ payment });
  } catch (error) {
    console.error('Erro ao obter pagamento:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   POST /api/payments
// @desc    Criar novo pagamento
// @access  Private
router.post('/', authenticateToken, [
  body('cleaning_id').isInt().withMessage('ID da limpeza inválido'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Valor deve ser maior que 0'),
  body('payment_method').isIn(['credit_card', 'debit_card', 'pix', 'bank_transfer', 'cash']).withMessage('Método de pagamento inválido'),
  body('description').optional()
], async (req, res) => {
  try {
    // Verificar validações
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { cleaning_id, amount, payment_method, description } = req.body;

    // Verificar se a limpeza existe e pertence ao usuário
    const cleaning = await get('SELECT * FROM cleanings WHERE id = ?', [cleaning_id]);
    if (!cleaning) {
      return res.status(404).json({ error: 'Limpeza não encontrada' });
    }

    if (req.user.user_type === 'client' && cleaning.client_id !== req.user.id) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    // Verificar se já existe um pagamento para esta limpeza
    const existingPayment = await get('SELECT id FROM payments WHERE cleaning_id = ?', [cleaning_id]);
    if (existingPayment) {
      return res.status(400).json({ error: 'Já existe um pagamento para esta limpeza' });
    }

    // Criar pagamento
    const result = await run(`
      INSERT INTO payments (cleaning_id, amount, payment_method, status, description)
      VALUES (?, ?, ?, 'pending', ?)
    `, [cleaning_id, amount, payment_method, description || '']);

    // Buscar pagamento criado
    const payment = await get(`
      SELECT p.*, c.service_type, c.scheduled_date
      FROM payments p
      JOIN cleanings c ON p.cleaning_id = c.id
      WHERE p.id = ?
    `, [result.id]);

    res.status(201).json({
      message: 'Pagamento criado com sucesso',
      payment
    });

  } catch (error) {
    console.error('Erro ao criar pagamento:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   PUT /api/payments/:id/status
// @desc    Atualizar status do pagamento
// @access  Private/Admin
router.put('/:id/status', authenticateToken, requireAdmin, [
  body('status').isIn(['pending', 'processing', 'completed', 'failed', 'refunded']).withMessage('Status inválido')
], async (req, res) => {
  try {
    // Verificar validações
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { status } = req.body;

    // Verificar se pagamento existe
    const payment = await get('SELECT * FROM payments WHERE id = ?', [id]);
    if (!payment) {
      return res.status(404).json({ error: 'Pagamento não encontrado' });
    }

    // Atualizar status
    await run('UPDATE payments SET status = ? WHERE id = ?', [status, id]);

    // Se o pagamento foi completado, atualizar o status da limpeza
    if (status === 'completed') {
      await run('UPDATE cleanings SET status = ? WHERE id = ?', ['paid', payment.cleaning_id]);
    }

    // Buscar pagamento atualizado
    const updatedPayment = await get(`
      SELECT p.*, c.service_type, c.scheduled_date
      FROM payments p
      JOIN cleanings c ON p.cleaning_id = c.id
      WHERE p.id = ?
    `, [id]);

    res.json({
      message: 'Status do pagamento atualizado com sucesso',
      payment: updatedPayment
    });

  } catch (error) {
    console.error('Erro ao atualizar status do pagamento:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   GET /api/payments/stats
// @desc    Obter estatísticas de pagamentos (apenas admin)
// @access  Private/Admin
router.get('/stats/summary', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // Estatísticas gerais
    const totalRevenue = await get(`
      SELECT SUM(amount) as total FROM payments WHERE status = 'completed'
    `);

    const monthlyRevenue = await get(`
      SELECT SUM(amount) as total FROM payments
      WHERE status = 'completed' AND strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now')
    `);

    const pendingPayments = await get(`
      SELECT COUNT(*) as count FROM payments WHERE status = 'pending'
    `);

    const paymentMethods = await all(`
      SELECT payment_method, COUNT(*) as count, SUM(amount) as total
      FROM payments
      WHERE status = 'completed'
      GROUP BY payment_method
    `);

    res.json({
      stats: {
        totalRevenue: totalRevenue.total || 0,
        monthlyRevenue: monthlyRevenue.total || 0,
        pendingPayments: pendingPayments.count || 0,
        paymentMethods
      }
    });

  } catch (error) {
    console.error('Erro ao obter estatísticas:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

module.exports = router;
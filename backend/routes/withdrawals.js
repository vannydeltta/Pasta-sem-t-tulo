const express = require('express');
const { body, validationResult } = require('express-validator');
const { run, get, all } = require('../database/init');
const { authenticateToken, requireAdmin, requireCleaner } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/withdrawals
// @desc    Obter saques
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    let withdrawals;
    const sort = req.query.sort || '-created_date';

    if (req.user.user_type === 'admin') {
      // Admin vê todos os saques
      withdrawals = await all(`
        SELECT w.*, u.name, u.email
        FROM withdrawals w
        JOIN users u ON w.user_id = u.id
        ORDER BY w.created_at DESC
      `);
    } else if (req.user.user_type === 'cleaner') {
      // Cleaners veem apenas seus próprios saques
      withdrawals = await all(`
        SELECT w.*, u.name, u.email
        FROM withdrawals w
        JOIN users u ON w.user_id = u.id
        WHERE w.user_id = ?
        ORDER BY w.created_at DESC
      `, [req.user.id]);
    } else {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    res.json(withdrawals);
  } catch (error) {
    console.error('Erro ao obter saques:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   GET /api/withdrawals/:id
// @desc    Obter saque específico
// @access  Private
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const withdrawal = await get(`
      SELECT w.*, u.name, u.email
      FROM withdrawals w
      JOIN users u ON w.user_id = u.id
      WHERE w.id = ?
    `, [id]);

    if (!withdrawal) {
      return res.status(404).json({ error: 'Saque não encontrado' });
    }

    // Verificar permissões
    if (req.user.user_type !== 'admin' && withdrawal.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    res.json(withdrawal);
  } catch (error) {
    console.error('Erro ao obter saque:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   POST /api/withdrawals
// @desc    Solicitar saque
// @access  Private/Cleaner
router.post('/', authenticateToken, requireCleaner, [
  body('amount').isFloat({ min: 10 }).withMessage('Valor mínimo para saque é R$ 10,00'),
  body('bank_name').notEmpty().withMessage('Nome do banco é obrigatório'),
  body('account_number').notEmpty().withMessage('Número da conta é obrigatório'),
  body('agency').notEmpty().withMessage('Agência é obrigatória'),
  body('account_holder').notEmpty().withMessage('Titular da conta é obrigatório'),
  body('description').optional()
], async (req, res) => {
  try {
    // Verificar validações
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      amount,
      bank_name,
      account_number,
      agency,
      account_holder,
      account_type = 'checking',
      description = ''
    } = req.body;

    // Verificar saldo disponível do cleaner
    const cleanerProfile = await get(
      'SELECT available_balance FROM cleaner_profiles WHERE user_id = ?',
      [req.user.id]
    );

    if (!cleanerProfile) {
      return res.status(404).json({ error: 'Perfil de cleaner não encontrado' });
    }

    if (cleanerProfile.available_balance < amount) {
      return res.status(400).json({ error: 'Saldo insuficiente para saque' });
    }

    // Verificar se há saques pendentes
    const pendingWithdrawals = await get(
      'SELECT COUNT(*) as count FROM withdrawals WHERE user_id = ? AND status = ?',
      [req.user.id, 'pending']
    );

    if (pendingWithdrawals.count > 0) {
      return res.status(400).json({ error: 'Você já possui um saque pendente' });
    }

    // Criar saque
    const result = await run(`
      INSERT INTO withdrawals (
        user_id, amount, bank_name, account_number, agency,
        account_holder, account_type, status, description
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)
    `, [
      req.user.id,
      amount,
      bank_name,
      account_number,
      agency,
      account_holder,
      account_type,
      description
    ]);

    // Bloquear o valor no saldo do cleaner
    await run(
      'UPDATE cleaner_profiles SET available_balance = available_balance - ? WHERE user_id = ?',
      [amount, req.user.id]
    );

    // Buscar saque criado
    const withdrawal = await get(`
      SELECT w.*, u.name, u.email
      FROM withdrawals w
      JOIN users u ON w.user_id = u.id
      WHERE w.id = ?
    `, [result.id]);

    res.status(201).json({
      message: 'Saque solicitado com sucesso',
      withdrawal
    });

  } catch (error) {
    console.error('Erro ao solicitar saque:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   PUT /api/withdrawals/:id
// @desc    Atualizar status do saque (apenas admin)
// @access  Private/Admin
router.put('/:id', authenticateToken, requireAdmin, [
  body('status').isIn(['pending', 'processing', 'completed', 'cancelled']).withMessage('Status inválido')
], async (req, res) => {
  try {
    // Verificar validações
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { status } = req.body;

    // Buscar saque
    const withdrawal = await get('SELECT * FROM withdrawals WHERE id = ?', [id]);
    if (!withdrawal) {
      return res.status(404).json({ error: 'Saque não encontrado' });
    }

    // Atualizar status
    await run('UPDATE withdrawals SET status = ?, processed_date = ? WHERE id = ?',
      [status, new Date().toISOString(), id]);

    // Se o saque foi cancelado, devolver o valor ao saldo
    if (status === 'cancelled' && withdrawal.status === 'pending') {
      await run(
        'UPDATE cleaner_profiles SET available_balance = available_balance + ? WHERE user_id = ?',
        [withdrawal.amount, withdrawal.user_id]
      );
    }

    // Buscar saque atualizado
    const updatedWithdrawal = await get(`
      SELECT w.*, u.name, u.email
      FROM withdrawals w
      JOIN users u ON w.user_id = u.id
      WHERE w.id = ?
    `, [id]);

    res.json({
      message: 'Status do saque atualizado com sucesso',
      withdrawal: updatedWithdrawal
    });

  } catch (error) {
    console.error('Erro ao atualizar saque:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   DELETE /api/withdrawals/:id
// @desc    Cancelar saque (apenas o próprio cleaner se estiver pendente)
// @access  Private
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Buscar saque
    const withdrawal = await get('SELECT * FROM withdrawals WHERE id = ?', [id]);
    if (!withdrawal) {
      return res.status(404).json({ error: 'Saque não encontrado' });
    }

    // Verificar permissões
    if (req.user.user_type !== 'admin' && withdrawal.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    // Apenas saques pendentes podem ser cancelados
    if (withdrawal.status !== 'pending') {
      return res.status(400).json({ error: 'Apenas saques pendentes podem ser cancelados' });
    }

    // Cancelar saque
    await run('UPDATE withdrawals SET status = ? WHERE id = ?', ['cancelled', id]);

    // Devolver valor ao saldo
    await run(
      'UPDATE cleaner_profiles SET available_balance = available_balance + ? WHERE user_id = ?',
      [withdrawal.amount, withdrawal.user_id]
    );

    res.json({ message: 'Saque cancelado com sucesso' });

  } catch (error) {
    console.error('Erro ao cancelar saque:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

module.exports = router;
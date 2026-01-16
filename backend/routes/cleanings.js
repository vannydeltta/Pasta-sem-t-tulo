const express = require('express');
const { body, validationResult } = require('express-validator');
const { run, get, all } = require('../database/init');
const { authenticateToken, requireCleaner } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/cleanings
// @desc    Obter limpezas (clientes veem suas próprias, cleaners veem suas atribuições)
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    let cleanings;

    if (req.user.user_type === 'client') {
      // Clientes veem suas próprias limpezas
      cleanings = await all(`
        SELECT c.*, u.name as cleaner_name, cp.phone as cleaner_phone
        FROM cleanings c
        LEFT JOIN users u ON c.cleaner_id = u.id
        LEFT JOIN cleaner_profiles cp ON c.cleaner_id = cp.user_id
        WHERE c.client_id = ?
        ORDER BY c.scheduled_date DESC, c.scheduled_time DESC
      `, [req.user.id]);
    } else if (req.user.user_type === 'cleaner') {
      // Cleaners veem suas atribuições
      cleanings = await all(`
        SELECT c.*, u.name as client_name, clp.phone as client_phone
        FROM cleanings c
        LEFT JOIN users u ON c.client_id = u.id
        LEFT JOIN client_profiles clp ON c.client_id = clp.user_id
        WHERE c.cleaner_id = ?
        ORDER BY c.scheduled_date DESC, c.scheduled_time DESC
      `, [req.user.id]);
    } else {
      // Admin vê todas
      cleanings = await all(`
        SELECT c.*,
               cu.name as client_name, clp.phone as client_phone,
               clu.name as cleaner_name, cnp.phone as cleaner_phone
        FROM cleanings c
        LEFT JOIN users cu ON c.client_id = cu.id
        LEFT JOIN client_profiles clp ON c.client_id = clp.user_id
        LEFT JOIN users clu ON c.cleaner_id = clu.id
        LEFT JOIN cleaner_profiles cnp ON c.cleaner_id = cnp.user_id
        ORDER BY c.scheduled_date DESC, c.scheduled_time DESC
      `);
    }

    res.json({ cleanings });
  } catch (error) {
    console.error('Erro ao obter limpezas:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   GET /api/cleanings/:id
// @desc    Obter limpeza específica
// @access  Private
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const cleaning = await get(`
      SELECT c.*,
             cu.name as client_name, clp.phone as client_phone,
             clu.name as cleaner_name, cnp.phone as cleaner_phone
      FROM cleanings c
      LEFT JOIN users cu ON c.client_id = cu.id
      LEFT JOIN client_profiles clp ON c.client_id = clp.user_id
      LEFT JOIN users clu ON c.cleaner_id = clu.id
      LEFT JOIN cleaner_profiles cnp ON c.cleaner_id = cnp.user_id
      WHERE c.id = ?
    `, [id]);

    if (!cleaning) {
      return res.status(404).json({ error: 'Limpeza não encontrada' });
    }

    // Verificar permissões
    if (req.user.user_type === 'client' && cleaning.client_id !== req.user.id) {
      return res.status(403).json({ error: 'Acesso negado' });
    }
    if (req.user.user_type === 'cleaner' && cleaning.cleaner_id !== req.user.id) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    res.json({ cleaning });
  } catch (error) {
    console.error('Erro ao obter limpeza:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   POST /api/cleanings
// @desc    Criar nova limpeza (apenas clientes)
// @access  Private
router.post('/', authenticateToken, [
  body('service_type').notEmpty().withMessage('Tipo de serviço é obrigatório'),
  body('scheduled_date').isISO8601().withMessage('Data inválida'),
  body('scheduled_time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Horário inválido'),
  body('address').notEmpty().withMessage('Endereço é obrigatório'),
  body('description').optional(),
  body('estimated_hours').isInt({ min: 1, max: 8 }).withMessage('Horas estimadas devem ser entre 1 e 8'),
  body('price').isFloat({ min: 0 }).withMessage('Preço deve ser positivo')
], async (req, res) => {
  try {
    // Verificar validações
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Apenas clientes podem criar limpezas
    if (req.user.user_type !== 'client') {
      return res.status(403).json({ error: 'Apenas clientes podem criar solicitações de limpeza' });
    }

    const {
      service_type,
      scheduled_date,
      scheduled_time,
      address,
      description,
      estimated_hours,
      price
    } = req.body;

    // Criar limpeza
    const result = await run(`
      INSERT INTO cleanings (
        client_id, service_type, scheduled_date, scheduled_time,
        address, description, estimated_hours, price, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    `, [
      req.user.id,
      service_type,
      scheduled_date,
      scheduled_time,
      address,
      description || '',
      estimated_hours,
      price
    ]);

    // Buscar limpeza criada
    const cleaning = await get(`
      SELECT c.*, u.name as client_name
      FROM cleanings c
      LEFT JOIN users u ON c.client_id = u.id
      WHERE c.id = ?
    `, [result.id]);

    res.status(201).json({
      message: 'Limpeza agendada com sucesso',
      cleaning
    });

  } catch (error) {
    console.error('Erro ao criar limpeza:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   PUT /api/cleanings/:id
// @desc    Atualizar limpeza
// @access  Private
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, cleaner_id } = req.body;

    // Buscar limpeza
    const cleaning = await get('SELECT * FROM cleanings WHERE id = ?', [id]);
    if (!cleaning) {
      return res.status(404).json({ error: 'Limpeza não encontrada' });
    }

    // Verificar permissões
    if (req.user.user_type === 'client' && cleaning.client_id !== req.user.id) {
      return res.status(403).json({ error: 'Acesso negado' });
    }
    if (req.user.user_type === 'cleaner' && cleaning.cleaner_id !== req.user.id) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    // Atualizar status (apenas cleaners ou admin)
    if (status && (req.user.user_type === 'cleaner' || req.user.user_type === 'admin')) {
      const validStatuses = ['pending', 'assigned', 'in_progress', 'completed', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Status inválido' });
      }

      await run('UPDATE cleanings SET status = ? WHERE id = ?', [status, id]);
    }

    // Atribuir cleaner (apenas admin)
    if (cleaner_id && req.user.user_type === 'admin') {
      // Verificar se cleaner existe
      const cleaner = await get('SELECT id FROM users WHERE id = ? AND user_type = ?', [cleaner_id, 'cleaner']);
      if (!cleaner) {
        return res.status(400).json({ error: 'Cleaner não encontrado' });
      }

      await run('UPDATE cleanings SET cleaner_id = ?, status = ? WHERE id = ?',
        [cleaner_id, 'assigned', id]);
    }

    // Buscar limpeza atualizada
    const updatedCleaning = await get(`
      SELECT c.*,
             cu.name as client_name,
             clu.name as cleaner_name
      FROM cleanings c
      LEFT JOIN users cu ON c.client_id = cu.id
      LEFT JOIN users clu ON c.cleaner_id = clu.id
      WHERE c.id = ?
    `, [id]);

    res.json({
      message: 'Limpeza atualizada com sucesso',
      cleaning: updatedCleaning
    });

  } catch (error) {
    console.error('Erro ao atualizar limpeza:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   DELETE /api/cleanings/:id
// @desc    Cancelar limpeza
// @access  Private
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Buscar limpeza
    const cleaning = await get('SELECT * FROM cleanings WHERE id = ?', [id]);
    if (!cleaning) {
      return res.status(404).json({ error: 'Limpeza não encontrada' });
    }

    // Apenas o cliente dono ou admin pode cancelar
    if (req.user.user_type !== 'admin' && cleaning.client_id !== req.user.id) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    // Apenas limpezas pendentes podem ser canceladas
    if (cleaning.status !== 'pending') {
      return res.status(400).json({ error: 'Apenas limpezas pendentes podem ser canceladas' });
    }

    await run('UPDATE cleanings SET status = ? WHERE id = ?', ['cancelled', id]);

    res.json({ message: 'Limpeza cancelada com sucesso' });

  } catch (error) {
    console.error('Erro ao cancelar limpeza:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

module.exports = router;
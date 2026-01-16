const express = require('express');
const { body, validationResult } = require('express-validator');
const { run, get, all } = require('../database/init');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/rewards
// @desc    Obter todas as recompensas
// @access  Private/Admin
router.get('/', authenticateToken, async (req, res) => {
  try {
    if (req.user.user_type !== 'admin') {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    const rewards = await all(`
      SELECT r.*,
             u.name as cleaner_name,
             c.service_type, c.scheduled_date
      FROM rewards r
      JOIN users u ON r.cleaner_id = u.id
      LEFT JOIN cleanings c ON r.cleaning_id = c.id
      ORDER BY r.created_at DESC
    `);

    res.json(rewards);
  } catch (error) {
    console.error('Erro ao obter recompensas:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   GET /api/rewards/cleaner/:cleanerId
// @desc    Obter recompensas de um cleaner específico
// @access  Private
router.get('/cleaner/:cleanerId', authenticateToken, async (req, res) => {
  try {
    const { cleanerId } = req.params;

    // Verificar se o usuário é o cleaner ou admin
    if (req.user.id != cleanerId && req.user.user_type !== 'admin') {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    const rewards = await all(`
      SELECT r.*,
             c.service_type, c.scheduled_date
      FROM rewards r
      LEFT JOIN cleanings c ON r.cleaning_id = c.id
      WHERE r.cleaner_id = ?
      ORDER BY r.created_at DESC
    `, [cleanerId]);

    res.json(rewards);
  } catch (error) {
    console.error('Erro ao obter recompensas do cleaner:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   GET /api/rewards/:id
// @desc    Obter recompensa específica
// @access  Private
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const reward = await get(`
      SELECT r.*,
             u.name as cleaner_name,
             c.service_type, c.scheduled_date
      FROM rewards r
      JOIN users u ON r.cleaner_id = u.id
      LEFT JOIN cleanings c ON r.cleaning_id = c.id
      WHERE r.id = ?
    `, [id]);

    if (!reward) {
      return res.status(404).json({ error: 'Recompensa não encontrada' });
    }

    // Verificar se o usuário é o cleaner ou admin
    if (reward.cleaner_id !== req.user.id && req.user.user_type !== 'admin') {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    res.json(reward);
  } catch (error) {
    console.error('Erro ao obter recompensa:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   POST /api/rewards
// @desc    Criar nova recompensa (automática ou manual)
// @access  Private/Admin
router.post('/', authenticateToken, [
  body('cleaner_id').isInt().withMessage('ID do cleaner inválido'),
  body('amount').isFloat({ min: 0 }).withMessage('Valor deve ser positivo'),
  body('reason').isLength({ min: 1, max: 255 }).withMessage('Motivo deve ter entre 1 e 255 caracteres'),
  body('cleaning_id').optional().isInt().withMessage('ID da limpeza inválido')
], async (req, res) => {
  try {
    // Verificar validações
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { cleaner_id, amount, reason, cleaning_id } = req.body;

    // Verificar se o cleaner existe
    const cleaner = await get('SELECT id FROM users WHERE id = ? AND user_type = ?', [cleaner_id, 'cleaner']);
    if (!cleaner) {
      return res.status(400).json({ error: 'Cleaner não encontrado' });
    }

    // Se cleaning_id foi fornecido, verificar se existe
    if (cleaning_id) {
      const cleaning = await get('SELECT id FROM cleanings WHERE id = ?', [cleaning_id]);
      if (!cleaning) {
        return res.status(400).json({ error: 'Limpeza não encontrada' });
      }
    }

    // Criar recompensa
    const result = await run(`
      INSERT INTO rewards (cleaner_id, cleaning_id, amount, reason, status)
      VALUES (?, ?, ?, ?, 'pending')
    `, [cleaner_id, cleaning_id || null, amount, reason]);

    // Buscar recompensa criada
    const reward = await get(`
      SELECT r.*,
             u.name as cleaner_name,
             c.service_type, c.scheduled_date
      FROM rewards r
      JOIN users u ON r.cleaner_id = u.id
      LEFT JOIN cleanings c ON r.cleaning_id = c.id
      WHERE r.id = ?
    `, [result.id]);

    res.status(201).json({
      message: 'Recompensa criada com sucesso',
      reward
    });

  } catch (error) {
    console.error('Erro ao criar recompensa:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   PUT /api/rewards/:id/approve
// @desc    Aprovar recompensa e creditar no saldo do cleaner
// @access  Private/Admin
router.put('/:id/approve', authenticateToken, async (req, res) => {
  try {
    if (req.user.user_type !== 'admin') {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    const { id } = req.params;

    // Buscar recompensa
    const reward = await get('SELECT * FROM rewards WHERE id = ?', [id]);
    if (!reward) {
      return res.status(404).json({ error: 'Recompensa não encontrada' });
    }

    if (reward.status !== 'pending') {
      return res.status(400).json({ error: 'Recompensa já foi processada' });
    }

    // Aprovar recompensa
    await run(
      'UPDATE rewards SET status = ?, approved_at = CURRENT_TIMESTAMP WHERE id = ?',
      ['approved', id]
    );

    // Creditar no saldo do cleaner
    await run(
      'UPDATE cleaner_profiles SET available_balance = available_balance + ?, total_earnings = total_earnings + ? WHERE user_id = ?',
      [reward.amount, reward.amount, reward.cleaner_id]
    );

    // Buscar recompensa atualizada
    const updatedReward = await get(`
      SELECT r.*,
             u.name as cleaner_name,
             c.service_type, c.scheduled_date
      FROM rewards r
      JOIN users u ON r.cleaner_id = u.id
      LEFT JOIN cleanings c ON r.cleaning_id = c.id
      WHERE r.id = ?
    `, [id]);

    res.json({
      message: 'Recompensa aprovada com sucesso',
      reward: updatedReward
    });

  } catch (error) {
    console.error('Erro ao aprovar recompensa:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   PUT /api/rewards/:id/reject
// @desc    Rejeitar recompensa
// @access  Private/Admin
router.put('/:id/reject', authenticateToken, async (req, res) => {
  try {
    if (req.user.user_type !== 'admin') {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    const { id } = req.params;
    const { rejection_reason } = req.body;

    // Buscar recompensa
    const reward = await get('SELECT * FROM rewards WHERE id = ?', [id]);
    if (!reward) {
      return res.status(404).json({ error: 'Recompensa não encontrada' });
    }

    if (reward.status !== 'pending') {
      return res.status(400).json({ error: 'Recompensa já foi processada' });
    }

    // Rejeitar recompensa
    await run(
      'UPDATE rewards SET status = ?, rejection_reason = ? WHERE id = ?',
      ['rejected', rejection_reason || 'Rejeitada pelo administrador', id]
    );

    // Buscar recompensa atualizada
    const updatedReward = await get(`
      SELECT r.*,
             u.name as cleaner_name,
             c.service_type, c.scheduled_date
      FROM rewards r
      JOIN users u ON r.cleaner_id = u.id
      LEFT JOIN cleanings c ON r.cleaning_id = c.id
      WHERE r.id = ?
    `, [id]);

    res.json({
      message: 'Recompensa rejeitada',
      reward: updatedReward
    });

  } catch (error) {
    console.error('Erro ao rejeitar recompensa:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   DELETE /api/rewards/:id
// @desc    Deletar recompensa (apenas se pending)
// @access  Private/Admin
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.user_type !== 'admin') {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    const { id } = req.params;

    // Buscar recompensa
    const reward = await get('SELECT * FROM rewards WHERE id = ?', [id]);
    if (!reward) {
      return res.status(404).json({ error: 'Recompensa não encontrada' });
    }

    if (reward.status !== 'pending') {
      return res.status(400).json({ error: 'Não é possível deletar recompensa processada' });
    }

    await run('DELETE FROM rewards WHERE id = ?', [id]);

    res.json({ message: 'Recompensa deletada com sucesso' });

  } catch (error) {
    console.error('Erro ao deletar recompensa:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   POST /api/rewards/check-threshold
// @desc    Verificar e criar recompensas automáticas baseadas no threshold
// @access  Private/Admin (ou pode ser chamado automaticamente)
router.post('/check-threshold', authenticateToken, async (req, res) => {
  try {
    if (req.user.user_type !== 'admin') {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    // Buscar configurações de recompensa
    const settings = await get('SELECT reward_bonus, reward_threshold FROM payment_settings LIMIT 1');
    if (!settings) {
      return res.status(400).json({ error: 'Configurações de recompensa não encontradas' });
    }

    const { reward_bonus, reward_threshold } = settings;

    // Buscar cleaners que atingiram o threshold
    const eligibleCleaners = await all(`
      SELECT cp.user_id, u.name, cp.total_cleanings
      FROM cleaner_profiles cp
      JOIN users u ON cp.user_id = u.id
      WHERE cp.total_cleanings >= ?
      AND cp.user_id NOT IN (
        SELECT DISTINCT cleaner_id
        FROM rewards
        WHERE cleaning_id IS NULL
        AND reason LIKE '%threshold%'
        AND DATE(created_at) = DATE('now')
      )
    `, [reward_threshold]);

    const createdRewards = [];

    for (const cleaner of eligibleCleaners) {
      // Criar recompensa automática
      const result = await run(`
        INSERT INTO rewards (cleaner_id, amount, reason, status)
        VALUES (?, ?, ?, 'pending')
      `, [cleaner.user_id, reward_bonus, `Bônus por completar ${cleaner.total_cleanings} limpezas`]);

      createdRewards.push({
        id: result.id,
        cleaner_name: cleaner.name,
        amount: reward_bonus,
        total_cleanings: cleaner.total_cleanings
      });
    }

    res.json({
      message: `${createdRewards.length} recompensas criadas`,
      rewards: createdRewards
    });

  } catch (error) {
    console.error('Erro ao verificar threshold de recompensas:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

module.exports = router;
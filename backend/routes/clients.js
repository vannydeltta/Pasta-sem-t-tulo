const express = require('express');
const { body, validationResult } = require('express-validator');
const { run, get, all } = require('../database/init');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/clients
// @desc    Obter todos os clients (apenas admin)
// @access  Private/Admin
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const clients = await all(`
      SELECT cp.*, u.name, u.email, u.phone, u.created_at
      FROM client_profiles cp
      JOIN users u ON cp.user_id = u.id
      ORDER BY u.created_at DESC
    `);

    res.json(clients);
  } catch (error) {
    console.error('Erro ao obter clients:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   GET /api/clients/:id
// @desc    Obter client específico
// @access  Private
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const client = await get(`
      SELECT cp.*, u.name, u.email, u.phone, u.created_at
      FROM client_profiles cp
      JOIN users u ON cp.user_id = u.id
      WHERE cp.id = ?
    `, [id]);

    if (!client) {
      return res.status(404).json({ error: 'Client não encontrado' });
    }

    // Verificar permissões
    if (req.user.user_type !== 'admin' && client.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    res.json(client);
  } catch (error) {
    console.error('Erro ao obter client:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   POST /api/clients
// @desc    Criar perfil de client
// @access  Private
router.post('/', authenticateToken, [
  body('user_id').optional().isInt().withMessage('ID do usuário inválido'),
  body('address').optional(),
  body('preferences').optional()
], async (req, res) => {
  try {
    // Verificar validações
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      user_id = req.user.id,
      address = '',
      preferences = ''
    } = req.body;

    // Verificar se o usuário existe e é client
    const user = await get('SELECT id, user_type FROM users WHERE id = ?', [user_id]);
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    if (user.user_type !== 'client' && req.user.user_type !== 'admin') {
      return res.status(403).json({ error: 'Apenas clients podem criar perfis de client' });
    }

    // Verificar se já existe perfil
    const existingProfile = await get('SELECT id FROM client_profiles WHERE user_id = ?', [user_id]);
    if (existingProfile) {
      return res.status(400).json({ error: 'Perfil já existe' });
    }

    // Criar perfil
    const result = await run(`
      INSERT INTO client_profiles (
        user_id, address, preferences, total_bookings
      ) VALUES (?, ?, ?, 0)
    `, [user_id, address, preferences]);

    // Buscar perfil criado
    const profile = await get(`
      SELECT cp.*, u.name, u.email, u.phone
      FROM client_profiles cp
      JOIN users u ON cp.user_id = u.id
      WHERE cp.id = ?
    `, [result.id]);

    res.status(201).json({
      message: 'Perfil de client criado com sucesso',
      client: profile
    });

  } catch (error) {
    console.error('Erro ao criar perfil de client:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   PUT /api/clients/:id
// @desc    Atualizar perfil de client
// @access  Private
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Buscar perfil
    const profile = await get('SELECT * FROM client_profiles WHERE id = ?', [id]);
    if (!profile) {
      return res.status(404).json({ error: 'Perfil não encontrado' });
    }

    // Verificar permissões
    if (req.user.user_type !== 'admin' && profile.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    // Preparar atualização
    const allowedFields = [
      'address', 'preferences', 'total_bookings', 'favorite_cleaners'
    ];

    const updateFields = [];
    const updateValues = [];

    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key)) {
        updateFields.push(`${key} = ?`);
        updateValues.push(value);
      }
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'Nenhum campo válido para atualizar' });
    }

    updateValues.push(id);

    await run(
      `UPDATE client_profiles SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Buscar perfil atualizado
    const updatedProfile = await get(`
      SELECT cp.*, u.name, u.email, u.phone
      FROM client_profiles cp
      JOIN users u ON cp.user_id = u.id
      WHERE cp.id = ?
    `, [id]);

    res.json({
      message: 'Perfil atualizado com sucesso',
      client: updatedProfile
    });

  } catch (error) {
    console.error('Erro ao atualizar perfil:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   DELETE /api/clients/:id
// @desc    Deletar perfil de client (apenas admin)
// @access  Private/Admin
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar se perfil existe
    const profile = await get('SELECT id FROM client_profiles WHERE id = ?', [id]);
    if (!profile) {
      return res.status(404).json({ error: 'Perfil não encontrado' });
    }

    await run('DELETE FROM client_profiles WHERE id = ?', [id]);

    res.json({ message: 'Perfil deletado com sucesso' });

  } catch (error) {
    console.error('Erro ao deletar perfil:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

module.exports = router;
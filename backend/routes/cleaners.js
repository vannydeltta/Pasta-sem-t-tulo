const express = require('express');
const { body, validationResult } = require('express-validator');
const { run, get, all } = require('../database/init');
const { authenticateToken, requireAdmin, requireCleaner } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/cleaners
// @desc    Obter todos os cleaners (admin) ou cleaners disponíveis (clientes)
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    let cleaners;

    if (req.user.user_type === 'admin') {
      // Admin vê todos os cleaners
      cleaners = await all(`
        SELECT cp.*, u.name, u.email, u.phone, u.created_at
        FROM cleaner_profiles cp
        JOIN users u ON cp.user_id = u.id
        ORDER BY u.created_at DESC
      `);
    } else {
      // Clientes veem apenas cleaners verificados
      cleaners = await all(`
        SELECT cp.*, u.name, u.email, u.phone,
               COALESCE(cp.rating, 0) as average_rating,
               COALESCE(cp.total_reviews, 0) as total_reviews,
               COALESCE(cp.total_cleanings, 0) as total_cleanings
        FROM cleaner_profiles cp
        JOIN users u ON cp.user_id = u.id
        WHERE cp.verified = 1
        ORDER BY cp.rating DESC, cp.total_reviews DESC
      `);
    }

    res.json(cleaners);
  } catch (error) {
    console.error('Erro ao obter cleaners:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   GET /api/cleaners/:id
// @desc    Obter cleaner específico
// @access  Private
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const cleaner = await get(`
      SELECT cp.*, u.name, u.email, u.phone, u.created_at
      FROM cleaner_profiles cp
      JOIN users u ON cp.user_id = u.id
      WHERE cp.id = ?
    `, [id]);

    if (!cleaner) {
      return res.status(404).json({ error: 'Cleaner não encontrado' });
    }

    // Se não for admin e cleaner não estiver verificado, não mostrar
    if (req.user.user_type !== 'admin' && !cleaner.verified) {
      return res.status(404).json({ error: 'Cleaner não encontrado' });
    }

    res.json(cleaner);
  } catch (error) {
    console.error('Erro ao obter cleaner:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   POST /api/cleaners
// @desc    Criar perfil de cleaner (apenas admin ou o próprio usuário)
// @access  Private
router.post('/', authenticateToken, [
  body('user_id').optional().isInt().withMessage('ID do usuário inválido'),
  body('experience_years').optional().isInt({ min: 0 }).withMessage('Anos de experiência inválidos'),
  body('hourly_rate').optional().isFloat({ min: 0 }).withMessage('Valor por hora inválido'),
  body('specialties').optional(),
  body('availability').optional()
], async (req, res) => {
  try {
    // Verificar validações
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      user_id = req.user.id,
      experience_years = 0,
      hourly_rate = 25.00,
      specialties = '',
      availability = ''
    } = req.body;

    // Verificar se o usuário existe e é cleaner
    const user = await get('SELECT id, user_type FROM users WHERE id = ?', [user_id]);
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    if (user.user_type !== 'cleaner' && req.user.user_type !== 'admin') {
      return res.status(403).json({ error: 'Apenas cleaners podem criar perfis de cleaner' });
    }

    // Verificar se já existe perfil
    const existingProfile = await get('SELECT id FROM cleaner_profiles WHERE user_id = ?', [user_id]);
    if (existingProfile) {
      return res.status(400).json({ error: 'Perfil já existe' });
    }

    // Criar perfil
    const result = await run(`
      INSERT INTO cleaner_profiles (
        user_id, experience_years, hourly_rate, specialties, availability,
        rating, total_reviews, total_cleanings, verified
      ) VALUES (?, ?, ?, ?, ?, 0, 0, 0, 0)
    `, [user_id, experience_years, hourly_rate, specialties, availability]);

    // Buscar perfil criado
    const profile = await get(`
      SELECT cp.*, u.name, u.email, u.phone
      FROM cleaner_profiles cp
      JOIN users u ON cp.user_id = u.id
      WHERE cp.id = ?
    `, [result.id]);

    res.status(201).json({
      message: 'Perfil de cleaner criado com sucesso',
      cleaner: profile
    });

  } catch (error) {
    console.error('Erro ao criar perfil de cleaner:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   PUT /api/cleaners/:id
// @desc    Atualizar perfil de cleaner
// @access  Private
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Buscar perfil
    const profile = await get('SELECT * FROM cleaner_profiles WHERE id = ?', [id]);
    if (!profile) {
      return res.status(404).json({ error: 'Perfil não encontrado' });
    }

    // Verificar permissões
    if (req.user.user_type !== 'admin' && profile.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    // Preparar atualização
    const allowedFields = [
      'experience_years', 'hourly_rate', 'specialties', 'availability',
      'verified', 'rating', 'total_reviews', 'total_cleanings'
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
      `UPDATE cleaner_profiles SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Buscar perfil atualizado
    const updatedProfile = await get(`
      SELECT cp.*, u.name, u.email, u.phone
      FROM cleaner_profiles cp
      JOIN users u ON cp.user_id = u.id
      WHERE cp.id = ?
    `, [id]);

    res.json({
      message: 'Perfil atualizado com sucesso',
      cleaner: updatedProfile
    });

  } catch (error) {
    console.error('Erro ao atualizar perfil:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   DELETE /api/cleaners/:id
// @desc    Deletar perfil de cleaner (apenas admin)
// @access  Private/Admin
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar se perfil existe
    const profile = await get('SELECT id FROM cleaner_profiles WHERE id = ?', [id]);
    if (!profile) {
      return res.status(404).json({ error: 'Perfil não encontrado' });
    }

    await run('DELETE FROM cleaner_profiles WHERE id = ?', [id]);

    res.json({ message: 'Perfil deletado com sucesso' });

  } catch (error) {
    console.error('Erro ao deletar perfil:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

module.exports = router;
const express = require('express');
const { body, validationResult } = require('express-validator');
const { run, get, all } = require('../database/init');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/reviews
// @desc    Obter todas as avaliações
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    const reviews = await all(`
      SELECT r.*,
             cu.name as client_name,
             clu.name as cleaner_name,
             c.service_type, c.scheduled_date
      FROM reviews r
      JOIN cleanings c ON r.cleaning_id = c.id
      JOIN users cu ON r.reviewer_id = cu.id
      JOIN users clu ON r.reviewed_id = clu.id
      ORDER BY r.created_at DESC
    `);

    res.json(reviews);
  } catch (error) {
    console.error('Erro ao obter avaliações:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   GET /api/reviews/cleaner/:cleanerId
// @desc    Obter avaliações de um cleaner específico
// @access  Private
router.get('/cleaner/:cleanerId', authenticateToken, async (req, res) => {
  try {
    const { cleanerId } = req.params;

    const reviews = await all(`
      SELECT r.*,
             cu.name as client_name,
             c.service_type, c.scheduled_date
      FROM reviews r
      JOIN cleanings c ON r.cleaning_id = c.id
      JOIN users cu ON r.reviewer_id = cu.id
      WHERE r.reviewed_id = ?
      ORDER BY r.created_at DESC
    `, [cleanerId]);

    res.json(reviews);
  } catch (error) {
    console.error('Erro ao obter avaliações do cleaner:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   GET /api/reviews/:id
// @desc    Obter avaliação específica
// @access  Private
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const review = await get(`
      SELECT r.*,
             cu.name as client_name,
             clu.name as cleaner_name,
             c.service_type, c.scheduled_date
      FROM reviews r
      JOIN cleanings c ON r.cleaning_id = c.id
      JOIN users cu ON r.reviewer_id = cu.id
      JOIN users clu ON r.reviewed_id = clu.id
      WHERE r.id = ?
    `, [id]);

    if (!review) {
      return res.status(404).json({ error: 'Avaliação não encontrada' });
    }

    res.json(review);
  } catch (error) {
    console.error('Erro ao obter avaliação:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   POST /api/reviews
// @desc    Criar nova avaliação
// @access  Private
router.post('/', authenticateToken, [
  body('cleaning_id').isInt().withMessage('ID da limpeza inválido'),
  body('reviewed_id').isInt().withMessage('ID do avaliado inválido'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Avaliação deve ser entre 1 e 5'),
  body('comment').optional().isLength({ max: 500 }).withMessage('Comentário deve ter no máximo 500 caracteres')
], async (req, res) => {
  try {
    // Verificar validações
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { cleaning_id, reviewed_id, rating, comment = '' } = req.body;

    // Verificar se a limpeza existe e foi concluída
    const cleaning = await get('SELECT * FROM cleanings WHERE id = ? AND status = ?', [cleaning_id, 'completed']);
    if (!cleaning) {
      return res.status(400).json({ error: 'Limpeza não encontrada ou não concluída' });
    }

    // Verificar se o usuário participou da limpeza
    if (cleaning.client_id !== req.user.id && cleaning.cleaner_id !== req.user.id) {
      return res.status(403).json({ error: 'Você não participou desta limpeza' });
    }

    // Verificar se já existe avaliação para esta limpeza
    const existingReview = await get('SELECT id FROM reviews WHERE cleaning_id = ?', [cleaning_id]);
    if (existingReview) {
      return res.status(400).json({ error: 'Já existe uma avaliação para esta limpeza' });
    }

    // Criar avaliação
    const result = await run(`
      INSERT INTO reviews (cleaning_id, reviewer_id, reviewed_id, rating, comment)
      VALUES (?, ?, ?, ?, ?)
    `, [cleaning_id, req.user.id, reviewed_id, rating, comment]);

    // Atualizar rating do cleaner
    const cleanerReviews = await all('SELECT rating FROM reviews WHERE reviewed_id = ?', [reviewed_id]);
    const averageRating = cleanerReviews.reduce((sum, review) => sum + review.rating, 0) / cleanerReviews.length;

    await run(
      'UPDATE cleaner_profiles SET rating = ?, total_reviews = ? WHERE user_id = ?',
      [averageRating.toFixed(2), cleanerReviews.length, reviewed_id]
    );

    // Buscar avaliação criada
    const review = await get(`
      SELECT r.*,
             cu.name as client_name,
             clu.name as cleaner_name,
             c.service_type, c.scheduled_date
      FROM reviews r
      JOIN cleanings c ON r.cleaning_id = c.id
      JOIN users cu ON r.reviewer_id = cu.id
      JOIN users clu ON r.reviewed_id = clu.id
      WHERE r.id = ?
    `, [result.id]);

    res.status(201).json({
      message: 'Avaliação criada com sucesso',
      review
    });

  } catch (error) {
    console.error('Erro ao criar avaliação:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   PUT /api/reviews/:id
// @desc    Atualizar avaliação (apenas o autor)
// @access  Private
router.put('/:id', authenticateToken, [
  body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Avaliação deve ser entre 1 e 5'),
  body('comment').optional().isLength({ max: 500 }).withMessage('Comentário deve ter no máximo 500 caracteres')
], async (req, res) => {
  try {
    // Verificar validações
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { rating, comment } = req.body;

    // Buscar avaliação
    const review = await get('SELECT * FROM reviews WHERE id = ?', [id]);
    if (!review) {
      return res.status(404).json({ error: 'Avaliação não encontrada' });
    }

    // Verificar se o usuário é o autor
    if (review.reviewer_id !== req.user.id) {
      return res.status(403).json({ error: 'Apenas o autor pode editar a avaliação' });
    }

    // Preparar atualização
    const updateFields = [];
    const updateValues = [];

    if (rating !== undefined) {
      updateFields.push('rating = ?');
      updateValues.push(rating);
    }
    if (comment !== undefined) {
      updateFields.push('comment = ?');
      updateValues.push(comment);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'Nenhum campo para atualizar' });
    }

    updateValues.push(id);

    await run(
      `UPDATE reviews SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Se rating foi atualizado, recalcular média do cleaner
    if (rating !== undefined) {
      const cleanerReviews = await all('SELECT rating FROM reviews WHERE reviewed_id = ?', [review.reviewed_id]);
      const averageRating = cleanerReviews.reduce((sum, review) => sum + review.rating, 0) / cleanerReviews.length;

      await run(
        'UPDATE cleaner_profiles SET rating = ? WHERE user_id = ?',
        [averageRating.toFixed(2), review.reviewed_id]
      );
    }

    // Buscar avaliação atualizada
    const updatedReview = await get(`
      SELECT r.*,
             cu.name as client_name,
             clu.name as cleaner_name,
             c.service_type, c.scheduled_date
      FROM reviews r
      JOIN cleanings c ON r.cleaning_id = c.id
      JOIN users cu ON r.reviewer_id = cu.id
      JOIN users clu ON r.reviewed_id = clu.id
      WHERE r.id = ?
    `, [id]);

    res.json({
      message: 'Avaliação atualizada com sucesso',
      review: updatedReview
    });

  } catch (error) {
    console.error('Erro ao atualizar avaliação:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   DELETE /api/reviews/:id
// @desc    Deletar avaliação (apenas admin)
// @access  Private/Admin
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Buscar avaliação
    const review = await get('SELECT * FROM reviews WHERE id = ?', [id]);
    if (!review) {
      return res.status(404).json({ error: 'Avaliação não encontrada' });
    }

    // Apenas admin ou autor podem deletar
    if (req.user.user_type !== 'admin' && review.reviewer_id !== req.user.id) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    await run('DELETE FROM reviews WHERE id = ?', [id]);

    // Recalcular rating do cleaner
    const cleanerReviews = await all('SELECT rating FROM reviews WHERE reviewed_id = ? AND id != ?', [review.reviewed_id, id]);
    if (cleanerReviews.length > 0) {
      const averageRating = cleanerReviews.reduce((sum, review) => sum + review.rating, 0) / cleanerReviews.length;
      await run(
        'UPDATE cleaner_profiles SET rating = ?, total_reviews = ? WHERE user_id = ?',
        [averageRating.toFixed(2), cleanerReviews.length, review.reviewed_id]
      );
    } else {
      await run(
        'UPDATE cleaner_profiles SET rating = 0, total_reviews = 0 WHERE user_id = ?',
        [review.reviewed_id]
      );
    }

    res.json({ message: 'Avaliação deletada com sucesso' });

  } catch (error) {
    console.error('Erro ao deletar avaliação:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

module.exports = router;
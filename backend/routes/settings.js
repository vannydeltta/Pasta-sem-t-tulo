const express = require('express');
const { body, validationResult } = require('express-validator');
const { run, get, all } = require('../database/init');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/settings/payments
// @desc    Obter configurações de pagamento
// @access  Private/Admin
router.get('/payments', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const settings = await all('SELECT * FROM payment_settings ORDER BY created_at DESC');

    // Se não houver configurações, retornar configurações padrão
    if (settings.length === 0) {
      const defaultSettings = [{
        id: 1,
        pix_key: '51980330422',
        pix_key_type: 'phone',
        bank_name: 'Banco do Brasil',
        account_number: '00003263914014',
        agency: '0435',
        accept_pix: true,
        accept_credit_card: true,
        accept_debit_card: true,
        accept_boleto: true,
        accept_transfer: true,
        agency_fee_percentage: 40,
        first_hour_price: 40,
        additional_hour_price: 20,
        products_price: 30,
        reward_bonus: 50,
        reward_threshold: 10,
        created_at: new Date().toISOString()
      }];
      return res.json(defaultSettings);
    }

    res.json(settings);
  } catch (error) {
    console.error('Erro ao obter configurações de pagamento:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   POST /api/settings/payments
// @desc    Criar configurações de pagamento
// @access  Private/Admin
router.post('/payments', authenticateToken, requireAdmin, [
  body('pix_key').optional(),
  body('pix_key_type').optional().isIn(['cpf', 'cnpj', 'email', 'phone']).withMessage('Tipo de chave PIX inválido'),
  body('bank_name').optional(),
  body('account_number').optional(),
  body('agency').optional(),
  body('accept_pix').optional().isBoolean(),
  body('accept_credit_card').optional().isBoolean(),
  body('accept_debit_card').optional().isBoolean(),
  body('accept_boleto').optional().isBoolean(),
  body('accept_transfer').optional().isBoolean(),
  body('agency_fee_percentage').optional().isFloat({ min: 0, max: 100 }),
  body('first_hour_price').optional().isFloat({ min: 0 }),
  body('additional_hour_price').optional().isFloat({ min: 0 }),
  body('products_price').optional().isFloat({ min: 0 }),
  body('reward_bonus').optional().isFloat({ min: 0 }),
  body('reward_threshold').optional().isInt({ min: 0 })
], async (req, res) => {
  try {
    // Verificar validações
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      pix_key = '',
      pix_key_type = 'cpf',
      bank_name = '',
      account_number = '',
      agency = '0435',
      accept_pix = true,
      accept_credit_card = true,
      accept_debit_card = true,
      accept_boleto = true,
      accept_transfer = true,
      agency_fee_percentage = 40,
      first_hour_price = 40,
      additional_hour_price = 20,
      products_price = 30,
      reward_bonus = 50,
      reward_threshold = 10
    } = req.body;

    // Criar configurações
    const result = await run(`
      INSERT INTO payment_settings (
        pix_key, pix_key_type, bank_name, account_number, agency,
        accept_pix, accept_credit_card, accept_debit_card, accept_boleto, accept_transfer,
        agency_fee_percentage, first_hour_price, additional_hour_price, products_price,
        reward_bonus, reward_threshold
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      pix_key, pix_key_type, bank_name, account_number, agency,
      accept_pix, accept_credit_card, accept_debit_card, accept_boleto, accept_transfer,
      agency_fee_percentage, first_hour_price, additional_hour_price, products_price,
      reward_bonus, reward_threshold
    ]);

    // Buscar configurações criadas
    const settings = await get('SELECT * FROM payment_settings WHERE id = ?', [result.id]);

    res.status(201).json({
      message: 'Configurações de pagamento criadas com sucesso',
      settings
    });

  } catch (error) {
    console.error('Erro ao criar configurações de pagamento:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   PUT /api/settings/payments/:id
// @desc    Atualizar configurações de pagamento
// @access  Private/Admin
router.put('/payments/:id', authenticateToken, requireAdmin, [
  body('pix_key').optional(),
  body('pix_key_type').optional().isIn(['cpf', 'cnpj', 'email', 'phone']).withMessage('Tipo de chave PIX inválido'),
  body('bank_name').optional(),
  body('account_number').optional(),
  body('agency').optional(),
  body('accept_pix').optional().isBoolean(),
  body('accept_credit_card').optional().isBoolean(),
  body('accept_debit_card').optional().isBoolean(),
  body('accept_boleto').optional().isBoolean(),
  body('accept_transfer').optional().isBoolean(),
  body('agency_fee_percentage').optional().isFloat({ min: 0, max: 100 }),
  body('first_hour_price').optional().isFloat({ min: 0 }),
  body('additional_hour_price').optional().isFloat({ min: 0 }),
  body('products_price').optional().isFloat({ min: 0 }),
  body('reward_bonus').optional().isFloat({ min: 0 }),
  body('reward_threshold').optional().isInt({ min: 0 })
], async (req, res) => {
  try {
    // Verificar validações
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const updates = req.body;

    // Verificar se configurações existem
    const existingSettings = await get('SELECT id FROM payment_settings WHERE id = ?', [id]);
    if (!existingSettings) {
      return res.status(404).json({ error: 'Configurações não encontradas' });
    }

    // Preparar atualização
    const allowedFields = [
      'pix_key', 'pix_key_type', 'bank_name', 'account_number', 'agency',
      'accept_pix', 'accept_credit_card', 'accept_debit_card', 'accept_boleto', 'accept_transfer',
      'agency_fee_percentage', 'first_hour_price', 'additional_hour_price', 'products_price',
      'reward_bonus', 'reward_threshold'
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
      `UPDATE payment_settings SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Buscar configurações atualizadas
    const updatedSettings = await get('SELECT * FROM payment_settings WHERE id = ?', [id]);

    res.json({
      message: 'Configurações de pagamento atualizadas com sucesso',
      settings: updatedSettings
    });

  } catch (error) {
    console.error('Erro ao atualizar configurações de pagamento:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// @route   DELETE /api/settings/payments/:id
// @desc    Deletar configurações de pagamento
// @access  Private/Admin
router.delete('/payments/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar se configurações existem
    const settings = await get('SELECT id FROM payment_settings WHERE id = ?', [id]);
    if (!settings) {
      return res.status(404).json({ error: 'Configurações não encontradas' });
    }

    await run('DELETE FROM payment_settings WHERE id = ?', [id]);

    res.json({ message: 'Configurações deletadas com sucesso' });

  } catch (error) {
    console.error('Erro ao deletar configurações:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

module.exports = router;
const jwt = require('jsonwebtoken');
const { get } = require('../database/init');

const JWT_SECRET = process.env.JWT_SECRET || 'sua-chave-secreta-aqui';

// Middleware para verificar token JWT
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Token de acesso não fornecido' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    // Verificar se usuário ainda existe
    const user = await get('SELECT id, name, email, user_type FROM users WHERE id = ?', [decoded.id]);

    if (!user) {
      return res.status(401).json({ error: 'Usuário não encontrado' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Erro na autenticação:', error);
    return res.status(403).json({ error: 'Token inválido' });
  }
};

// Middleware para verificar se é admin
const requireAdmin = (req, res, next) => {
  if (req.user.user_type !== 'admin') {
    return res.status(403).json({ error: 'Acesso negado. Apenas administradores.' });
  }
  next();
};

// Middleware para verificar se é cleaner ou admin
const requireCleaner = (req, res, next) => {
  if (!['cleaner', 'admin'].includes(req.user.user_type)) {
    return res.status(403).json({ error: 'Acesso negado. Apenas profissionais ou administradores.' });
  }
  next();
};

module.exports = {
  authenticateToken,
  requireAdmin,
  requireCleaner
};
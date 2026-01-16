const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir arquivos estáticos do frontend em produção
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../dist')));
}

// Rotas
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/cleanings', require('./routes/cleanings'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/cleaners', require('./routes/cleaners'));
app.use('/api/clients', require('./routes/clients'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/withdrawals', require('./routes/withdrawals'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/rewards', require('./routes/rewards'));

// Rota catch-all para SPA
if (process.env.NODE_ENV === 'production') {
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../dist/index.html'));
  });
}

// Inicializar banco de dados
const db = require('./database/init');
db.initDatabase();

// Tratamento de erros
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Algo deu errado!' });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📊 Ambiente: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
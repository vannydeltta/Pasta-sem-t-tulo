const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Caminho do banco de dados
const dbPath = path.join(__dirname, '../database.sqlite');

// Criar conexão com banco
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Erro ao conectar ao banco:', err.message);
  } else {
    console.log('✅ Conectado ao banco SQLite');
  }
});

// Função para inicializar tabelas
const initDatabase = () => {
  // Tabela de usuários
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      phone TEXT,
      user_type TEXT CHECK(user_type IN ('client', 'cleaner', 'admin')) DEFAULT 'client',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabela de perfis de limpeza
  db.run(`
    CREATE TABLE IF NOT EXISTS cleaner_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      experience_years INTEGER DEFAULT 0,
      specialties TEXT,
      hourly_rate DECIMAL(10,2) DEFAULT 25.00,
      availability TEXT,
      rating DECIMAL(3,2) DEFAULT 0.0,
      total_reviews INTEGER DEFAULT 0,
      total_cleanings INTEGER DEFAULT 0,
      available_balance DECIMAL(10,2) DEFAULT 0.00,
      total_earnings DECIMAL(10,2) DEFAULT 0.00,
      verified BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `);

  // Tabela de perfis de cliente
  db.run(`
    CREATE TABLE IF NOT EXISTS client_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      address TEXT,
      preferences TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `);

  // Tabela de serviços de limpeza
  db.run(`
    CREATE TABLE IF NOT EXISTS cleanings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_id INTEGER NOT NULL,
      cleaner_id INTEGER,
      service_type TEXT NOT NULL,
      scheduled_date DATE NOT NULL,
      scheduled_time TIME NOT NULL,
      address TEXT NOT NULL,
      description TEXT,
      estimated_hours INTEGER NOT NULL,
      price DECIMAL(10,2) NOT NULL,
      status TEXT CHECK(status IN ('pending', 'assigned', 'in_progress', 'completed', 'cancelled', 'paid')) DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (client_id) REFERENCES users (id),
      FOREIGN KEY (cleaner_id) REFERENCES users (id)
    )
  `);

  // Tabela de pagamentos
  db.run(`
    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cleaning_id INTEGER NOT NULL,
      amount DECIMAL(10,2) NOT NULL,
      payment_method TEXT NOT NULL,
      status TEXT CHECK(status IN ('pending', 'processing', 'completed', 'failed', 'refunded')) DEFAULT 'pending',
      transaction_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (cleaning_id) REFERENCES cleanings (id)
    )
  `);

  // Tabela de avaliações
  db.run(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cleaning_id INTEGER NOT NULL,
      reviewer_id INTEGER NOT NULL,
      reviewed_id INTEGER NOT NULL,
      rating INTEGER CHECK(rating >= 1 AND rating <= 5),
      comment TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (cleaning_id) REFERENCES cleanings (id),
      FOREIGN KEY (reviewer_id) REFERENCES users (id),
      FOREIGN KEY (reviewed_id) REFERENCES users (id)
    )
  `);

  // Tabela de configurações de pagamento
  db.run(`
    CREATE TABLE IF NOT EXISTS payment_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pix_key TEXT,
      pix_key_type TEXT CHECK(pix_key_type IN ('cpf', 'cnpj', 'email', 'phone')) DEFAULT 'cpf',
      bank_name TEXT,
      account_number TEXT,
      agency TEXT,
      accept_pix BOOLEAN DEFAULT 1,
      accept_credit_card BOOLEAN DEFAULT 1,
      accept_debit_card BOOLEAN DEFAULT 1,
      accept_boleto BOOLEAN DEFAULT 1,
      accept_transfer BOOLEAN DEFAULT 1,
      agency_fee_percentage DECIMAL(5,2) DEFAULT 40.00,
      first_hour_price DECIMAL(10,2) DEFAULT 40.00,
      additional_hour_price DECIMAL(10,2) DEFAULT 20.00,
      products_price DECIMAL(10,2) DEFAULT 30.00,
      reward_bonus DECIMAL(10,2) DEFAULT 50.00,
      reward_threshold INTEGER DEFAULT 10,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabela de saques
  db.run(`
    CREATE TABLE IF NOT EXISTS withdrawals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      amount DECIMAL(10,2) NOT NULL,
      bank_name TEXT NOT NULL,
      account_number TEXT NOT NULL,
      agency TEXT NOT NULL,
      account_holder TEXT NOT NULL,
      account_type TEXT CHECK(account_type IN ('checking', 'savings')) DEFAULT 'checking',
      status TEXT CHECK(status IN ('pending', 'processing', 'completed', 'cancelled')) DEFAULT 'pending',
      description TEXT,
      processed_date DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `);

  // Tabela de recompensas
  db.run(`
    CREATE TABLE IF NOT EXISTS rewards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cleaner_id INTEGER NOT NULL,
      cleaning_id INTEGER,
      amount DECIMAL(10,2) NOT NULL,
      reason TEXT NOT NULL,
      status TEXT CHECK(status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
      rejection_reason TEXT,
      approved_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (cleaner_id) REFERENCES users (id),
      FOREIGN KEY (cleaning_id) REFERENCES cleanings (id)
    )
  `);

  console.log('✅ Tabelas do banco inicializadas');
};

// Função para executar queries
const run = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(query, params, function(err) {
      if (err) {
        reject(err);
      } else {
        resolve({ id: this.lastID, changes: this.changes });
      }
    });
  });
};

// Função para buscar um registro
const get = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(query, params, (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
};

// Função para buscar múltiplos registros
const all = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(query, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
};

module.exports = {
  db,
  initDatabase,
  run,
  get,
  all
};
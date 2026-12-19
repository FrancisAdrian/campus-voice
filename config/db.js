const { Pool } = require('pg');
const bcrypt = require('bcrypt');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function init() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('student','teacher','admin','guidance')),
      is_active BOOLEAN NOT NULL DEFAULT TRUE
    );
    CREATE TABLE IF NOT EXISTS feedback (
      id SERIAL PRIMARY KEY,
      tracking_code TEXT NOT NULL UNIQUE,
      user_id INTEGER REFERENCES users(id),
      type TEXT NOT NULL DEFAULT 'Feedback',
      category TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      urgency TEXT NOT NULL DEFAULT 'Low',
      status TEXT NOT NULL DEFAULT 'Pending',
      assigned_to TEXT NOT NULL DEFAULT 'admin',
      response TEXT,
      responded_by INTEGER REFERENCES users(id),
      created_at TEXT NOT NULL,
      resolved_at TEXT
    );
    CREATE TABLE IF NOT EXISTS audit_log (
      id SERIAL PRIMARY KEY,
      user_id INTEGER,
      action TEXT NOT NULL,
      feedback_id INTEGER,
      at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const { rows } = await pool.query('SELECT COUNT(*) AS count FROM users');
  if (Number(rows[0].count) === 0) {
    const hash = bcrypt.hashSync('password123', 10);
    const accounts = [
      ['Ana Admin', 'admin@school.edu', 'admin'],
      ['Gina Guidance', 'guidance@school.edu', 'guidance'],
      ['Sam Student', 'student@school.edu', 'student'],
      ['Tess Teacher', 'teacher@school.edu', 'teacher']
    ];
    await Promise.all(accounts.map(([name, email, role]) =>
      pool.query(
        'INSERT INTO users (name,email,password_hash,role) VALUES ($1,$2,$3,$4)',
        [name, email, hash, role]
      )
    ));
    console.log('Seeded demo accounts (password: password123)');
  }
}

pool.init = init;
module.exports = pool;

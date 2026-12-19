const db = require('../config/db');
exports.findByEmail = async (email) => {
  const { rows } = await db.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
  return rows[0];
};

exports.all = async () => {
  const { rows } = await db.query('SELECT id,name,email,role,is_active FROM users ORDER BY role,name');
  return rows;
};

exports.create = async (name, email, hash, role) => {
  const { rows } = await db.query(
    'INSERT INTO users (name,email,password_hash,role) VALUES ($1,$2,$3,$4) RETURNING id',
    [name, email.toLowerCase(), hash, role]
  );
  return rows[0];
};

exports.toggle = (id) =>
  db.query('UPDATE users SET is_active = NOT is_active WHERE id = $1', [id]);

const db = require('../config/db');
const crypto = require('crypto');

const GUIDANCE_CATEGORIES = ['Safety', 'Bullying / Well-being'];

function newCode() {
  let code;
  do { code = 'CV-' + crypto.randomBytes(4).toString('hex').toUpperCase(); }
  while (db.prepare('SELECT 1 FROM feedback WHERE tracking_code = ?').get(code));
  return code;
}

exports.create = ({ userId, type, category, subject, message, urgency }) => {
  const code = newCode();
  const anon = !userId;
  // anonymous rows store the date only (no precise timestamp, no IP, no user id)
  const now = new Date().toISOString();
  const createdAt = anon ? now.slice(0, 10) : now;
  const assigned = GUIDANCE_CATEGORIES.includes(category) ? 'guidance' : 'admin';
  db.prepare(`INSERT INTO feedback (tracking_code,user_id,type,category,subject,message,urgency,assigned_to,created_at)
              VALUES (?,?,?,?,?,?,?,?,?)`).run(code, userId || null, type, category, subject, message, urgency, assigned, createdAt);
  return code;
};

exports.findByCode = (code) => db.prepare('SELECT * FROM feedback WHERE tracking_code = ?').get(code);
exports.findById = (id) => db.prepare(`SELECT f.*, u.name AS sender FROM feedback f LEFT JOIN users u ON u.id = f.user_id WHERE f.id = ?`).get(id);
exports.byUser = (uid) => db.prepare('SELECT * FROM feedback WHERE user_id = ? ORDER BY id DESC').all(uid);

exports.list = ({ assigned, category, status, q }) => {
  let sql = 'SELECT * FROM feedback WHERE assigned_to = ?';
  const p = [assigned];
  if (category) { sql += ' AND category = ?'; p.push(category); }
  if (status) { sql += ' AND status = ?'; p.push(status); }
  if (q) { sql += ' AND (subject LIKE ? OR message LIKE ?)'; p.push(`%${q}%`, `%${q}%`); }
  sql += " ORDER BY CASE urgency WHEN 'High' THEN 0 WHEN 'Medium' THEN 1 ELSE 2 END, id DESC";
  return db.prepare(sql).all(...p);
};

exports.respond = (id, response, status, staffId) => {
  db.prepare(`UPDATE feedback SET response = ?, status = ?, responded_by = ?,
              resolved_at = CASE WHEN ? = 'Resolved' THEN ? ELSE resolved_at END WHERE id = ?`)
    .run(response, status, staffId, status, new Date().toISOString(), id);
};

exports.log = (userId, action, feedbackId) =>
  db.prepare('INSERT INTO audit_log (user_id,action,feedback_id) VALUES (?,?,?)').run(userId, action, feedbackId);

exports.stats = (assigned) => {
  const where = assigned ? 'WHERE assigned_to = ?' : '';
  const args = assigned ? [assigned] : [];
  const row = db.prepare(`SELECT COUNT(*) total,
      SUM(status='Pending') pending, SUM(status='In Review') in_review, SUM(status='Resolved') resolved,
      AVG(CASE WHEN resolved_at IS NOT NULL THEN julianday(resolved_at) - julianday(created_at) END) avg_days
      FROM feedback ${where}`).get(...args);
  const byCat = db.prepare(`SELECT category, COUNT(*) n FROM feedback ${where} GROUP BY category ORDER BY n DESC`).all(...args);
  return { ...row, byCat };
};
exports.GUIDANCE_CATEGORIES = GUIDANCE_CATEGORIES;

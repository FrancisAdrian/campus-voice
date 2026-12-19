const db = require('../config/db');
const crypto = require('crypto');

const GUIDANCE_CATEGORIES = ['Safety', 'Bullying / Well-being'];

async function newCode() {
  let code;
  do {
    code = 'CV-' + crypto.randomBytes(4).toString('hex').toUpperCase();
    const { rows } = await db.query('SELECT 1 FROM feedback WHERE tracking_code = $1', [code]);
    if (!rows.length) return code;
  } while (true);
}

exports.create = async ({ userId, type, category, subject, message, urgency }) => {
  const code = await newCode();
  const anon = !userId;
  // anonymous rows store the date only (no precise timestamp, no IP, no user id)
  const now = new Date().toISOString();
  const createdAt = anon ? now.slice(0, 10) : now;
  const assigned = GUIDANCE_CATEGORIES.includes(category) ? 'guidance' : 'admin';
  await db.query(
    `INSERT INTO feedback (tracking_code,user_id,type,category,subject,message,urgency,assigned_to,created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [code, userId || null, type, category, subject, message, urgency, assigned, createdAt]
  );
  return code;
};

exports.findByCode = async (code) => {
  const { rows } = await db.query('SELECT * FROM feedback WHERE tracking_code = $1', [code]);
  return rows[0];
};

exports.findById = async (id) => {
  const { rows } = await db.query(
    `SELECT f.*, u.name AS sender FROM feedback f
     LEFT JOIN users u ON u.id = f.user_id WHERE f.id = $1`,
    [id]
  );
  return rows[0];
};

exports.byUser = async (uid) => {
  const { rows } = await db.query('SELECT * FROM feedback WHERE user_id = $1 ORDER BY id DESC', [uid]);
  return rows;
};

exports.list = async ({ assigned, category, status, q }) => {
  let sql = 'SELECT * FROM feedback WHERE assigned_to = $1';
  const p = [assigned];
  if (category) { sql += ` AND category = $${p.length + 1}`; p.push(category); }
  if (status) { sql += ` AND status = $${p.length + 1}`; p.push(status); }
  if (q) {
    sql += ` AND (subject ILIKE $${p.length + 1} OR message ILIKE $${p.length + 2})`;
    p.push(`%${q}%`, `%${q}%`);
  }
  sql += " ORDER BY CASE urgency WHEN 'High' THEN 0 WHEN 'Medium' THEN 1 ELSE 2 END, id DESC";
  const { rows } = await db.query(sql, p);
  return rows;
};

exports.respond = (id, response, status, staffId) =>
  db.query(
    `UPDATE feedback SET response = $1, status = $2, responded_by = $3,
     resolved_at = CASE WHEN $2 = 'Resolved' THEN $4 ELSE resolved_at END WHERE id = $5`,
    [response, status, staffId, new Date().toISOString(), id]
  );

exports.log = (userId, action, feedbackId) =>
  db.query('INSERT INTO audit_log (user_id,action,feedback_id) VALUES ($1,$2,$3)', [userId, action, feedbackId]);

exports.stats = async (assigned) => {
  const filter = assigned ? 'WHERE assigned_to = $1' : '';
  const args = assigned ? [assigned] : [];
  const rowResult = await db.query(
    `SELECT COUNT(*) AS total,
      COUNT(*) FILTER (WHERE status = 'Pending') AS pending,
      COUNT(*) FILTER (WHERE status = 'In Review') AS in_review,
      COUNT(*) FILTER (WHERE status = 'Resolved') AS resolved,
      AVG(EXTRACT(EPOCH FROM (resolved_at::timestamp - created_at::timestamp)) / 86400.0)::double precision AS avg_days
     FROM feedback ${filter}`,
    args
  );
  const categoryResult = await db.query(
    `SELECT category, COUNT(*) AS n FROM feedback ${filter} GROUP BY category ORDER BY n DESC`,
    args
  );
  return { ...rowResult.rows[0], byCat: categoryResult.rows };
};
exports.GUIDANCE_CATEGORIES = GUIDANCE_CATEGORIES;

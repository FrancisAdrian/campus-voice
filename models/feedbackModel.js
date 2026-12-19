const crypto = require('crypto');
const db = require('../config/db');

const guidanceCategories = new Set(['safety', 'bullying / well-being']);

const insertFeedback = db.prepare(`
  INSERT INTO feedback
    (tracking_code, user_id, type, category, subject, message, urgency, assigned_to, created_at)
  VALUES
    (@tracking_code, @user_id, @type, @category, @subject, @message, @urgency, @assigned_to, @created_at)
`);

exports.create = ({ userId, type, category, subject, message, urgency }) => {
  const assignedTo = guidanceCategories.has(category.toLowerCase()) ? 'guidance' : 'admin';
  const timestamp = new Date().toISOString();
  const createdAt = userId ? timestamp : timestamp.slice(0, 10);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const trackingCode = `CV-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    try {
      insertFeedback.run({
        tracking_code: trackingCode,
        user_id: userId || null,
        type,
        category,
        subject,
        message,
        urgency,
        assigned_to: assignedTo,
        created_at: createdAt
      });
      return trackingCode;
    } catch (error) {
      if (error.code !== 'SQLITE_CONSTRAINT_UNIQUE' ||
          !db.prepare('SELECT 1 FROM feedback WHERE tracking_code = ?').get(trackingCode)) {
        throw error;
      }
    }
  }

  throw new Error('Unable to generate a unique feedback tracking code.');
};

exports.findByCode = (code) =>
  db.prepare('SELECT * FROM feedback WHERE tracking_code = ?').get(code);

exports.byUser = (userId) =>
  db.prepare('SELECT * FROM feedback WHERE user_id = ? ORDER BY created_at DESC, id DESC').all(userId);

exports.list = ({ assigned, category, status, q } = {}) => {
  const filters = [];
  const values = [];

  if (assigned) {
    filters.push('assigned_to = ?');
    values.push(assigned);
  }
  if (category) {
    filters.push('category = ?');
    values.push(category);
  }
  if (status) {
    filters.push('status = ?');
    values.push(status);
  }
  if (q) {
    filters.push('(subject LIKE ? OR message LIKE ? OR tracking_code LIKE ?)');
    const term = `%${q}%`;
    values.push(term, term, term);
  }

  const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
  return db.prepare(`
    SELECT * FROM feedback
    ${where}
    ORDER BY CASE WHEN assigned_to = 'guidance' AND urgency = 'High' THEN 0 ELSE 1 END,
      created_at DESC, id DESC
  `).all(...values);
};

exports.stats = (assigned) => {
  const where = assigned ? 'WHERE assigned_to = ?' : '';
  const values = assigned ? [assigned] : [];
  const totals = db.prepare(`
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pending,
      SUM(CASE WHEN status = 'In Review' THEN 1 ELSE 0 END) AS inReview,
      SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) AS resolved
    FROM feedback
    ${where}
  `).get(...values);
  const byCategory = db.prepare(`
    SELECT category, COUNT(*) AS count
    FROM feedback
    ${where}
    GROUP BY category
    ORDER BY category
  `).all(...values);
  const byStatus = db.prepare(`
    SELECT status, COUNT(*) AS count
    FROM feedback
    ${where}
    GROUP BY status
    ORDER BY status
  `).all(...values);
  const resolution = db.prepare(`
    SELECT AVG(julianday(resolved_at) - julianday(created_at)) AS averageDays
    FROM feedback
    ${where ? `${where} AND` : 'WHERE'} status = 'Resolved' AND resolved_at IS NOT NULL
  `).get(...values);

  return {
    total: totals.total,
    pending: totals.pending || 0,
    inReview: totals.inReview || 0,
    resolved: totals.resolved || 0,
    resolutionRate: totals.total ? (totals.resolved || 0) * 100 / totals.total : 0,
    averageDaysToResolve: resolution.averageDays === null ? null : Number(resolution.averageDays),
    byCategory,
    byStatus
  };
};

exports.findById = (id) =>
  db.prepare('SELECT * FROM feedback WHERE id = ?').get(id);

exports.log = (userId, action, feedbackId) =>
  db.prepare('INSERT INTO audit_log (user_id, action, feedback_id) VALUES (?, ?, ?)')
    .run(userId, action, feedbackId);

exports.respond = (id, response, status, userId) =>
  db.prepare(`
    UPDATE feedback
    SET response = ?, status = ?, responded_by = ?,
        resolved_at = CASE WHEN ? = 'Resolved' THEN ? ELSE NULL END
    WHERE id = ?
  `).run(response, status, userId, status, new Date().toISOString(), id);

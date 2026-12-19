const fs = require('node:fs');
const path = require('node:path');
const bcrypt = require('bcrypt');

module.exports = async function resetTestDb() {
  const projectRoot = path.resolve(__dirname, '../..');
  const expectedDbFile = path.join(projectRoot, '.test-data', 'campus-voice.test.db');
  const configuredDbFile = path.resolve(process.env.DB_FILE || '');

  if (process.env.NODE_ENV !== 'test' || configuredDbFile !== expectedDbFile) {
    throw new Error(`Refusing to reset ${configuredDbFile}; tests must use ${expectedDbFile}`);
  }

  process.env.DB_FILE = expectedDbFile;
  fs.mkdirSync(path.dirname(expectedDbFile), { recursive: true });
  for (const suffix of ['', '-shm', '-wal']) {
    const file = expectedDbFile + suffix;
    if (fs.existsSync(file)) fs.unlinkSync(file);
  }

  const db = require('../../config/db');
  const passwordHash = bcrypt.hashSync('test-password', 10);
  const seed = db.transaction(() => {
    db.prepare('DELETE FROM audit_log').run();
    db.prepare('DELETE FROM feedback').run();
    db.prepare('DELETE FROM users').run();

    const insertUser = db.prepare(`
      INSERT INTO users (id, name, email, password_hash, role, is_active)
      VALUES (?, ?, ?, ?, ?, 1)
    `);
    insertUser.run(1, 'Ana Reyes', 's1@example.test', passwordHash, 'student');
    insertUser.run(2, 'Marco Villanueva', 's2@example.test', passwordHash, 'student');
    insertUser.run(3, 'Liza Bautista', 'admin@example.test', passwordHash, 'admin');
    insertUser.run(4, 'Gina Guidance', 'guidance@example.test', passwordHash, 'guidance');
    insertUser.run(5, 'Tess Teacher', 'teacher@example.test', passwordHash, 'teacher');

    const insertFeedback = db.prepare(`
      INSERT INTO feedback
        (id, tracking_code, user_id, type, category, subject, message, urgency,
         status, assigned_to, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?)
    `);
    insertFeedback.run(
      7, 'CV-TEST0007', 1, 'Feedback', 'General Suggestion',
      'student-one-only', 'A private student one submission.', 'Low', 'admin',
      '2026-12-01T10:00:00.000Z'
    );
    insertFeedback.run(
      12, 'CV-TEST0012', 2, 'Feedback', 'Safety',
      'guidance-only-safety', 'A sensitive safety submission.', 'High', 'guidance',
      '2026-12-02T10:00:00.000Z'
    );
  });

  seed();
  db.close();
};

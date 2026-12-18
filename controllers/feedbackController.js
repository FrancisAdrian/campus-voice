const Feedback = require('../models/feedbackModel');
const { CATEGORIES, URGENCY, TYPES, validateFeedback } = require('../lib/feedbackValidation');

exports.landing = (req, res) => res.render('home');

exports.form = (req, res) => res.render('submit', { errors: [], v: {}, CATEGORIES, URGENCY, TYPES });

exports.submit = (req, res) => {
  const result = validateFeedback(req.body);
  if (!result.valid) {
    return res.status(400).render('submit', {
      errors: result.errors,
      v: result.value,
      CATEGORIES,
      URGENCY,
      TYPES
    });
  }

  // anonymous = never attach a user id, even when logged in
  const userId = !result.value.anonymous && req.session.userId ? req.session.userId : null;
  const code = Feedback.create({ userId, ...result.value });
  return res.redirect(303, `/success?code=${encodeURIComponent(code)}`);
};

exports.success = (req, res) => {
  const code = typeof req.query.code === 'string' ? req.query.code.trim().toUpperCase() : '';
  const item = code ? Feedback.findByCode(code) : null;
  if (!item) return res.status(404).render('error', { code: 404, message: 'That submission could not be found.' });
  return res.render('success', { code: item.tracking_code });
};

exports.trackForm = (req, res) => {
  const code = typeof req.query.code === 'string' ? req.query.code.trim().toUpperCase() : '';
  if (!code) return res.render('track', { item: null, searched: false, code: '' });
  const item = Feedback.findByCode(code);
  res.render('track', { item, searched: true, code });
};

exports.studentDashboard = (req, res) =>
  res.render('student-dashboard', { items: Feedback.byUser(req.session.userId) });

exports.CATEGORIES = CATEGORIES;

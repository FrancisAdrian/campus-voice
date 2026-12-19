const bcrypt = require('bcrypt');
const User = require('../models/userModel');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SELF_ROLES = ['student', 'teacher']; // admin and guidance accounts are created only by an admin
const home = { admin: '/admin/dashboard', guidance: '/guidance/dashboard' };

const authView = (res, mode, d = {}) =>
  res.status(d.status || 200).render('auth', { mode, error: d.error || null, errors: d.errors || [], v: d.v || {} });

function startSession(req, res, u, next) {
  req.session.regenerate((err) => {
    if (err) return next(err);
    req.session.userId = u.id;
    req.session.name = u.name;
    req.session.role = u.role;
    res.redirect(home[u.role] || '/student/dashboard');
  });
}

exports.loginForm = (req, res) =>
  req.session.userId ? res.redirect(home[req.session.role] || '/student/dashboard') : authView(res, 'login');

exports.signupForm = (req, res) =>
  req.session.userId ? res.redirect(home[req.session.role] || '/student/dashboard') : authView(res, 'signup');

exports.login = async (req, res, next) => {
  const email = (req.body.email || '').trim();
  const password = req.body.password || '';
  const v = { email };
  if (!email || !password) return authView(res, 'login', { status: 400, error: 'Please fill in all required fields.', v });
  if (!EMAIL_RE.test(email)) return authView(res, 'login', { status: 400, error: 'Enter a valid email address.', v });

  const u = await User.findByEmail(email);
  const ok = u && u.is_active && await bcrypt.compare(password, u.password_hash);
  if (!ok) return authView(res, 'login', { status: 401, error: 'Wrong email or password, or the account is inactive.', v });
  startSession(req, res, u, next);
};

exports.signup = async (req, res, next) => {
  const v = { name: (req.body.name || '').trim(), email: (req.body.email || '').trim(), role: req.body.role };
  const pw = req.body.password || '';
  const pw2 = req.body.confirm || '';
  const errors = [];
  if (!v.name || !v.email || !pw || !pw2) errors.push('Please fill in all required fields.');
  if (v.name.length > 80) errors.push('Name is too long (max 80 characters).');
  if (v.email && !EMAIL_RE.test(v.email)) errors.push('Enter a valid email address.');
  if (pw && (pw.length < 8 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw))) errors.push('Password needs 8+ characters with at least one letter and one number.');
  if (pw && pw2 && pw !== pw2) errors.push('Passwords do not match.');
  if (!SELF_ROLES.includes(v.role)) errors.push('Choose Student or Teacher.');
  if (!errors.length && await User.findByEmail(v.email)) errors.push('An account with this email already exists.');
  if (errors.length) return authView(res, 'signup', { status: 400, errors, v });

  const r = await User.create(v.name, v.email, await bcrypt.hash(pw, 10), v.role);
  startSession(req, res, { id: r.id, name: v.name, role: v.role }, next);
};

exports.logout = (req, res) => req.session.destroy(() => { res.clearCookie('connect.sid'); res.redirect('/login'); });
exports.EMAIL_RE = EMAIL_RE;

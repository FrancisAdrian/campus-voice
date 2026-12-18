const bcrypt = require('bcrypt');
const User = require('../models/userModel');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const home = {
  admin: '/admin/dashboard',
  guidance: '/guidance/dashboard',
  student: '/student/dashboard',
  teacher: '/student/dashboard'
};

exports.loginForm = (req, res) => res.render('login', { error: null, email: '' });

exports.login = async (req, res, next) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (!email || !password) return res.status(400).render('login', { error: 'Please fill in all required fields.', email });
  if (!EMAIL_RE.test(email)) return res.status(400).render('login', { error: 'Enter a valid email address.', email });

  let u;
  let ok = false;
  try {
    u = User.findByEmail(email);
    ok = !!(u && u.is_active && await bcrypt.compare(password, u.password_hash));
  } catch (error) {
    return next(error);
  }
  if (!ok) return res.status(401).render('login', { error: 'Wrong email or password, or the account is inactive.', email });

  req.session.regenerate((err) => {
    if (err) return next(err);
    req.session.userId = u.id;
    req.session.name = u.name;
    req.session.role = u.role;
    req.session.save((saveError) => {
      if (saveError) return next(saveError);
      res.redirect(home[u.role]);
    });
  });
};

exports.logout = (req, res, next) => req.session.destroy((error) => {
  if (error) return next(error);
  res.clearCookie('connect.sid');
  res.redirect('/login');
});
exports.EMAIL_RE = EMAIL_RE;

const User = require('../models/userModel');

const deny = (res) => res.status(403).render('error', { code: 403, message: 'You do not have permission to open this page.' });

const requireActiveUser = (roles) => (req, res, next) => {
  if (!req.session.userId) return res.redirect('/login');

  const user = User.findById(req.session.userId);
  if (!user || !user.is_active) {
    return req.session.destroy((error) => {
      if (error) return next(error);
      res.clearCookie('connect.sid');
      res.redirect('/login');
    });
  }

  req.session.name = user.name;
  req.session.role = user.role;
  res.locals.user = { id: user.id, name: user.name, role: user.role };
  return !roles || roles.includes(user.role) ? next() : deny(res);
};

exports.isLoggedIn = requireActiveUser();
const role = (...roles) => requireActiveUser(roles);
exports.isAdmin = role('admin');
exports.isGuidance = role('guidance');
exports.isStaff = role('admin', 'guidance'); // reports
exports.deny = deny;

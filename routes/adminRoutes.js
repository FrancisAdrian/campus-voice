// Mounted twice in app.js: /admin (admin role) and /guidance (guidance role)
const r = require('express').Router();
const c = require('../controllers/adminController');
const { isAdmin, isGuidance } = require('../middleware/auth');
const asyncRoute = require('../middleware/asyncRoute');

const guard = (req, res, next) => (req.baseUrl === '/guidance' ? isGuidance : isAdmin)(req, res, next);
r.use(guard);
r.get('/dashboard', asyncRoute(c.dashboard));
r.get('/feedback/:id', asyncRoute(c.details));
r.post('/feedback/:id/respond', asyncRoute(c.respond));

// user management is admin-only
r.get('/users', (req, res, next) => req.baseUrl === '/admin' ? asyncRoute(c.users)(req, res, next) : next());
r.post('/users', (req, res, next) => req.baseUrl === '/admin' ? asyncRoute(c.addUser)(req, res, next) : next());
r.post('/users/:id/toggle', (req, res, next) => req.baseUrl === '/admin' ? asyncRoute(c.toggleUser)(req, res, next) : next());
module.exports = r;

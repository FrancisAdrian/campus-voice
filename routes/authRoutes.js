const r = require('express').Router();
const c = require('../controllers/authController');
const asyncRoute = require('../middleware/asyncRoute');
r.get('/login', asyncRoute(c.loginForm));
r.post('/login', asyncRoute(c.login));
r.get('/signup', asyncRoute(c.signupForm));
r.post('/signup', asyncRoute(c.signup));
r.post('/logout', asyncRoute(c.logout));
module.exports = r;

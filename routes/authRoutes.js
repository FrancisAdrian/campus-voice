const r = require('express').Router();
const c = require('../controllers/authController');
r.get('/login', c.loginForm);
r.post('/login', c.login);
r.get('/signup', c.signupForm);
r.post('/signup', c.signup);
r.post('/logout', c.logout);
module.exports = r;

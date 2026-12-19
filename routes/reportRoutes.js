const r = require('express').Router();
const { isStaff } = require('../middleware/auth');
const asyncRoute = require('../middleware/asyncRoute');
r.get('/', isStaff, asyncRoute(require('../controllers/adminController').reports));
module.exports = r;

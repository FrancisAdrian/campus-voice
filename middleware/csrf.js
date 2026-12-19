const crypto = require('node:crypto');

const protectedMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

module.exports = (req, res, next) => {
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  }

  res.locals.csrfToken = req.session.csrfToken;

  if (!protectedMethods.has(req.method)) return next();

  const submitted = req.body && req.body._csrf;
  const expectedBuffer = Buffer.from(req.session.csrfToken);
  const submittedBuffer = typeof submitted === 'string' ? Buffer.from(submitted) : Buffer.alloc(0);
  const matches = submittedBuffer.length === expectedBuffer.length &&
    crypto.timingSafeEqual(submittedBuffer, expectedBuffer);

  if (!matches) {
    return res.status(403).render('error', {
      code: 403,
      message: 'Your form has expired. Reload the page and try again.'
    });
  }

  return next();
};

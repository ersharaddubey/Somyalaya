const router = require('express').Router();
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({ windowMs: 60 * 1000, max: 30, standardHeaders: true, legacyHeaders: false });
const clean = v => String(v ?? '').replace(/[^\x20-\x7E]/g, ' ').slice(0, 200);

// Web Vitals and browser errors. Logged only, so nothing is stored in the database.
router.post('/', limiter, (req, res) => {
  const { type, name, value, path } = req.body;
  if (['vital', 'error'].includes(type)) {
    console.log(`CLIENT_${type.toUpperCase()} ${clean(name)} ${Number.isFinite(value) ? Math.round(value * 1000) / 1000 : ''} ${clean(path)}`);
  }
  res.status(204).end();
});

module.exports = router;

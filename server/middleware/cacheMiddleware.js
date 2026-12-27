// Shared (CDN) caching for anonymous GETs. Browsers always revalidate, and
// logged-in requests are never cached so admins see their edits immediately.
const publicCache = (seconds = 60) => (req, res, next) => {
  if (req.method === 'GET') {
    res.vary('Authorization');
    res.set('Cache-Control', req.headers.authorization
      ? 'private, no-store'
      : `public, max-age=0, s-maxage=${seconds}, stale-while-revalidate=${seconds}`);
    const writeHead = res.writeHead;
    res.writeHead = function (...args) {
      const status = typeof args[0] === 'number' ? args[0] : res.statusCode;
      if (status >= 400) res.setHeader('Cache-Control', 'no-store');
      return writeHead.apply(this, args);
    };
  }
  next();
};

module.exports = { publicCache };

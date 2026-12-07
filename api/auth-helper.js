/* Auth helper — middleware JWT */
const jwt = require('jsonwebtoken');

let JWT_SECRET = null;

function setSecret(secret) {
  JWT_SECRET = secret;
  console.log('✅ Auth helper: JWT_SECRET set');
}

function authenticateToken(req, res, next) {
  if (!JWT_SECRET) {
    console.warn('⚠️ JWT_SECRET belum di-set');
    return res.status(500).json({ ok: false, error: 'Server config error' });
  }

  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ ok: false, error: 'Token required' });

  jwt.verify(token, JWT_SECRET, function (err, user) {
    if (err) return res.status(403).json({ ok: false, error: 'Invalid token' });
    req.user = user;
    next();
  });
}

module.exports = { authenticateToken, setSecret };

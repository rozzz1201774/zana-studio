/* Patch untuk server.js — tambahkan 2 baris ini di ATAS module.exports atau di akhir file */

// Load router
const invitationsRouter = require('./invitations');
const authHelper = require('./auth-helper');

// Set JWT secret dari server.js
authHelper.setSecret(JWT_SECRET);

// Mount router
app.use('/api/invitations', invitationsRouter);

// Endpoint STATIC untuk serve dashboard (tanpa auth)
app.use('/api/invitations-public', (req, res, next) => {
  // Bypass auth — untuk dev only
  req.user = { username: 'Roma' };
  next();
}, invitationsRouter);

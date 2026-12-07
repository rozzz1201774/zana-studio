const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const Database = require('better-sqlite3');
const crypto = require('crypto');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// GANTI INI setelah login pertama!
const JWT_SECRET = 'zana-secret-fixed-key-2026-jangan-share';
const ADMIN_USER = 'Roma';
const ADMIN_PASS_DEFAULT = 'romazamzama2005';

// Database
const db = new Database('/var/www/api/admin.db');
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password_hash TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    tag TEXT,
    description TEXT,
    tech TEXT,
    link TEXT,
    thumb_type TEXT,
    sort_order INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_name TEXT,
    client_wa TEXT,
    package TEXT,
    price INTEGER,
    deadline DATE,
    status TEXT DEFAULT 'pending',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT,
    subject TEXT,
    message TEXT,
    is_read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// CORS whitelist
const allowedOrigins = [
  'https://hbw.my.id',
  'https://www.hbw.my.id',
  'http://localhost:8006',
  'http://127.0.0.1:8006',
  'http://localhost:3001',
  'http://127.0.0.1:3001'
];

app.use(cors({
  origin: function(origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error('Not allowed by CORS'));
  },
  credentials: false,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Rate limit login
const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { error: 'Terlalu banyak percobaan. Tunggu 1 menit.' }
});

// Auth middleware
function auth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// ===== AUTH =====
app.post('/api/login', loginLimiter, async (req, res) => {
  const { username, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user) return res.status(401).json({ error: 'Username atau password salah' });

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ error: 'Username atau password salah' });

  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, username: user.username });
});

app.post('/api/change-password', auth, async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'Password minimal 6 karakter' });
  }
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  const ok = await bcrypt.compare(oldPassword, user.password_hash);
  if (!ok) return res.status(401).json({ error: 'Password lama salah' });

  const hash = await bcrypt.hash(newPassword, 10);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, req.user.id);
  res.json({ ok: true });
});

app.get('/api/me', auth, (req, res) => {
  res.json({ username: req.user.username });
});

// ===== PROJECTS =====
app.get('/api/projects', auth, (req, res) => {
  res.json(db.prepare('SELECT * FROM projects ORDER BY sort_order, id').all());
});
app.post('/api/projects', auth, (req, res) => {
  const { title, tag, description, tech, link, thumb_type } = req.body;
  const info = db.prepare(
    'INSERT INTO projects (title, tag, description, tech, link, thumb_type) VALUES (?,?,?,?,?,?)'
  ).run(title, tag, description, tech, link, thumb_type);
  res.json({ id: info.lastInsertRowid });
});
app.put('/api/projects/:id', auth, (req, res) => {
  const { title, tag, description, tech, link, thumb_type } = req.body;
  db.prepare(
    'UPDATE projects SET title=?, tag=?, description=?, tech=?, link=?, thumb_type=? WHERE id=?'
  ).run(title, tag, description, tech, link, thumb_type, req.params.id);
  res.json({ ok: true });
});
app.delete('/api/projects/:id', auth, (req, res) => {
  db.prepare('DELETE FROM projects WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});

// ===== ORDERS =====
app.get('/api/orders', auth, (req, res) => {
  res.json(db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all());
});
app.post('/api/orders', auth, (req, res) => {
  const { client_name, client_wa, package: pkg, price, deadline, status, notes } = req.body;
  const info = db.prepare(
    'INSERT INTO orders (client_name, client_wa, package, price, deadline, status, notes) VALUES (?,?,?,?,?,?,?)'
  ).run(client_name, client_wa, pkg, price, deadline, status || 'pending', notes);
  res.json({ id: info.lastInsertRowid });
});
app.put('/api/orders/:id', auth, (req, res) => {
  const { client_name, client_wa, package: pkg, price, deadline, status, notes } = req.body;
  db.prepare(
    'UPDATE orders SET client_name=?, client_wa=?, package=?, price=?, deadline=?, status=?, notes=? WHERE id=?'
  ).run(client_name, client_wa, pkg, price, deadline, status, notes, req.params.id);
  res.json({ ok: true });
});
app.delete('/api/orders/:id', auth, (req, res) => {
  db.prepare('DELETE FROM orders WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});

// ===== MESSAGES =====
app.get('/api/messages', auth, (req, res) => {
  res.json(db.prepare('SELECT * FROM messages ORDER BY created_at DESC').all());
});
app.post('/api/messages', (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !message) return res.status(400).json({ error: 'Field wajib kosong' });
  db.prepare('INSERT INTO messages (name, email, subject, message) VALUES (?,?,?,?)')
    .run(name, email, subject || '-', message);
  res.json({ ok: true });
});
app.put('/api/messages/:id/read', auth, (req, res) => {
  db.prepare('UPDATE messages SET is_read=1 WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});
app.delete('/api/messages/:id', auth, (req, res) => {
  db.prepare('DELETE FROM messages WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});

// ===== STATS =====
app.get('/api/stats', auth, (req, res) => {
  const projects = db.prepare('SELECT COUNT(*) as c FROM projects').get().c;
  const orders = db.prepare('SELECT COUNT(*) as c FROM orders').get().c;
  const ordersPending = db.prepare("SELECT COUNT(*) as c FROM orders WHERE status='pending'").get().c;
  const messagesUnread = db.prepare('SELECT COUNT(*) as c FROM messages WHERE is_read=0').get().c;
  res.json({ projects, orders, ordersPending, messagesUnread });
});

// Health
app.get('/api/health', (req, res) => res.json({ ok: true, time: new Date() }));

/* ─── INVITATIONS ROUTER ─── */
const invitationsRouter = require('./invitations');
const authHelper = require('./auth-helper');
authHelper.setSecret(JWT_SECRET);
app.use('/api/invitations', invitationsRouter);

/* ═══ LANDING API — Editor Landing Page ═══ */
const landingModule = require('./landing');
landingModule.init(db, auth);
app.use('/api/landing', landingModule.router);

/* ═══ LANDING APPLY — Generate undangan.html ═══ */
const landingApplyModule = require('./landing-apply');
landingApplyModule.init(db, auth);
app.use('/api/landing/apply', landingApplyModule.router);

// ===== KONFIGURASI MULTER & UPLOAD MUSIK =====
const musicStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    let rawSlug = req.params.template || req.query.template || '';
    if (!rawSlug) return cb(new Error('Template/slug required'));
    let cleanSlug = rawSlug.replace(/^undangan-/, '');

    const possiblePaths = [
      path.join('/var/www/html', `undangan-${cleanSlug}`),
      path.join('/var/www/html/undangan', cleanSlug),
      path.join('/var/www/html', cleanSlug)
    ];

    let targetDir = null;
    for (const p of possiblePaths) {
      if (fs.existsSync(p)) {
        targetDir = p;
        break;
      }
    }

    if (!targetDir) {
      targetDir = path.join('/var/www/html', `undangan-${cleanSlug}`);
      fs.mkdirSync(targetDir, { recursive: true });
    }

    cb(null, targetDir);
  },
  filename: function (req, file, cb) {
    cb(null, 'musik.mp3');
  }
});

const uploadMusicMulter = multer({
  storage: musicStorage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.includes('audio') || file.originalname.match(/\.(mp3|wav|m4a)$/i)) {
      cb(null, true);
    } else {
      cb(new Error('Hanya file audio (.mp3, .wav, .m4a) yang diperbolehkan!'));
    }
  }
});

// Route Endpoint Upload Musik — Query-Based (fix Nginx decode)
app.post('/api/templates/music/upload', auth, uploadMusicMulter.single('audio'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'Tidak ada file audio yang diunggah.' });
    }
    res.json({
      success: true,
      message: `Musik untuk template [${req.query.template || '-'}] berhasil diperbarui!`,
      file: req.file.filename
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Route Endpoint Upload Musik
app.post('/api/templates/{*template}/music', auth, uploadMusicMulter.single('audio'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'Tidak ada file audio yang diunggah.' });
    }
    res.json({
      success: true,
      message: `Musik untuk template [${req.params.template}] berhasil diperbarui!`,
      file: req.file.filename
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Global Error Handler untuk JSON
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ success: false, error: `Multer Error: ${err.message}` });
  } else if (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
  next();
});

// Start Server
app.listen(PORT, '127.0.0.1', () => {
  console.log('✅ CYBER ADMIN API running on http://127.0.0.1:' + PORT);
});

// Seed admin user
(async () => {
  const existing = db.prepare('SELECT * FROM users WHERE username = ?').get(ADMIN_USER);
  if (!existing) {
    const hash = await bcrypt.hash(ADMIN_PASS_DEFAULT, 10);
    db.prepare('INSERT INTO users (username, password_hash) VALUES (?,?)').run(ADMIN_USER, hash);
    console.log('');
    console.log('╔════════════════════════════════════════════╗');
    console.log('║  👤 ADMIN USER DIBUAT                     ║');
    console.log('║  Username: roma                            ║');
    console.log('║  Password: RomaCyber2026!                  ║');
    console.log('║  ⚠️  GANTI setelah login pertama!          ║');
    console.log('╚════════════════════════════════════════════╝');
    console.log('');
  }
})();

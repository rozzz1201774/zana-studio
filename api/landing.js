/* =====================================================
   ZANA LANDING API — Editor Landing Page
   ===================================================== */
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();

/* ═══ DEPENDENCIES INJECTED (dari server.js) ═══ */
let db = null;
let auth = null;

let authMiddleware = null;

function init(database, authFn) {
  db = database;
  authMiddleware = authFn;
}

/* Wrapper: panggil authMiddleware runtime */
function requireAuth(req, res, next) {
  if (typeof authMiddleware === 'function') {
    return authMiddleware(req, res, next);
  }
  return res.status(500).json({ ok: false, error: 'Auth belum di-init' });
}

/* ═══ MULTER — Upload foto landing ═══ */
const LANDING_ROOT = '/var/www/html/landing-assets';
if (!fs.existsSync(LANDING_ROOT)) fs.mkdirSync(LANDING_ROOT, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, LANDING_ROOT);
  },
  filename: function (req, file, cb) {
    const target = (req.query.target || 'general').replace(/[^a-z0-9_-]/gi, '');
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, target + '-' + Date.now() + ext);
  }
});
const upload = multer({ storage: storage, limits: { fileSize: 25 * 1024 * 1024 } });

/* ═══ 1. LOAD SEMUA CONFIG + TIER ═══ */
router.get('/load', requireAuth, function (req, res) {
  try {
    const configRows = db.prepare('SELECT key, value FROM landing_config').all();
    const config = {};
    configRows.forEach(r => { config[r.key] = r.value; });

    const tiers = db.prepare('SELECT * FROM landing_tiers WHERE active = 1 ORDER BY order_index').all();
    // Parse features JSON
    tiers.forEach(t => {
      try { t.features = JSON.parse(t.features || '[]'); } catch(e) { t.features = []; }
    });

    res.json({ ok: true, config, tiers });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

/* ═══ 2. SAVE CONFIG (key-value) ═══ */
router.put('/save', requireAuth, function (req, res) {
  try {
    const { config } = req.body;
    if (!config || typeof config !== 'object') {
      return res.status(400).json({ ok: false, error: 'config required' });
    }
    const stmt = db.prepare('INSERT OR REPLACE INTO landing_config (key, value, updated_at) VALUES (?, ?, ?)');
    const now = Math.floor(Date.now() / 1000);
    const tx = db.transaction(function (entries) {
      entries.forEach(function ([k, v]) { stmt.run(k, String(v), now); });
    });
    tx(Object.entries(config));
    res.json({ ok: true, saved: Object.keys(config).length });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

/* ═══ 3. UPDATE TIER ═══ */
router.put('/tier/update', requireAuth, function (req, res) {
  try {
    const t = req.body;
    if (!t || !t.slug) return res.status(400).json({ ok: false, error: 'slug required' });

    const featuresJson = JSON.stringify(t.features || []);
    db.prepare(`
      UPDATE landing_tiers SET
        name = ?, price = ?, price_old = ?, promo_percent = ?,
        revisi = ?, hosting = ?, galeri = ?, features = ?
      WHERE slug = ?
    `).run(
      t.name || null, t.price || 0, t.price_old || null, t.promo_percent || null,
      t.revisi || 0, t.hosting || 0, t.galeri || null, featuresJson, t.slug
    );

    res.json({ ok: true, slug: t.slug });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

/* ═══ 4. CREATE TIER BARU ═══ */
router.post('/tier/create', requireAuth, function (req, res) {
  try {
    const t = req.body;
    if (!t || !t.slug || !t.name) return res.status(400).json({ ok: false, error: 'slug & name required' });

    const maxOrder = db.prepare('SELECT COALESCE(MAX(order_index), 0) AS m FROM landing_tiers').get();
    const nextOrder = (maxOrder.m || 0) + 1;

    db.prepare(`
      INSERT INTO landing_tiers (slug, name, price, price_old, promo_percent, revisi, hosting, galeri, features, order_index)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      t.slug, t.name, t.price || 0, t.price_old || null, t.promo_percent || null,
      t.revisi || 0, t.hosting || 0, t.galeri || null, JSON.stringify(t.features || []), nextOrder
    );

    res.json({ ok: true, slug: t.slug });
  } catch (e) {
    if (e.message.indexOf('UNIQUE') !== -1) {
      return res.status(400).json({ ok: false, error: 'Slug sudah ada' });
    }
    res.status(500).json({ ok: false, error: e.message });
  }
});

/* ═══ 5. DELETE TIER (soft delete) ═══ */
router.post('/tier/delete', requireAuth, function (req, res) {
  try {
    const slug = req.body && req.body.slug;
    if (!slug) return res.status(400).json({ ok: false, error: 'slug required' });

    db.prepare('UPDATE landing_tiers SET active = 0 WHERE slug = ?').run(slug);
    res.json({ ok: true, slug });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

/* ═══ 6. UPLOAD FOTO ═══ */
router.post('/upload', requireAuth, function (req, res, next) {
  upload.single('file')(req, res, function (err) {
    if (err) {
      if (err instanceof multer.MulterError) {
        return res.status(400).json({ ok: false, error: 'Upload error: ' + err.message });
      }
      return res.status(500).json({ ok: false, error: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ ok: false, error: 'No file uploaded' });
    }

    const target = req.query.target || 'general';
    const relUrl = '/landing-assets/' + req.file.filename;

    // Kalau upload untuk tier (target=slug-tier), update kolom screenshot
    if (target.indexOf('tier-') === 0) {
      const slug = target.replace('tier-', '');
      try {
        db.prepare('UPDATE landing_tiers SET screenshot = ? WHERE slug = ?').run(relUrl, slug);
      } catch (e) {}
    } else {
      // Kalau hero atau general, update landing_config
      try {
        const key = 'image_' + target;
        db.prepare('INSERT OR REPLACE INTO landing_config (key, value, updated_at) VALUES (?, ?, ?)')
          .run(key, relUrl, Math.floor(Date.now() / 1000));
      } catch (e) {}
    }

    res.json({ ok: true, url: relUrl, target });
  });
});

module.exports = { router, init };

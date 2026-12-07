/* =====================================================
   INVITATIONS ROUTER — /api/invitations
   ===================================================== */
const vm = require('vm');
const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { authenticateToken } = require('./auth-helper'); // kita bikin nanti

const router = express.Router();

const HTML_ROOT = '/var/www/html';
const TEMPLATES = [
  'undangan-eternal-luxury',
  'undangan-royal-maroon',
  'undangan-sakura-blossom',
  'undangan-sakura-syari',
  'undangan-aurora-night'
];
const ELEGAN_TEMPLATES = [
  'undangan/celestial',
  'undangan/botanical',
  'undangan/sapphire',
  'undangan/blush'
];

/* Utility: scan folder undangan */
function scanInvitations() {
  const results = [];

  // Scan root /var/www/html/undangan-*/
  const rootDirs = fs.readdirSync(HTML_ROOT).filter(function (d) {
    if (!d.startsWith('undangan-')) return false;
    // Exclude platinum folders — dihandle khusus di bawah
    if (d === 'undangan-adat-jawa' || d === 'undangan-platinum') return false;
    const full = path.join(HTML_ROOT, d);
    return fs.statSync(full).isDirectory() && fs.existsSync(path.join(full, 'data.js'));
  });
  rootDirs.forEach(function (slug) {
    const folder = path.join(HTML_ROOT, slug);
    const data = readDataJs(folder);
    results.push({
      slug: slug,
      path: folder,
      type: 'premium',
      template: data && data.template || 'unknown',
      couple: data && data.groom && data.bride ? (data.groom.name + ' & ' + data.bride.name) : '-',
      date: data && data.wedding ? data.wedding.dateDisplay : '-',
      hashtag: data && data.wedding ? data.wedding.hashtag : ''
    });
  });

  // Scan /var/www/html/undangan/*/
  // === PLATINUM (Adat Jawa) ===
  const platinumFolders = ['undangan-adat-jawa', 'undangan-platinum'];
  platinumFolders.forEach(function (folder) {
    const full = path.join(HTML_ROOT, folder);
    if (!fs.existsSync(full)) return;
    const dataFile = path.join(full, 'data.js');
    const data = readDataJs(full);
    results.push({
      slug: folder,
      path: full,
      type: 'platinum',
      template: data && data.template || 'platinum-adat-jawa',
      couple: data && data.groom && data.bride ? (data.groom.name + ' & ' + data.bride.name) : '-',
      date: data && data.wedding ? data.wedding.dateDisplay : '-',
      hashtag: data && data.wedding ? data.wedding.hashtag : ''
    });
  });

  const eleganRoot = path.join(HTML_ROOT, 'undangan');
  if (fs.existsSync(eleganRoot)) {
    fs.readdirSync(eleganRoot).forEach(function (sub) {
      const full = path.join(eleganRoot, sub);
      if (fs.statSync(full).isDirectory() && fs.existsSync(path.join(full, 'data.js'))) {
        const data = readDataJs(full);
        results.push({
          slug: 'undangan/' + sub,
          path: full,
          type: 'elegan',
          template: data && data.template || sub,
          couple: data && data.groom && data.bride ? (data.groom.name + ' & ' + data.bride.name) : '-',
          date: data && data.wedding ? data.wedding.dateDisplay : '-',
          hashtag: data && data.wedding ? data.wedding.hashtag : ''
        });
      }
    });
  }


// Scan /var/www/html/klien/*/
const klienRoot = path.join(HTML_ROOT, 'klien');
if (fs.existsSync(klienRoot)) {
  fs.readdirSync(klienRoot).forEach(function (sub) {
    const full = path.join(klienRoot, sub);
    if (fs.statSync(full).isDirectory() && fs.existsSync(path.join(full, 'data.js'))) {
      const data = readDataJs(full);
      results.push({
        slug: sub,
        path: full,
        type: 'klien',
        template: data && data.template || sub,
        couple: data && data.groom && data.bride ? (data.groom.name + ' & ' + data.bride.name) : '-',
        date: data && data.wedding ? data.wedding.dateDisplay : '-',
        hashtag: data && data.wedding ? data.wedding.hashtag : ''
      });
    }
  });
}

  return results;
}

/* Utility: read data.js → JSON */
function readDataJs(folder) {
  const file = path.join(folder, 'data.js');
  if (!fs.existsSync(file)) return null;
  try {
    const content = fs.readFileSync(file, 'utf8');
    
    // Pakai vm module — aman, sandboxed
    const sandbox = { window: {}, console: { log: function(){} } };
    vm.createContext(sandbox);
    vm.runInContext(content, sandbox, { timeout: 1000 });
    
    return sandbox.window.WEDDING_DATA || null;
  } catch (e) {
    console.error('readDataJs error [' + folder + ']:', e.message);
    return null;
  }
}
/* Utility: write JSON → data.js */
function writeDataJs(folder, newData) {
  const file = path.join(folder, 'data.js');
  
  // Baca data lama dulu
  let oldData = null;
  try {
    if (fs.existsSync(file)) {
      oldData = readDataJs(folder);
    }
  } catch (e) {
    console.warn('Gagal baca data lama:', e.message);
  }
  
  // Deep merge: newData override oldData
  const merged = deepMerge(oldData || {}, newData || {});
  
  const header = '/* Auto-generated by ZANA Dashboard — jangan edit manual */\n';
  const jsonStr = JSON.stringify(merged, null, 2);
  const content = header + 'window.WEDDING_DATA = ' + jsonStr + ';\n';
  fs.writeFileSync(file, Buffer.from(content, 'utf8'), 'utf8');
}

function deepMerge(target, source) {
  if (!source) return target;
  if (!target) return source;
  if (typeof target !== 'object' || typeof source !== 'object') return source;
  if (Array.isArray(target) || Array.isArray(source)) return source; // Array: replace
  
  const result = { ...target };
  for (const key in source) {
    if (source.hasOwnProperty(key)) {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])
          && target[key] && typeof target[key] === 'object' && !Array.isArray(target[key])) {
        result[key] = deepMerge(target[key], source[key]);
      } else {
        result[key] = source[key];
      }
    }
  }
  return result;
}
// GET /api/invitations — list semua undangan
router.get('/', authenticateToken, function (req, res) {
  try {
    const list = scanInvitations();
    res.json({ ok: true, count: list.length, data: list });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// GET /api/invitations/:slug(*)
// GET /api/invitations/detail?slug=xxx — alternatif query-based
router.get('/detail', authenticateToken, function (req, res) {
  var slug = (req.query.slug || '').trim();
  if (!slug) return res.status(400).json({ ok: false, error: 'Slug required' });
  var folder = resolveFolder(slug);
  if (!folder) return res.status(404).json({ ok: false, error: 'Not found: ' + slug });
  var data = readDataJs(folder);
  if (!data) return res.status(500).json({ ok: false, error: 'Failed to read data.js' });
  res.json({ ok: true, slug: slug, data: data });
});

router.get('/{*splat}', authenticateToken, function (req, res) {
  const slug = decodeURIComponent(req.params.splat || req.params.splat || '');
  const folder = resolveFolder(slug);
  if (!folder) return res.status(404).json({ ok: false, error: 'Not found' });

  const data = readDataJs(folder);
  if (!data) return res.status(500).json({ ok: false, error: 'Failed to read data.js' });

  res.json({ ok: true, slug: slug, data: data });
});

// PUT /api/invitations/:slug(*)
// PUT /api/invitations/detail?slug=xxx — alternatif query-based save
router.put('/detail', authenticateToken, function (req, res) {
  var slug = (req.query.slug || '').trim();
  if (!slug) return res.status(400).json({ ok: false, error: 'Slug required' });
  var folder = resolveFolder(slug);
  if (!folder) return res.status(404).json({ ok: false, error: 'Not found: ' + slug });
  try {
    writeDataJs(folder, req.body);
    res.json({ ok: true, message: 'Saved', slug: slug });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

router.put('/{*splat}', authenticateToken, function (req, res) {
  const slug = decodeURIComponent(req.params.splat);
  const folder = resolveFolder(slug);
  if (!folder) return res.status(404).json({ ok: false, error: 'Not found' });

  try {
    writeDataJs(folder, req.body);
    res.json({ ok: true, message: 'Saved', slug: slug });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// POST /api/invitations/create — bikin undangan baru dari template
// POST /api/invitations/create — bikin klien baru (auto-copy template + generate data.js)
router.post('/create', authenticateToken, function (req, res) {
  try {
    var slug = (req.body.slug || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
    var template = req.body.template;
    var groomName = (req.body.groomName || 'Pria').trim();
    var brideName = (req.body.brideName || 'Wanita').trim();
    
    if (!slug || !template) {
      return res.status(400).json({ ok: false, error: 'Slug & template required' });
    }
    
    // Source folder template
    var sourceFolder;
    if (template.indexOf('/') !== -1) {
      // Template punya subfolder (contoh: undangan/celestial)
      sourceFolder = path.join(HTML_ROOT, template);
    } else if (template.indexOf('undangan-') === 0) {
      // Template udah ada prefix (contoh: undangan-eternal-luxury)
      sourceFolder = path.join(HTML_ROOT, template);
    } else {
      // Template tanpa prefix (contoh: eternal-luxury → undangan-eternal-luxury)
      sourceFolder = path.join(HTML_ROOT, 'undangan-' + template);
    }

    // Fallback: cek 4 kandidat folder
    if (!fs.existsSync(sourceFolder)) {
      var candidates = [
        path.join(HTML_ROOT, 'undangan-' + template),
        path.join(HTML_ROOT, template),
        path.join(HTML_ROOT, 'undangan', template),
        path.join(HTML_ROOT, 'klien', template)
      ];
      for (var ci = 0; ci < candidates.length; ci++) {
        if (fs.existsSync(candidates[ci])) {
          sourceFolder = candidates[ci];
          break;
        }
      }
    }
    
    if (!fs.existsSync(sourceFolder)) {
      return res.status(404).json({ ok: false, error: 'Template not found: ' + template });
    }
    
    // Target folder klien
    var clientFolder = path.join(HTML_ROOT, 'klien', slug);
    
    if (fs.existsSync(clientFolder)) {
      return res.status(400).json({ ok: false, error: 'Slug sudah dipakai: ' + slug });
    }
    
    // Pastikan folder klien parent ada
    var klienParent = path.join(HTML_ROOT, 'klien');
    if (!fs.existsSync(klienParent)) {
      fs.mkdirSync(klienParent, { recursive: true });
    }
    
    // Copy folder template ke folder klien
    fs.cpSync(sourceFolder, clientFolder, { recursive: true });
    
    // Generate data.js baru
    var groomInit = groomName.charAt(0).toUpperCase();
    var brideInit = brideName.charAt(0).toUpperCase();
    var templateName = template.indexOf('/') !== -1 ? template.split('/').pop() : template.replace('undangan-', '');
    
    var newData = {
      slug: slug,
      template: templateName,
      preloaderName: 'The Wedding Of',
      groom: {
        name: groomName,
        fullName: groomName,
        role: 'The Groom',
        parentLabel: 'Putra dari',
        parents: 'Bapak & Ibu',
        instagram: '@' + groomName.toLowerCase().replace(/\s+/g, ''),
        photo: 'pria.jpg',
        quote: 'Kamu adalah alasan aku tersenyum setiap hari.'
      },
      bride: {
        name: brideName,
        fullName: brideName,
        role: 'The Bride',
        parentLabel: 'Putri dari',
        parents: 'Bapak & Ibu',
        instagram: '@' + brideName.toLowerCase().replace(/\s+/g, ''),
        photo: 'wanita.jpg',
        quote: 'Bersamamu, hidup terasa lebih indah.'
      },
      wedding: {
        tagline: 'The Wedding Of',
        coverEyebrow: 'The Wedding Celebration Of',
        dateDisplay: 'Sabtu, 1 Januari 2027',
        dateShort: '01 · 01 · 2027',
        dateISO: '2027-01-01T09:00:00',
        hashtag: '#' + groomName.replace(/\s+/g, '') + brideName.replace(/\s+/g, '') + 'Forever'
      },
      venue: {
        name: 'Gedung Pernikahan',
        address: 'Silakan isi alamat lengkap',
        mapsUrl: 'https://maps.google.com/?q=Jakarta',
        akad: { time: '09.00 WIB' },
        resepsi: { time: '11.00 WIB' }
      },
      rundown: [],
      loveStory: [],
      gallery: [],
      gift: {
        banks: [
          { bankName: 'BANK BCA', number: '1234567890', owner: groomName },
          { bankName: 'BANK MANDIRI', number: '9876543210', owner: brideName }
        ],
        address: { receiver: groomName, address: 'Silakan isi alamat' }
      },
      doa: { arabic: '', latin: '', arti: '' },
      adab: [],
      vows: { groom: '', bride: '' },
      dresscode: [],
      music: { src: 'musik.mp3' }
    };
    
    // Tulis data.js
    writeDataJs(clientFolder, newData);
    
    // Set ownership www-data (33 = www-data UID/GID)
    // Set ownership www-data RECURSIVE (33 = www-data UID/GID)
function chownRecursive(dir) {
  try { fs.chownSync(dir, 33, 33); } catch (e) {}
  try {
    var items = fs.readdirSync(dir);
    items.forEach(function(name) {
      var full = path.join(dir, name);
      try {
        var stat = fs.statSync(full);
        if (stat.isDirectory()) chownRecursive(full);
        else fs.chownSync(full, 33, 33);
      } catch (e) {}
    });
  } catch (e) {}
}
chownRecursive(clientFolder);
    
    res.json({
      ok: true,
      message: 'Klien baru berhasil dibuat',
      slug: slug,
      url: '/klien/' + slug + '/',
      redirect: '/dashboard/?edit=' + encodeURIComponent('klien/' + slug)
    });
    
  } catch (e) {
    console.error('❌ Create error:', e);
    res.status(500).json({ ok: false, error: e.message });
  }
});
/* Resolve slug → folder path */
function resolveFolder(slug) {
  if (!slug) return null;
  slug = String(slug).trim().replace(/^\/+|\/+$/g, '');
  if (!slug) return null;
  
  // Kandidat path (urutan prioritas)
  var candidates = [
    path.join(HTML_ROOT, slug),                          // /var/www/html/klien/slug
    path.join(HTML_ROOT, 'undangan-' + slug),            // /var/www/html/undangan-xxx
    path.join(HTML_ROOT, 'undangan', slug),              // /var/www/html/undangan/xxx
    path.join(HTML_ROOT, 'klien', slug)                  // /var/www/html/klien/xxx
  ];
  
  for (var i = 0; i < candidates.length; i++) {
    try {
      if (fs.existsSync(path.join(candidates[i], 'data.js'))) {
        return candidates[i];
      }
    } catch (e) { /* skip */ }
  }
  return null;
}
/* Multer — upload foto */
/* Multer — upload foto */
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Ambil slug dari query string (req.params belum tersedia di multer)
    const slug = req.query.slug || req.body.slug;
    if (!slug) return cb(new Error('Slug required'));
    const folder = resolveFolder(slug);
    if (!folder) return cb(new Error('Folder not found: ' + slug));
    cb(null, folder);
  },
  filename: function (req, file, cb) {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, safeName);
  }
});
const upload = multer({ storage: storage, limits: { fileSize: 25 * 1024 * 1024 } });

// POST /api/invitations/:slug/upload
router.post('/upload/{*splat}', authenticateToken, function (req, res, next) {
  upload.single('file')(req, res, function (err) {
    if (err) {
      console.error('❌ Multer error:', err.message);
      return res.status(500).json({ ok: false, error: 'Multer: ' + err.message });
    }
    if (!req.file) return res.status(400).json({ ok: false, error: 'No file' });

    var targetName = req.query.target || req.body.targetName;
    var oldPath = req.file.path;
    var newPath = oldPath;

    if (targetName) {
      var folder = path.dirname(oldPath);
      if (targetName.indexOf('.') === -1) {
        var ext = path.extname(oldPath);
        targetName = targetName + ext;
      }
      newPath = path.join(folder, targetName);

            try {
        fs.renameSync(oldPath, newPath);
        // Set ownership ke www-data (biar nginx bisa serve)
        try { fs.chownSync(newPath, 33, 33); } catch (e) { console.warn('chown gagal:', e.message); }
      } catch (e) {
        console.error('❌ Rename error:', e.message);
        return res.status(500).json({ ok: false, error: 'Gagal rename: ' + e.message });
      }
    }

    res.json({ ok: true, filename: path.basename(newPath), path: newPath, targetName: targetName });
  });
});


// POST /api/invitations/delete — hapus klien
// Body: { slug }
router.post('/delete', authenticateToken, function (req, res) {
  try {
    var slug = (req.body.slug || '').trim();
    if (!slug) return res.status(400).json({ ok: false, error: 'Slug required' });
    
    var folder = resolveFolder(slug);
    if (!folder) return res.status(404).json({ ok: false, error: 'Folder not found: ' + slug });
    
    // Safety: jangan hapus template demo
    var blocked = ['undangan-eternal-luxury', 'undangan-royal-maroon', 'undangan-sakura-blossom', 'undangan-sakura-syari', 'undangan-aurora-night', 'undangan'];
    if (blocked.indexOf(slug) !== -1 || slug.indexOf('undangan/') === 0) {
      return res.status(403).json({ ok: false, error: 'Tidak boleh hapus template demo' });
    }
    
    // Backup dulu ke /tmp
    var timestamp = Date.now();
    var backupPath = '/tmp/zana-deleted-' + slug.replace(/\//g, '-') + '-' + timestamp;
    try {
      fs.cpSync(folder, backupPath, { recursive: true });
      console.log('Backup:', backupPath);
    } catch (e) {
      console.warn('Backup gagal:', e.message);
    }
    
    // Hapus folder
    fs.rmSync(folder, { recursive: true, force: true });
    
    res.json({ ok: true, message: 'Klien dihapus', slug: slug, backup: backupPath });
    
  } catch (e) {
    console.error('❌ Delete error:', e);
    res.status(500).json({ ok: false, error: e.message });
  }
});


module.exports = router;


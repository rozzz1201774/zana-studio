/* =====================================================
   ZANA LANDING — Apply ke undangan.html
   Rule: Empty value = SKIP (jangan hapus konten existing)
   ===================================================== */
const express = require('express');
const fs = require('fs');
const router = express.Router();

let db = null;
let authMiddleware = null;

function init(database, authFn) {
  db = database;
  authMiddleware = authFn;
}

function requireAuth(req, res, next) {
  if (typeof authMiddleware === 'function') return authMiddleware(req, res, next);
  return res.status(500).json({ ok: false, error: 'Auth belum di-init' });
}

const HTML_PATH = '/var/www/html/undangan.html';

/* Escape HTML entities biar user-input gak ngerusak tag */
function escHtml(s) {
  if (!s) return '';
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/* Extract content antara 2 marker */
function extractBetween(html, startMarker, endMarker) {
  var i = html.indexOf(startMarker);
  if (i === -1) return null;
  i += startMarker.length;
  var j = html.indexOf(endMarker, i);
  if (j === -1) return null;
  return { start: i, end: j, content: html.substring(i, j) };
}

/* Replace content antara 2 marker */
function replaceBetween(html, startMarker, endMarker, newContent) {
  var i = html.indexOf(startMarker);
  if (i === -1) return { ok: false, html: html, reason: 'start marker not found' };
  var afterStart = i + startMarker.length;
  var j = html.indexOf(endMarker, afterStart);
  if (j === -1) return { ok: false, html: html, reason: 'end marker not found' };
  return {
    ok: true,
    html: html.substring(0, afterStart) + newContent + html.substring(j),
    reason: null
  };
}

/* ═══ AUTO-CLEANUP BACKUP (simpan 5 terbaru aja) ═══ */
function cleanupOldBackups(prefix, keep) {
  try {
    var pathLib = require('path');
    var dir = pathLib.dirname(prefix);
    var base = pathLib.basename(prefix);
    var files = fs.readdirSync(dir)
      .filter(function (f) { return f.indexOf(base + '.bak-apply-') === 0; })
      .map(function (f) { return { name: f, path: dir + '/' + f }; });

    // Sort by mtime desc (terbaru di atas)
    files.sort(function (a, b) {
      try {
        return fs.statSync(b.path).mtimeMs - fs.statSync(a.path).mtimeMs;
      } catch (e) { return 0; }
    });

    // Hapus yang di luar top N
    var deleted = 0;
    files.slice(keep).forEach(function (f) {
      try { fs.unlinkSync(f.path); deleted++; } catch (e) {}
    });
    return deleted;
  } catch (e) {
    return 0;
  }
}

/* ═══ MAIN — APPLY ═══ */
router.post('/', requireAuth, function (req, res) {
  try {
    if (!fs.existsSync(HTML_PATH)) {
      return res.status(500).json({ ok: false, error: 'undangan.html tidak ditemukan' });
    }

    /* 1. Baca DB */
    var configRows = db.prepare('SELECT key, value FROM landing_config').all();
    var config = {};
    configRows.forEach(function (r) { config[r.key] = r.value; });

    /* 2. Baca HTML */
    var html = fs.readFileSync(HTML_PATH, 'utf8');
    var original = html;

    var updated = [];
    var skipped = [];

    /* 3. Helper: apply kalau value ada & gak kosong */
    function applyIfFilled(key, startMarker, endMarker, buildContent) {
      var val = config[key];
      if (!val || String(val).trim() === '') {
        skipped.push(key + ' (empty)');
        return;
      }
      var content = buildContent(String(val).trim());
      var r = replaceBetween(html, startMarker, endMarker, content);
      if (r.ok) {
        html = r.html;
        updated.push(key);
      } else {
        skipped.push(key + ' (' + r.reason + ')');
      }
    }

    /* ═══ HERO TITLE ═══
       Format HTML: <h1 class="hero-h1 reveal">...</h1>
       User input biasa: "Undangan digital yang bikin momen kalian abadi."
       Kita pertahankan class + wrap di tag h1.
       Formatting <em> dihilangkan karena user-input plain text. */
    applyIfFilled('hero_title',
      '<!-- ZANA:HERO_TITLE:START -->',
      '<!-- ZANA:HERO_TITLE:END -->',
      function (val) {
        return '\n      <h1 class="hero-h1 reveal">\n        ' + escHtml(val) + '\n      </h1>\n      ';
      }
    );

    /* ═══ HERO SUBTITLE ═══
       Format HTML: <p class="hero-p reveal">...</p> */
    applyIfFilled('hero_subtitle',
      '<!-- ZANA:HERO_SUBTITLE:START -->',
      '<!-- ZANA:HERO_SUBTITLE:END -->',
      function (val) {
        return '\n      <p class="hero-p reveal">\n        ' + escHtml(val) + '\n      </p>\n      ';
      }
    );

    /* ═══ HERO CTA ═══
       Update teks + link tombol CTA pertama. Tombol WhatsApp dibiarkan.
       Marker: ZANA:HERO_CTA:START / END */
    var ctaText = (config.hero_cta_text || '').trim();
    var ctaLink = (config.hero_cta_link || '').trim();
    if (!ctaText && !ctaLink) {
      skipped.push('hero_cta_text+link (both empty)');
    } else {
      var ctaBlock = extractBetween(html,
        '<!-- ZANA:HERO_CTA:START -->',
        '<!-- ZANA:HERO_CTA:END -->');
      if (!ctaBlock) {
        skipped.push('hero_cta (marker not found)');
      } else {
        /* Regex cuma untuk 1 <a> pertama dalam blok CTA */
        var newCtaBlock = ctaBlock.content;
        var originalFirstA = newCtaBlock.match(/<a href="[^"]*" class="btn btn-coral btn-lg">[\s\S]*?<\/a>/);
        if (originalFirstA) {
          var newLink = ctaLink || '#karya';
          var newText = ctaText || 'Lihat Karya';
          var newA = '<a href="' + escHtml(newLink) + '" class="btn btn-coral btn-lg">\n          ' +
                     escHtml(newText) + '\n          <i class="fa-solid fa-arrow-right"></i>\n        </a>';
          newCtaBlock = newCtaBlock.replace(originalFirstA[0], newA);
          var r = replaceBetween(html,
            '<!-- ZANA:HERO_CTA:START -->',
            '<!-- ZANA:HERO_CTA:END -->',
            newCtaBlock);
          if (r.ok) {
            html = r.html;
            updated.push('hero_cta_text');
            if (ctaLink) updated.push('hero_cta_link');
          } else {
            skipped.push('hero_cta (' + r.reason + ')');
          }
        } else {
          skipped.push('hero_cta (first <a> not found)');
        }
      }
    }

    /* ═══ FAQ 1-3 ═══
       Format HTML: <details class="faq-item reveal">
                       <summary>Q</summary>
                       <p>A</p>
                     </details>
       Rule: kalau Q & A dua-duanya kosong → skip. Kalau salah satu ada → replace keduanya
       (yang kosong pakai placeholder "—"). */
    [1, 2, 3].forEach(function (n) {
      var q = (config['faq_' + n + '_q'] || '').trim();
      var a = (config['faq_' + n + '_a'] || '').trim();
      if (!q && !a) {
        skipped.push('faq_' + n + ' (both empty)');
        return;
      }
      var markerStart = '<!-- ZANA:FAQ_' + n + ':START -->';
      var markerEnd = '<!-- ZANA:FAQ_' + n + ':END -->';
      var block = extractBetween(html, markerStart, markerEnd);
      if (!block) {
        skipped.push('faq_' + n + ' (marker not found)');
        return;
      }
      var qText = q || '(kosong)';
      var aText = a || '(kosong)';
      var newFaqBlock = '\n      <details class="faq-item reveal">\n' +
                        '        <summary>' + escHtml(qText) + '</summary>\n' +
                        '        <p>' + escHtml(aText) + '</p>\n' +
                        '      </details>\n      ';
      var r = replaceBetween(html, markerStart, markerEnd, newFaqBlock);
      if (r.ok) {
        html = r.html;
        updated.push('faq_' + n + '_q');
        updated.push('faq_' + n + '_a');
      } else {
        skipped.push('faq_' + n + ' (' + r.reason + ')');
      }
    });

    /* ═══ HERO PREVIEW HP ═══
       Update foto bg, eyebrow, nama 1, nama 2, tanggal, link.
       Foto: kalau ada, replace background-image URL.
       Text: kalau ada, replace di dalam tag. */
    var previewFields = {
      preview_eyebrow: { marker: 'preview_eyebrow', tag: 'span', class: 'preview-eyebrow' },
      preview_name_1: { marker: 'preview_name_1', special: 'name1' },
      preview_name_2: { marker: 'preview_name_2', special: 'name2' },
      preview_date:   { marker: 'preview_date', tag: 'span', class: 'preview-date' }
    };

    var previewMarkerStart = '<!-- ZANA:PREVIEW_HP:START -->';
    var previewMarkerEnd = '<!-- ZANA:PREVIEW_HP:END -->';
    var previewBlock = extractBetween(html, previewMarkerStart, previewMarkerEnd);

    if (!previewBlock) {
      skipped.push('preview_hp (marker not found)');
    } else {
      var newPreviewContent = previewBlock.content;

      /* 1. Foto bg */
      var bgImg = (config['preview_bg_img'] || '').trim();
      if (bgImg) {
        var oldBgMatch = newPreviewContent.match(/background-image:\s*url\('[^']*'\);/);
        if (oldBgMatch) {
          newPreviewContent = newPreviewContent.replace(
            oldBgMatch[0],
            "background-image: url('" + escHtml(bgImg) + "');"
          );
          updated.push('preview_bg_img');
        } else {
          skipped.push('preview_bg_img (pattern not found)');
        }
      } else {
        skipped.push('preview_bg_img (empty)');
      }

      /* 2. Eyebrow */
      var eyebrow = (config['preview_eyebrow'] || '').trim();
      if (eyebrow) {
        var oldEyebrow = newPreviewContent.match(/<span class="preview-eyebrow">[^<]*<\/span>/);
        if (oldEyebrow) {
          newPreviewContent = newPreviewContent.replace(
            oldEyebrow[0],
            '<span class="preview-eyebrow">' + escHtml(eyebrow) + '</span>'
          );
          updated.push('preview_eyebrow');
        } else {
          skipped.push('preview_eyebrow (pattern not found)');
        }
      } else {
        skipped.push('preview_eyebrow (empty)');
      }

      /* 3. Nama 1 + Nama 2 */
      var name1 = (config['preview_name_1'] || '').trim();
      var name2 = (config['preview_name_2'] || '').trim();
      if (name1 || name2) {
        var oldName = newPreviewContent.match(/<h2 class="preview-name">[\s\S]*?<\/h2>/);
        if (oldName) {
          /* Ambil nama existing kalau salah satu kosong */
          var oldNameContent = oldName[0];
          var oldNameMatch = oldNameContent.match(/<h2 class="preview-name">([^<]+)<br><em>&<\/em><br>([^<]+)<\/h2>/);
          var finalName1 = name1 || (oldNameMatch ? oldNameMatch[1].trim() : 'Nama1');
          var finalName2 = name2 || (oldNameMatch ? oldNameMatch[2].trim() : 'Nama2');
          var newName = '<h2 class="preview-name">' + escHtml(finalName1) + '<br><em>&</em><br>' + escHtml(finalName2) + '</h2>';
          newPreviewContent = newPreviewContent.replace(oldNameContent, newName);
          if (name1) updated.push('preview_name_1');
          if (name2) updated.push('preview_name_2');
        } else {
          skipped.push('preview_name (pattern not found)');
        }
      } else {
        skipped.push('preview_name_1+2 (both empty)');
      }

      /* 4. Tanggal */
      var pdate = (config['preview_date'] || '').trim();
      if (pdate) {
        var oldDate = newPreviewContent.match(/<span class="preview-date">[^<]*<\/span>/);
        if (oldDate) {
          newPreviewContent = newPreviewContent.replace(
            oldDate[0],
            '<span class="preview-date">' + escHtml(pdate) + '</span>'
          );
          updated.push('preview_date');
        } else {
          skipped.push('preview_date (pattern not found)');
        }
      } else {
        skipped.push('preview_date (empty)');
      }

      /* 5. Link Buka Undangan */
      var plink = (config['preview_link'] || '').trim();
      if (plink) {
        var oldLink = newPreviewContent.match(/onclick="window\.open\('[^']*','_blank'\)"/);
        if (oldLink) {
          newPreviewContent = newPreviewContent.replace(
            oldLink[0],
            'onclick="window.open(\'' + escHtml(plink) + '\',\'_blank\')"'
          );
          updated.push('preview_link');
        } else {
          skipped.push('preview_link (pattern not found)');
        }
      } else {
        skipped.push('preview_link (empty)');
      }

      /* Apply kalau ada perubahan */
      if (newPreviewContent !== previewBlock.content) {
        var rp = replaceBetween(html, previewMarkerStart, previewMarkerEnd, newPreviewContent);
        if (rp.ok) {
          html = rp.html;
        } else {
          skipped.push('preview_hp (' + rp.reason + ')');
        }
      }
    }

    /* ═══ HERO META (3 kotak stat) ═══
       Format HTML: <span class="meta-num" data-count="47">0</span>
                    <span class="meta-label">Klien Puas</span>
       Update per-meta slot. Skip kalau kosong. */
    var metaMarkerStart = '<!-- ZANA:HERO_META:START -->';
    var metaMarkerEnd = '<!-- ZANA:HERO_META:END -->';
    var metaBlock = extractBetween(html, metaMarkerStart, metaMarkerEnd);

    if (!metaBlock) {
      skipped.push('hero_meta (marker not found)');
    } else {
      var newMetaContent = metaBlock.content;
      var metaSlots = [];

      /* Split blok meta jadi 3 slot <div class="meta-item">...</div> */
      var metaItemRegex = /<div class="meta-item">[\s\S]*?<\/div>/g;
      var matches = metaBlock.content.match(metaItemRegex);
      if (matches) {
        metaSlots = matches;
      }

      [1, 2, 3].forEach(function (n) {
        var numKey = 'meta_' + n + '_num';
        var labelKey = 'meta_' + n + '_label';
        var numVal = (config[numKey] || '').trim();
        var labelVal = (config[labelKey] || '').trim();

        if (!numVal && !labelVal) {
          skipped.push('meta_' + n + ' (both empty)');
          return;
        }
        if (metaSlots.length < n) {
          skipped.push('meta_' + n + ' (slot not found)');
          return;
        }

        var oldSlot = metaSlots[n - 1];
        var newSlot = oldSlot;

        if (numVal) {
          /* Replace isi <span class="meta-num"...>...</span> */
          var numRegex = /<span class="meta-num"[^>]*>[\s\S]*?<\/span>/;
          var oldNum = newSlot.match(numRegex);
          if (oldNum) {
            newSlot = newSlot.replace(oldNum[0], '<span class="meta-num">' + escHtml(numVal) + '</span>');
          }
        }
        if (labelVal) {
          /* Replace isi <span class="meta-label">...</span> */
          var labelRegex = /<span class="meta-label">[^<]*<\/span>/;
          var oldLabel = newSlot.match(labelRegex);
          if (oldLabel) {
            newSlot = newSlot.replace(oldLabel[0], '<span class="meta-label">' + escHtml(labelVal) + '</span>');
          }
        }

        if (newSlot !== oldSlot) {
          newMetaContent = newMetaContent.replace(oldSlot, newSlot);
          if (numVal) updated.push(numKey);
          if (labelVal) updated.push(labelKey);
        }
      });

      if (newMetaContent !== metaBlock.content) {
        var rm = replaceBetween(html, metaMarkerStart, metaMarkerEnd, newMetaContent);
        if (rm.ok) {
          html = rm.html;
        } else {
          skipped.push('hero_meta (' + rm.reason + ')');
        }
      }
    }

    /* ═══ SHOWCASE PREMIUM 1-4 ═══
       Loop 4 card. Tiap card handle:
       - Foto bg (background-image URL)
       - Eyebrow (span.mini-eyebrow)
       - Nama 1 + Nama 2 (h3 di mini-cover)
       - Tanggal (span.mini-date)
       - Judul tema (h3 di showcard-body)
       - Deskripsi (p di showcard-body)
       - Link demo (a.showcard-btn)
       Rule: kalau field kosong → SKIP. */
    [1, 2, 3, 4].forEach(function (n) {
      var prefix = 'showcase_premium_' + n;
      var markerStart = '<!-- ZANA:SHOWCASE_PREMIUM_' + n + ':START -->';
      var markerEnd = '<!-- ZANA:SHOWCASE_PREMIUM_' + n + ':END -->';

      var block = extractBetween(html, markerStart, markerEnd);
      if (!block) {
        skipped.push(prefix + ' (marker not found)');
        return;
      }
      var newContent = block.content;
      var cardChanged = false;

      /* 1. Foto bg — background-image: url('...') */
      var bgImg = (config[prefix + '_bg_img'] || '').trim();
      if (bgImg) {
        var oldBg = newContent.match(/background-image:\s*url\('[^']*'\);/);
        if (oldBg) {
          newContent = newContent.replace(oldBg[0], "background-image: url('" + escHtml(bgImg) + "');");
          cardChanged = true;
        } else {
          skipped.push(prefix + '_bg_img (pattern not found)');
        }
      } else {
        skipped.push(prefix + '_bg_img (empty)');
      }

      /* 2. Eyebrow */
      var eyebrow = (config[prefix + '_eyebrow'] || '').trim();
      if (eyebrow) {
        var oldEyebrow = newContent.match(/<span class="mini-eyebrow">[^<]*<\/span>/);
        if (oldEyebrow) {
          newContent = newContent.replace(oldEyebrow[0], '<span class="mini-eyebrow">' + escHtml(eyebrow) + '</span>');
          cardChanged = true;
        } else {
          skipped.push(prefix + '_eyebrow (pattern not found)');
        }
      } else {
        skipped.push(prefix + '_eyebrow (empty)');
      }

      /* 3. Nama 1 + Nama 2 — <h3>Fajar<br>&amp; Citra</h3> */
      var name1 = (config[prefix + '_name_1'] || '').trim();
      var name2 = (config[prefix + '_name_2'] || '').trim();
      if (name1 || name2) {
        var oldNameMatch = newContent.match(/<div class="mini-cover">[\s\S]*?<h3>([^<]+)<br>&amp;\s*([^<]+)<\/h3>/);
        if (oldNameMatch) {
          var finalN1 = name1 || oldNameMatch[1].trim();
          var finalN2 = name2 || oldNameMatch[2].trim();
          var oldNameTag = oldNameMatch[0].match(/<h3>[\s\S]*?<\/h3>/)[0];
          var newNameTag = '<h3>' + escHtml(finalN1) + '<br>&amp; ' + escHtml(finalN2) + '</h3>';
          newContent = newContent.replace(oldNameTag, newNameTag);
          cardChanged = true;
        } else {
          skipped.push(prefix + '_name (pattern not found)');
        }
      } else {
        skipped.push(prefix + '_name_1+2 (both empty)');
      }

      /* 4. Tanggal */
      var pdate = (config[prefix + '_date'] || '').trim();
      if (pdate) {
        var oldDate = newContent.match(/<span class="mini-date">[^<]*<\/span>/);
        if (oldDate) {
          newContent = newContent.replace(oldDate[0], '<span class="mini-date">' + escHtml(pdate) + '</span>');
          cardChanged = true;
        } else {
          skipped.push(prefix + '_date (pattern not found)');
        }
      } else {
        skipped.push(prefix + '_date (empty)');
      }

      /* 5. Judul tema — <h3>...</h3> di dalam <div class="showcard-body"> */
      var title = (config[prefix + '_title'] || '').trim();
      if (title) {
        var oldTitle = newContent.match(/<div class="showcard-body">[\s\S]*?<h3>[^<]*<\/h3>/);
        if (oldTitle) {
          var oldTitleTag = oldTitle[0].match(/<h3>[^<]*<\/h3>/)[0];
          newContent = newContent.replace(oldTitleTag, '<h3>' + escHtml(title) + '</h3>');
          cardChanged = true;
        } else {
          skipped.push(prefix + '_title (pattern not found)');
        }
      } else {
        skipped.push(prefix + '_title (empty)');
      }

      /* 6. Deskripsi — <p>...</p> di dalam <div class="showcard-body"> */
      var desc = (config[prefix + '_desc'] || '').trim();
      if (desc) {
        var oldDesc = newContent.match(/<div class="showcard-body">[\s\S]*?<p>[\s\S]*?<\/p>/);
        if (oldDesc) {
          var oldDescTag = oldDesc[0].match(/<p>[\s\S]*?<\/p>/)[0];
          newContent = newContent.replace(oldDescTag, '<p>' + escHtml(desc) + '</p>');
          cardChanged = true;
        } else {
          skipped.push(prefix + '_desc (pattern not found)');
        }
      } else {
        skipped.push(prefix + '_desc (empty)');
      }

      /* 7. Link Demo */
      var plink = (config[prefix + '_link'] || '').trim();
      if (plink) {
        var oldLink = newContent.match(/<a href="[^"]*" target="_blank" rel="noopener noreferrer" class="showcard-btn">/);
        if (oldLink) {
          newContent = newContent.replace(oldLink[0], '<a href="' + escHtml(plink) + '" target="_blank" rel="noopener noreferrer" class="showcard-btn">');
          cardChanged = true;
        } else {
          skipped.push(prefix + '_link (pattern not found)');
        }
      } else {
        skipped.push(prefix + '_link (empty)');
      }

      /* Apply kalau ada perubahan */
      if (cardChanged) {
        var rc = replaceBetween(html, markerStart, markerEnd, newContent);
        if (rc.ok) {
          html = rc.html;
          updated.push(prefix);
        } else {
          skipped.push(prefix + ' (' + rc.reason + ')');
        }
      }
    });

    /* 4. Kalau ada perubahan → backup + tulis */
    if (html === original) {
      return res.json({
        ok: true,
        changed: false,
        message: 'Tidak ada perubahan (semua value kosong atau sama)',
        updated: updated,
        skipped: skipped
      });
    }

    var ts = Math.floor(Date.now() / 1000);
    var backupPath = HTML_PATH + '.bak-apply-' + ts;
    fs.copyFileSync(HTML_PATH, backupPath);
    fs.writeFileSync(HTML_PATH, html, 'utf8');

    // Auto-cleanup: simpan 5 backup terbaru aja
    var deletedCount = cleanupOldBackups(HTML_PATH, 5);

    res.json({
      ok: true,
      changed: true,
      backup: backupPath,
      backupsDeleted: deletedCount,
      updated: updated,
      skipped: skipped,
      bytesBefore: original.length,
      bytesAfter: html.length
    });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

/* ═══ GET — Preview (belum tulis file) ═══ */
router.get('/preview', requireAuth, function (req, res) {
  try {
    var configRows = db.prepare('SELECT key, value FROM landing_config').all();
    var config = {};
    configRows.forEach(function (r) { config[r.key] = r.value; });
    res.json({ ok: true, config: config });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

module.exports = { router, init };

(function () {
  'use strict';
  var D = window.WEDDING_DATA;
  if (!D) { console.warn('WEDDING_DATA gak ada'); return; }
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return document.querySelectorAll(s); };

  /* ═══ TEMPLATE CONFIG ═══ */
var CONFIG = {
  "eternal-luxury": {
    rundownContainer: '.rundown-list',
    rundownTmpl: '<div class="rundown-item reveal-item"><div class="rundown-time"><span class="time-start">{{timeStart}}</span><span class="time-end">{{timeEnd}}</span></div><div class="rundown-dot"><i class="{{icon}}"></i></div><div class="rundown-content"><h3>{{title}}</h3><p>{{desc}}</p></div></div>',
    loveContainer: '.love-3d-wrap',
    loveTmpl: '<article class="love-3d-item reveal-item"><div class="love-3d-photo"><img src="{{photo}}" alt=""><div class="photo-frame-gold"></div></div><div class="love-3d-text"><span class="love-3d-year">{{year}}</span><h3>{{title}}</h3><p>{{desc}}</p></div></article>',
    galleryContainer: '#film-track',
    galleryTmpl: '<figure class="film-frame" data-index="{{index}}"><img src="{{src}}" alt=""><figcaption>{{caption}}</figcaption></figure>',
    banksContainer: null,
    banksTmpl: '<div class="luxury-card reveal-item"><div class="luxury-bg"></div><div class="luxury-shine"></div><div class="luxury-content"><div class="luxury-header"><span>{{bankName}}</span><i class="fas fa-gem"></i></div><div class="luxury-chip"><div class="chip-line"></div><div class="chip-line"></div><div class="chip-line"></div></div><p class="luxury-number">{{number}}</p><p class="luxury-owner">a.n. {{owner}}</p><button class="luxury-btn" onclick="copyRekening(\'{{number}}\', this)"><i class="far fa-copy"></i> Salin</button></div></div>'
  },
  "aurora-night": {
    rundownContainer: '.rundown-list',
    loveContainer: '.love-3d-wrap',
    galleryContainer: '#film-track',
    banksType: 'luxury'
  },
  "royal-maroon": {
    rundownContainer: '.event-timeline',
    rundownTmpl: '<div class="event-timeline-item reveal-item"><div class="event-tl-marker"><i class="{{icon}}"></i></div><div class="event-tl-card">{{badge}}<h3>{{title}}</h3><p class="event-tl-time"><i class="far fa-clock"></i> {{timeStart}} WIB — {{timeEnd}}</p><p class="event-tl-desc">{{desc}}</p></div></div>',
    loveContainer: '.love-timeline',
    loveTmpl: '<div class="love-item reveal-item"><div class="love-dot"><i class="fas fa-heart"></i></div><div class="love-card"><span class="love-year">{{year}}</span><h3>{{title}}</h3><p>{{desc}}</p></div></div>',
    galleryContainer: '#gallery-grid',
    galleryTmpl: '<figure class="gallery-item reveal-item" data-index="{{index}}"><img src="{{src}}" alt=""><div class="gallery-overlay"><div class="gallery-icon"><i class="fas fa-expand"></i></div><span class="gallery-label">{{caption}}</span></div><div class="gallery-shine"></div></figure>',
    banksContainer: '.gift-cards',
    banksTmpl: '<div class="gift-card reveal-item"><div class="gift-card-header"><span>{{bankName}}</span><i class="fas fa-credit-card"></i></div><p class="gift-rek">{{number}}</p><p class="gift-owner">a.n. {{owner}}</p><button class="btn-copy" onclick="copyRekening(\'{{number}}\', this)"><i class="far fa-copy"></i> Salin No. Rekening</button></div>'
  },
  "sakura-blossom": {
    rundownContainer: '#acara-track',
    rundownTmpl: '<div class="acara-card reveal-item"><div class="acara-card-bg"><div class="acara-card-blob"></div><span class="acara-icon-wrap"><i class="{{icon}}"></i></span></div><div class="acara-card-content"><span class="acara-badge">{{badge}}</span><h3>{{title}}</h3><p class="acara-time"><i class="far fa-clock"></i> {{timeStart}} WIB — {{timeEnd}}</p><p class="acara-loc"><i class="fas fa-map-marker-alt"></i><br>{{desc}}</p></div></div>',
    loveContainer: '.story-vertical',
    loveTmpl: '<article class="story-row reveal-item"><div class="story-photo"><img src="{{photo}}" alt=""><div class="photo-tint"></div></div><div class="story-text"><span class="story-year">{{year}}</span><h3>{{title}}</h3><p>{{desc}}</p></div></article>',
    galleryContainer: '#gallery-track',
    galleryTmpl: '<figure class="gal-slide" data-index="{{index}}"><img src="{{src}}" alt=""><figcaption>{{caption}}</figcaption></figure>',
    banksContainer: '.pergament-wrapper',
    banksTmpl: '<div class="scroll-pergament reveal-item"><div class="pergament-roll top"></div><div class="pergament-body"><div class="pergament-content"><h4 data-bind-none="true">{{bankName}}</h4><div class="pergament-chip"><i class="fas fa-credit-card"></i></div><p class="pergament-number">{{number}}</p><p class="pergament-owner">a.n. {{owner}}</p><button class="pergament-btn" onclick="copyRekening(\'{{number}}\', this)"><i class="far fa-copy"></i> Salin No. Rekening</button></div></div><div class="pergament-roll bottom"></div></div>'
  },
"celestial": {
  rundownContainer: '.events-grid',
  rundownTmpl: '<div class="event-card reveal"><div class="event-glow"></div><div class="event-icon-wrap"><i class="{{icon}}"></i></div><div class="event-detail"><p class="ev-date">{{dateDisplay}}</p><p class="ev-time">{{timeStart}} — {{timeEnd}}</p><h3>{{title}}</h3><p class="ev-place">{{desc}}</p></div></div>',
  loveContainer: '.timeline',
  loveTmpl: '<div class="timeline-item reveal"><div class="tl-node"></div><div class="tl-card"><span class="tl-year">{{year}}</span><h3>{{title}}</h3><p>{{desc}}</p></div></div>',
  galleryContainer: '.gallery-grid',
  galleryTmpl: '<div class="g-item reveal" data-index="{{index}}"><img src="{{src}}" alt=""><div class="g-overlay"><i class="fa-solid fa-expand"></i></div></div>',
  banksContainer: '.gift-cards',
  banksTmpl: '<div class="gift-card reveal"><div class="gift-card-glow"></div><div class="gift-head"><span class="gift-bank">{{bankName}}</span><span class="gift-chip"></span></div><div class="gift-rek">{{number}}</div><div class="gift-name">a.n. {{owner}}</div><button class="copy-btn" onclick="copyRekening(\'{{number}}\', this)"><i class="far fa-copy"></i> Salin Nomor</button></div>'
},
"botanical": {
  rundownContainer: '.events-grid',
  rundownTmpl: '<div class="event-card reveal"><div class="event-glow"></div><div class="event-icon-wrap"><i class="{{icon}}"></i></div><div class="event-detail"><p class="ev-date">{{dateDisplay}}</p><p class="ev-time">{{timeStart}} — {{timeEnd}}</p><h3>{{title}}</h3><p class="ev-place">{{desc}}</p></div></div>',
  loveContainer: '.timeline',
  loveTmpl: '<div class="timeline-item reveal"><div class="tl-node"></div><div class="tl-card"><span class="tl-year">{{year}}</span><h3>{{title}}</h3><p>{{desc}}</p></div></div>',
  galleryContainer: '.gallery-grid',
  galleryTmpl: '<div class="g-item reveal" data-index="{{index}}"><img src="{{src}}" alt=""><div class="g-overlay"><i class="fa-solid fa-expand"></i></div></div>',
  banksContainer: '.gift-cards',
  banksTmpl: '<div class="gift-card reveal"><div class="gift-card-glow"></div><div class="gift-head"><span class="gift-bank">{{bankName}}</span><span class="gift-chip"></span></div><div class="gift-rek">{{number}}</div><div class="gift-name">a.n. {{owner}}</div><button class="copy-btn" onclick="copyRekening(\'{{number}}\', this)"><i class="far fa-copy"></i> Salin Nomor</button></div>'
},
"sapphire": {
  rundownContainer: '.events-grid',
  rundownTmpl: '<div class="event-card reveal"><div class="event-glow"></div><div class="event-icon-wrap"><i class="{{icon}}"></i></div><div class="event-detail"><p class="ev-date">{{dateDisplay}}</p><p class="ev-time">{{timeStart}} — {{timeEnd}}</p><h3>{{title}}</h3><p class="ev-place">{{desc}}</p></div></div>',
  loveContainer: '.timeline',
  loveTmpl: '<div class="timeline-item reveal"><div class="tl-node"></div><div class="tl-card"><span class="tl-year">{{year}}</span><h3>{{title}}</h3><p>{{desc}}</p></div></div>',
  galleryContainer: '.gallery-grid',
  galleryTmpl: '<div class="g-item reveal" data-index="{{index}}"><img src="{{src}}" alt=""><div class="g-overlay"><i class="fa-solid fa-expand"></i></div></div>',
  banksContainer: '.gift-cards',
  banksTmpl: '<div class="gift-card reveal"><div class="gift-card-glow"></div><div class="gift-head"><span class="gift-bank">{{bankName}}</span><span class="gift-chip"></span></div><div class="gift-rek">{{number}}</div><div class="gift-name">a.n. {{owner}}</div><button class="copy-btn" onclick="copyRekening(\'{{number}}\', this)"><i class="far fa-copy"></i> Salin Nomor</button></div>'
},
"blush": {
  rundownContainer: '.events-grid',
  rundownTmpl: '<div class="event-card reveal"><div class="event-glow"></div><div class="event-icon-wrap"><i class="{{icon}}"></i></div><div class="event-detail"><p class="ev-date">{{dateDisplay}}</p><p class="ev-time">{{timeStart}} — {{timeEnd}}</p><h3>{{title}}</h3><p class="ev-place">{{desc}}</p></div></div>',
  loveContainer: '.timeline',
  loveTmpl: '<div class="timeline-item reveal"><div class="tl-node"></div><div class="tl-card"><span class="tl-year">{{year}}</span><h3>{{title}}</h3><p>{{desc}}</p></div></div>',
  galleryContainer: '.gallery-grid',
  galleryTmpl: '<div class="g-item reveal" data-index="{{index}}"><img src="{{src}}" alt=""><div class="g-overlay"><i class="fa-solid fa-expand"></i></div></div>',
  banksContainer: '.gift-cards',
  banksTmpl: '<div class="gift-card reveal"><div class="gift-card-glow"></div><div class="gift-head"><span class="gift-bank">{{bankName}}</span><span class="gift-chip"></span></div><div class="gift-rek">{{number}}</div><div class="gift-name">a.n. {{owner}}</div><button class="copy-btn" onclick="copyRekening(\'{{number}}\', this)"><i class="far fa-copy"></i> Salin Nomor</button></div>'
}
};
  var TEMPLATE = (D.template || 'eternal-luxury').replace('undangan-', '');
  var C = CONFIG[TEMPLATE] || CONFIG['eternal-luxury'];

  /* ═══ UTIL ═══ */
  function getVal(path) {
    var parts = path.split('.');
    var val = D;
    for (var i = 0; i < parts.length; i++) {
      if (val == null) return null;
      val = val[parts[i]];
    }
    return val;
  }
  function getValIndexed(path, idx) {
    var basePath = path.replace(/\[\d+\]$/, '');
    var base = getVal(basePath);
    if (Array.isArray(base)) return base[idx];
    return idx === 0 ? base : null;
  }


function bindText() {
    var groups = {};
    $$('[data-bind]').forEach(function (el) {
      var path = el.dataset.bind;
      if (path === 'coupleSignature') {
        el.textContent = (D.groom && D.groom.name || '') + ' & ' + (D.bride && D.bride.name || '');
        return;
      }
      var match = path.match(/\[(\d+)\]$/);
      if (match) {
        var idx = parseInt(match[1], 10);
        var val = getValIndexed(path, idx);
        if (val != null) el.textContent = val;
        return;
      }
      if (!groups[path]) groups[path] = 0;
      var ci = groups[path]++;
          var v = getValIndexed(path + '[' + ci + ']', ci);
    if (v == null) v = getVal(path);
    if (Array.isArray(v)) v = v[ci];
    if (v != null) el.textContent = v;
  });

  // Handle eyebrow, tagline, role, parentLabel
  $$('[data-bind="wedding.coverEyebrow"]').forEach(function (el) {
    if (D.wedding && D.wedding.coverEyebrow) el.textContent = D.wedding.coverEyebrow;
  });
  $$('[data-bind="wedding.tagline"]').forEach(function (el) {
    if (D.wedding && D.wedding.tagline) el.textContent = D.wedding.tagline;
  });
  $$('[data-bind="groom.role"]').forEach(function (el) {
    if (D.groom && D.groom.role) el.textContent = D.groom.role;
  });
  $$('[data-bind="bride.role"]').forEach(function (el) {
    if (D.bride && D.bride.role) el.textContent = D.bride.role;
  });
  $$('[data-bind="groom.parentLabel"]').forEach(function (el) {
    if (D.groom && D.groom.parentLabel) el.textContent = D.groom.parentLabel;
  });
  $$('[data-bind="bride.parentLabel"]').forEach(function (el) {
    if (D.bride && D.bride.parentLabel) el.textContent = D.bride.parentLabel;
  });
    $$('[data-bind="groomInitial"]').forEach(function (el) {
      if (D.groom && D.groom.name) el.textContent = D.groom.name.charAt(0).toUpperCase();
    });
    $$('[data-bind="brideInitial"]').forEach(function (el) {
      if (D.bride && D.bride.name) el.textContent = D.bride.name.charAt(0).toUpperCase();
    });
    $$('[data-bind="preloaderName"]').forEach(function (el) {
      if (D.preloaderName) el.textContent = D.preloaderName;
    });
    $$('[data-bind="svgInitials"]').forEach(function (el) {
      var g = (D.groom && D.groom.name) ? D.groom.name.charAt(0).toUpperCase() : '';
      var b = (D.bride && D.bride.name) ? D.bride.name.charAt(0).toUpperCase() : '';
      if (g && b) el.textContent = g + ' & ' + b;
    });

  }
  /* ═══ 2. AUTO-REPLACE ═══ */
  function autoReplace() {
    var oldNames = { groom: null, bride: null, groomFull: null, brideFull: null };
    $$('[data-bind="groom.name"]').forEach(function (el) { if (!oldNames.groom) oldNames.groom = el.textContent.trim(); });
    $$('[data-bind="bride.name"]').forEach(function (el) { if (!oldNames.bride) oldNames.bride = el.textContent.trim(); });
    $$('[data-bind="groom.fullName"]').forEach(function (el) { if (!oldNames.groomFull) oldNames.groomFull = el.textContent.trim(); });
    $$('[data-bind="bride.fullName"]').forEach(function (el) { if (!oldNames.brideFull) oldNames.brideFull = el.textContent.trim(); });

    var ng = D.groom && D.groom.name || '';
    var nb = D.bride && D.bride.name || '';
    var ngf = D.groom && D.groom.fullName || ng;
    var nbf = D.bride && D.bride.fullName || nb;

    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    var node;
    while (node = walker.nextNode()) {
      var t = node.nodeValue;
      if (!t || !t.trim()) continue;
      if (oldNames.groomFull && oldNames.groomFull !== ngf) t = t.split(oldNames.groomFull).join(ngf);
      if (oldNames.brideFull && oldNames.brideFull !== nbf) t = t.split(oldNames.brideFull).join(nbf);
      if (oldNames.groom && oldNames.groom !== ng) t = t.split(oldNames.groom).join(ng);
      if (oldNames.bride && oldNames.bride !== nb) t = t.split(oldNames.bride).join(nb);
      node.nodeValue = t;
    }
  }

  /* ═══ 3. RENDER RUNDOWN ═══ */
 function renderRundown() {
  var container = $(C.rundownContainer);
  if (!container || !D.rundown || !D.rundown.length) return;
  if (!C.rundownTmpl) return;
  
  container.innerHTML = D.rundown.map(function (r, i) {
    var h = C.rundownTmpl;
    h = h.replace(/{{icon}}/g, r.icon || 'fas fa-circle');
    h = h.replace(/{{title}}/g, r.title || '');
    h = h.replace(/{{desc}}/g, r.desc || '');
    h = h.replace(/{{timeStart}}/g, r.timeStart || '');
    h = h.replace(/{{timeEnd}}/g, r.timeEnd || '');
    h = h.replace(/{{badge}}/g, r.badge || '');
    h = h.replace(/{{number}}/g, String(i + 1).padStart(2, '0'));
    return h;
  }).join('');
}

  /* ═══ 4. RENDER LOVE ═══ */
  function renderLove() {
  var container = $(C.loveContainer);
  if (!container || !D.loveStory || !D.loveStory.length) return;
  if (!C.loveTmpl) return;
  
  container.innerHTML = D.loveStory.map(function (s, i) {
    var h = C.loveTmpl;
    h = h.replace(/{{year}}/g, s.year || '');
    h = h.replace(/{{title}}/g, s.title || '');
    h = h.replace(/{{desc}}/g, s.desc || '');
    h = h.replace(/{{photo}}/g, s.photo || '');
    return h;
  }).join('');
}
  /* ═══ 5. RENDER GALLERY ═══ */
  function renderGallery() {
  var container = $(C.galleryContainer);
  if (!container || !D.gallery || !D.gallery.length) return;
  if (!C.galleryTmpl) return;
  
  container.innerHTML = D.gallery.map(function (g, i) {
    var h = C.galleryTmpl;
    h = h.replace(/{{src}}/g, g.src || '');
    h = h.replace(/{{caption}}/g, g.caption || String(i + 1).padStart(2, '0'));
    h = h.replace(/{{index}}/g, i);
    return h;
  }).join('');
}

  /* ═══ 6. RENDER ADAB ═══ */
  function renderAdab() {
    var al = $('[data-list="adab"]');
    if (!al || !D.adab || !D.adab.length) return;
    al.innerHTML = D.adab.map(function (a) {
      return '<div class="adab-item reveal-item"><i class="' + a.icon + '"></i><p>' + a.text + '</p></div>';
    }).join('');
  }

  /* ═══ 7. RENDER DRESSCODE ═══ */
  function renderDresscode() {
    var dl = $('[data-list="dresscode"]');
    if (!dl || !D.dresscode || !D.dresscode.length) return;
    dl.innerHTML = D.dresscode.map(function (d) {
      return '<div class="dress-item"><div class="dress-swatch" style="background:' + d.color + ';"></div><span class="dress-name">' + d.name + '</span><small>' + d.color + '</small></div>';
    }).join('');
  }

  /* ═══ 8. RENDER BANKS ═══ */
  function renderBanks() {
  var container = C.banksContainer ? $(C.banksContainer) : $('[data-list="banks"]');
  if (!container || !D.gift || !D.gift.banks || !D.gift.banks.length) return;
  if (!C.banksTmpl) return;
  
  container.innerHTML = D.gift.banks.map(function (b) {
    var h = C.banksTmpl;
    h = h.replace(/{{bankName}}/g, b.bankName || '');
    h = h.replace(/{{number}}/g, b.number || '');
    h = h.replace(/{{owner}}/g, b.owner || '');
    return h;
  }).join('');
}
  /* ═══ INIT ═══ */
  function init() {
    try {
      bindText();
      bindAttrs();
      renderRundown();
      renderLove();
      renderGallery();
      renderAdab();
      renderDresscode();
      renderBanks();
      autoReplace();
      console.log('%cZANA Engine v5 aktif — template: ' + TEMPLATE, 'background:#d4af37;color:#000;padding:4px 10px;border-radius:4px;font-family:monospace;');
    } catch (e) {
      console.error('Engine error:', e);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  setTimeout(function () { try { autoReplace(); } catch(e){} }, 1500);
})();

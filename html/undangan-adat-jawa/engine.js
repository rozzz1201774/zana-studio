/* =====================================================
   ZANA ENGINE v6 — Universal Renderer
   Support: Premium, Elegan, Platinum (Adat Jawa)
   ===================================================== */
(function () {
  'use strict';
  var D = window.WEDDING_DATA;
  if (!D) { console.warn('WEDDING_DATA gak ada'); return; }
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return document.querySelectorAll(s); };

  /* ═══ TEMPLATE CONFIG ═══ */
  var CONFIG = {
    'platinum-adat-jawa': {
      rundownContainer: '#rundown-list',
      rundownTmpl: '<div class="rundown-item reveal-item">' +
        '<div class="rundown-time"><span class="time-start">{{timeStart}}</span><span class="time-end">{{timeEnd}}</span></div>' +
        '<div class="rundown-dot {{badgeClass}}"><i class="{{icon}}"></i></div>' +
        '<div class="rundown-content {{featuredClass}}">' +
          '{{badge}}' +
          '<h3>{{title}}</h3>' +
          '<p>{{desc}}</p>' +
        '</div>' +
      '</div>',
      loveContainer: '#love-spiral',
      loveTmpl: '<article class="love-item reveal-item">' +
        '<div class="love-photo"><img src="{{photo}}" alt="{{title}}"><div class="love-frame"></div><span class="love-num">{{index}}</span></div>' +
        '<div class="love-text"><span class="love-year">{{year}}</span><h3>{{title}}</h3><p>{{desc}}</p></div>' +
      '</article>',
      galleryContainer: null, // script.js Adat yang handle render
      galleryTmpl: '<figure class="cover-item" data-index="{{index}}"><img src="{{src}}" alt=""><figcaption>{{caption}}</figcaption></figure>',
      banksContainer: '#gift-banks',
      banksTmpl: '<div class="gift-card reveal-item">' +
        '<div class="gift-card-bg"></div>' +
        '<div class="gift-card-shine"></div>' +
        '<div class="gift-card-content">' +
          '<div class="gift-card-header"><span>{{bankName}}</span><i class="fas fa-gem"></i></div>' +
          '<div class="gift-card-chip"><div class="chip-line"></div><div class="chip-line"></div><div class="chip-line"></div></div>' +
          '<p class="gift-card-number">{{number}}</p>' +
          '<p class="gift-card-owner">a.n. {{owner}}</p>' +
          '<button class="gift-card-btn" onclick="copyRekening(\'{{number}}\', this)"><i class="far fa-copy"></i> Salin No. Rekening</button>' +
        '</div>' +
      '</div>'
    },
    'eternal-luxury': {
      rundownContainer: '.rundown-list',
      loveContainer: '.love-3d-wrap',
      galleryContainer: '#film-track',
      banksContainer: null
    },
    'aurora-night': {
      rundownContainer: '.rundown-list',
      loveContainer: '.love-3d-wrap',
      galleryContainer: '#film-track',
      banksContainer: null
    },
    'royal-maroon': {
      rundownContainer: '.event-timeline',
      loveContainer: '.love-timeline',
      galleryContainer: '#gallery-grid',
      banksContainer: '.gift-cards'
    },
    'sakura-blossom': {
      rundownContainer: '#acara-track',
      loveContainer: '.story-vertical',
      galleryContainer: '#gallery-track',
      banksContainer: '.pergament-wrapper'
    }
  };

  var TEMPLATE = (D.template || 'platinum-adat-jawa').replace('undangan-', '');
  var C = CONFIG[TEMPLATE] || CONFIG['platinum-adat-jawa'];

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

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  /* ═══ 1. BIND TEXT ═══ */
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

    /* Special bindings */
    var specials = [
      ['wedding.coverEyebrow', D.wedding && D.wedding.coverEyebrow],
      ['wedding.tagline', D.wedding && D.wedding.tagline],
      ['wedding.dateDisplay', D.wedding && D.wedding.dateDisplay],
      ['wedding.dateShort', D.wedding && D.wedding.dateShort],
      ['wedding.hashtag', D.wedding && D.wedding.hashtag],
      ['groom.name', D.groom && D.groom.name],
      ['groom.fullName', D.groom && D.groom.fullName],
      ['groom.role', D.groom && D.groom.role],
      ['groom.parentLabel', D.groom && D.groom.parentLabel],
      ['groom.parents', D.groom && D.groom.parents],
      ['groom.instagram', D.groom && D.groom.instagram],
      ['groom.quote', D.groom && D.groom.quote],
      ['bride.name', D.bride && D.bride.name],
      ['bride.fullName', D.bride && D.bride.fullName],
      ['bride.role', D.bride && D.bride.role],
      ['bride.parentLabel', D.bride && D.bride.parentLabel],
      ['bride.parents', D.bride && D.bride.parents],
      ['bride.instagram', D.bride && D.bride.instagram],
      ['bride.quote', D.bride && D.bride.quote],
      ['venue.name', D.venue && D.venue.name],
      ['venue.address', D.venue && D.venue.address],
      ['venue.akad.name', D.venue && D.venue.akad && D.venue.akad.name],
      ['venue.akad.time', D.venue && D.venue.akad && D.venue.akad.time],
      ['venue.akad.date', D.venue && D.venue.akad && D.venue.akad.date],
      ['venue.resepsi.name', D.venue && D.venue.resepsi && D.venue.resepsi.name],
      ['venue.resepsi.time', D.venue && D.venue.resepsi && D.venue.resepsi.time],
      ['venue.resepsi.date', D.venue && D.venue.resepsi && D.venue.resepsi.date],
      ['vows.groom', D.vows && D.vows.groom],
      ['vows.bride', D.vows && D.vows.bride],
      ['doa.arabic', D.doa && D.doa.arabic],
      ['doa.latin', D.doa && D.doa.latin],
      ['doa.arti', D.doa && D.doa.arti],
      ['wedding.quote.arabic', D.wedding && D.wedding.quote && D.wedding.quote.arabic],
      ['wedding.quote.indo', D.wedding && D.wedding.quote && D.wedding.quote.indo],
      ['wedding.quote.ref', D.wedding && D.wedding.quote && D.wedding.quote.ref],
      ['preloaderName', D.preloaderName]
    ];
    specials.forEach(function (pair) {
      if (pair[1] == null) return;
      $$('[data-bind="' + pair[0] + '"]').forEach(function (el) {
        el.textContent = pair[1];
      });
    });

    /* Initial */
    $$('[data-bind="groomInitial"]').forEach(function (el) {
      if (D.groom && D.groom.name) el.textContent = D.groom.name.charAt(0).toUpperCase();
    });
    $$('[data-bind="brideInitial"]').forEach(function (el) {
      if (D.bride && D.bride.name) el.textContent = D.bride.name.charAt(0).toUpperCase();
    });
    $$('[data-bind="svgInitials"]').forEach(function (el) {
      var g = (D.groom && D.groom.name) ? D.groom.name.charAt(0).toUpperCase() : '';
      var b = (D.bride && D.bride.name) ? D.bride.name.charAt(0).toUpperCase() : '';
      if (g && b) el.textContent = g + ' & ' + b;
    });

    /* Hashtag span */
    if (D.wedding && D.wedding.hashtag) {
      $$('[data-bind="wedding.hashtag"]').forEach(function (el) {
        el.textContent = D.wedding.hashtag;
      });
    }
  }

  /* ═══ 2. BIND ATTRS ═══ */
  function bindAttrs() {
    $$('[data-bind-href]').forEach(function (el) {
      var v = getVal(el.dataset.bindHref);
      if (v) el.setAttribute('href', v);
    });
    $$('[data-bind-src]').forEach(function (el) {
      var v = getVal(el.dataset.bindSrc);
      if (v) el.setAttribute('src', v);
    });
    $$('[data-bind-target]').forEach(function (el) {
      var v = getVal(el.dataset.bindTarget);
      if (v) el.setAttribute('target', v);
    });
  }

  /* ═══ 3. AUTO-REPLACE (nama lama → nama baru) ═══ */
  function autoReplace() {
    var oldNames = { groom: null, bride: null, groomFull: null, brideFull: null };
    $$('[data-bind="groom.name"]').forEach(function (el) { if (!oldNames.groom) oldNames.groom = el.textContent.trim(); });
    $$('[data-bind="bride.name"]').forEach(function (el) { if (!oldNames.bride) oldNames.bride = el.textContent.trim(); });
    $$('[data-bind="groom.fullName"]').forEach(function (el) { if (!oldNames.groomFull) oldNames.groomFull = el.textContent.trim(); });
    $$('[data-bind="bride.fullName"]').forEach(function (el) { if (!oldNames.brideFull) oldNames.brideFull = el.textContent.trim(); });

    var ng = (D.groom && D.groom.name) || '';
    var nb = (D.bride && D.bride.name) || '';
    var ngf = (D.groom && D.groom.fullName) || ng;
    var nbf = (D.bride && D.bride.fullName) || nb;

    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    var node;
    while ((node = walker.nextNode())) {
      var t = node.nodeValue;
      if (!t || !t.trim()) continue;
      if (oldNames.groomFull && oldNames.groomFull !== ngf) t = t.split(oldNames.groomFull).join(ngf);
      if (oldNames.brideFull && oldNames.brideFull !== nbf) t = t.split(oldNames.brideFull).join(nbf);
      if (oldNames.groom && oldNames.groom !== ng) t = t.split(oldNames.groom).join(ng);
      if (oldNames.bride && oldNames.bride !== nb) t = t.split(oldNames.bride).join(nb);
      node.nodeValue = t;
    }
  }

  /* ═══ 4. RENDER RUNDOWN ═══ */
  function renderRundown() {
    var container = $(C.rundownContainer);
    if (!container || !D.rundown || !D.rundown.length) return;
    if (!C.rundownTmpl) return;
    container.innerHTML = D.rundown.map(function (r, i) {
      var h = C.rundownTmpl;
      h = h.replace(/{{icon}}/g, r.icon || 'fas fa-circle');
      h = h.replace(/{{title}}/g, escapeHtml(r.title));
      h = h.replace(/{{desc}}/g, escapeHtml(r.desc));
      h = h.replace(/{{timeStart}}/g, r.timeStart || '');
      h = h.replace(/{{timeEnd}}/g, r.timeEnd || '');
      h = h.replace(/{{badge}}/g, r.badge ? '<span class="rundown-badge">' + escapeHtml(r.badge) + '</span>' : '');
      h = h.replace(/{{badgeClass}}/g, r.featured ? 'gold' : '');
      h = h.replace(/{{featuredClass}}/g, r.featured ? 'featured' : '');
      return h;
    }).join('');
  }

  /* ═══ 5. RENDER LOVE STORY ═══ */
  function renderLove() {
    var container = $(C.loveContainer);
    if (!container || !D.loveStory || !D.loveStory.length) return;
    if (!C.loveTmpl) return;
    container.innerHTML = D.loveStory.map(function (s, i) {
      var h = C.loveTmpl;
      h = h.replace(/{{year}}/g, s.year || '');
      h = h.replace(/{{title}}/g, escapeHtml(s.title));
      h = h.replace(/{{desc}}/g, escapeHtml(s.desc));
      h = h.replace(/{{photo}}/g, s.photo || '');
      h = h.replace(/{{index}}/g, String(i + 1).padStart(2, '0'));
      return h;
    }).join('');
  }

  /* ═══ 6. RENDER GALLERY ═══ */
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

  /* ═══ 7. RENDER ADAB ═══ */
  function renderAdab() {
    var al = $('[data-list="adab"]');
    if (!al || !D.adab || !D.adab.length) return;
    al.innerHTML = D.adab.map(function (a) {
      return '<div class="adab-item reveal-item"><i class="' + a.icon + '"></i><p>' + escapeHtml(a.text) + '</p></div>';
    }).join('');
  }

  /* ═══ 8. RENDER DRESSCODE ═══ */
  function renderDresscode() {
    var dl = $('[data-list="dresscode"]');
    if (!dl || !D.dresscode || !D.dresscode.length) return;
    dl.innerHTML = D.dresscode.map(function (d) {
      return '<div class="dress-item"><div class="dress-swatch" style="background:' + d.color + ';"></div><span class="dress-name">' + escapeHtml(d.name) + '</span></div>';
    }).join('');
  }

  /* ═══ 9. RENDER BANKS ═══ */
  function renderBanks() {
    var container = C.banksContainer ? $(C.banksContainer) : $('[data-list="banks"]');
    if (!container || !D.gift || !D.gift.banks || !D.gift.banks.length) return;
    if (!C.banksTmpl) return;
    container.innerHTML = D.gift.banks.map(function (b) {
      var h = C.banksTmpl;
      h = h.replace(/{{bankName}}/g, escapeHtml(b.bankName));
      h = h.replace(/{{number}}/g, escapeHtml(b.number));
      h = h.replace(/{{owner}}/g, escapeHtml(b.owner));
      return h;
    }).join('');
  }

  /* ═══ 10. RENDER VENUE ═══ */
  function renderVenue() {
    $$('[data-bind-href="venue.mapsUrl"]').forEach(function (el) {
      if (D.venue && D.venue.mapsUrl) el.setAttribute('href', D.venue.mapsUrl);
    });
    $$('[data-bind-href="venue.akad.maps"]').forEach(function (el) {
      if (D.venue && D.venue.akad && D.venue.akad.maps) el.setAttribute('href', D.venue.akad.maps);
    });
    $$('[data-bind-href="venue.resepsi.maps"]').forEach(function (el) {
      if (D.venue && D.venue.resepsi && D.venue.resepsi.maps) el.setAttribute('href', D.venue.resepsi.maps);
    });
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
      renderVenue();
      autoReplace();
      console.log('%c👑 ZANA Engine v6 aktif — template: ' + TEMPLATE, 'background:linear-gradient(135deg,#8b6f2a,#c9a961,#f4e4c1);color:#050205;padding:4px 12px;border-radius:4px;font-family:monospace;font-weight:bold;');
    } catch (e) {
      console.error('Engine error:', e);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  setTimeout(function () { try { autoReplace(); } catch (e) {} }, 1500);
})();

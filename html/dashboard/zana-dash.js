/* ═══════════════════════════════════════════════════════════
   ZANA DASHBOARD v1.0 — FINAL
   Handle: 5 Premium + 4 Elegan + 1 Adat + Unlimited Klien
   Feature: Edit text, upload foto/musik, create/delete klien
   ═══════════════════════════════════════════════════════════ */

var API = '/api';
var TOKEN = localStorage.getItem('zana_token') || '';
var CURRENT_SLUG = '';
var CURRENT_DATA = null;

/* ═══ HELPERS ═══ */
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function(m) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
  });
}

/* Toast — BESAR di tengah layar */
function toast(msg, isError) {
  var t = document.getElementById('toast');
  if (!t) { alert(msg); return; }
  t.textContent = msg;
  t.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);' +
    'background:' + (isError ? '#7f1d1d' : '#065f46') + ';color:#fff;' +
    'padding:22px 34px;border-radius:16px;font-size:1.05rem;font-weight:700;' +
    'z-index:999999;box-shadow:0 25px 80px rgba(0,0,0,0.95);' +
    'border:2px solid rgba(212,175,55,0.9);max-width:90vw;text-align:center;' +
    'display:block;opacity:1;line-height:1.5;letter-spacing:0.3px;';
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(function() {
    t.style.opacity = '0';
    setTimeout(function() { t.style.display = 'none'; }, 300);
  }, 3000);
}

/* ═══ PREVIEW URL — BENER PER TIER ═══ */
function getPreviewUrl(x) {
  var slug = (x && x.slug) || '';
  if (!slug) return '/';
  
  /* Kalau slug udah ada prefix */
  if (slug.indexOf('klien/') === 0 || slug.indexOf('undangan/') === 0) {
    return '/' + slug + '/';
  }
  if (slug.indexOf('undangan-') === 0) {
    return '/' + slug + '/';
  }
  
  /* Deteksi dari type — PRIORITAS klien dulu */
  var t = ((x && x.type) || '').toLowerCase();
  if (t === 'klien') return '/klien/' + slug + '/';
  /* Elegan DEMO (bukan klien) → /undangan/xxx/ */
  if (t === 'elegan') return '/undangan/' + slug + '/';
  
  /* Deteksi dari path */
  var p = (x && x.path) || '';
  p = p.replace(/^\/var\/www\/html\/?/, '');
  if (p) return '/' + p + '/';
  
  /* Fallback: asumsi klien baru */
  return '/klien/' + slug + '/';
}

/* ═══ LOGIN ═══ */
function doLogin(btn) {
  var u = document.getElementById('userInput').value.trim();
  var p = document.getElementById('passInput').value;
  if (!u || !p) { toast('Isi username & password', 1); return; }
  btn.disabled = true;
  btn.textContent = 'Loading...';
  
  fetch(API + '/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: u, password: p })
  })
  .then(function(r) { return r.json(); })
  .then(function(d) {
    if (d.token) {
      TOKEN = d.token;
      localStorage.setItem('zana_token', TOKEN);
      showApp();
    } else {
      toast(d.error || 'Login gagal', 1);
      btn.disabled = false;
      btn.textContent = 'Masuk';
    }
  })
  .catch(function(e) {
    toast('Error: ' + e.message, 1);
    btn.disabled = false;
    btn.textContent = 'Masuk';
  });
}

function showApp() {
  var login = document.getElementById('loginScreen');
  var app = document.getElementById('app');
  if (login) login.style.display = 'none';
  if (app) app.classList.add('on');
  loadList();
}

function logout() {
  TOKEN = '';
  localStorage.removeItem('zana_token');
  location.reload();
}

/* ═══ LOAD LIST KLIEN (Grouping 4 Tier) ═══ */
function loadList() {
  fetch(API + '/invitations', {
    headers: { 'Authorization': 'Bearer ' + TOKEN }
  })
  .then(function(r) { return r.json(); })
  .then(function(d) {
    if (!d.ok) { toast('Gagal: ' + (d.error || '-'), 1); return; }

    var list = d.data || d.invitations || [];
    var premium = [], elegan = [], klien = [], platinum = [];

    list.forEach(function(x) {
      var t = (x.type || '').toLowerCase();
      var slug = x.slug || '';
      var tpl = (x.template || '').toLowerCase();

      // Deteksi Platinum (prioritas tertinggi)
      if (t === 'platinum' || tpl === 'platinum-adat-jawa' || tpl.indexOf('platinum') !== -1) {
        platinum.push(x);
      }
      // Klien
      else if (t === 'klien' || slug.indexOf('klien/') === 0) {
        klien.push(x);
      }
      // Elegan
      else if (t === 'elegan' || slug.indexOf('undangan/') === 0) {
        elegan.push(x);
      }
      // Premium (default)
      else {
        premium.push(x);
      }
    });

    /* Update Stats */
    setText('statPremium', premium.length);
    setText('statElegan', elegan.length);
    setText('statPlatinum', platinum.length);
    setText('statKlien', klien.length);
    setText('statTotal', list.length);
    setText('countPremium', premium.length + ' template');
    setText('countElegan', elegan.length + ' template');
    setText('countPlatinum', platinum.length + ' template');
    setText('countKlien', klien.length + ' klien');

    /* Render Grid */
    renderGrid('gridPremium', premium);
    renderGrid('gridElegan', elegan);
    renderGrid('gridPlatinum', platinum);
    renderGrid('gridKlien', klien);
  })
  .catch(function(e) { toast('Error: ' + e.message, 1); });
}

function setText(id, val) {
  var el = document.getElementById(id);
  if (el) el.textContent = val;
}

/* ═══ RENDER CARD KLIEN ═══ */
function renderGrid(id, items) {
  var el = document.getElementById(id);
  if (!el) return;

  if (!items.length) {
    el.innerHTML = '<div style="padding:20px;text-align:center;color:var(--mute);font-size:.8rem;border:1px dashed var(--border);border-radius:12px;">Belum ada</div>';
    return;
  }

  el.innerHTML = items.map(function(x) {
    var init = (x.couple || x.slug || 'Z').charAt(0).toUpperCase();
    var url = getPreviewUrl(x);
    var t = (x.type || '').toLowerCase();
    var del = t === 'klien' || (x.slug || '').indexOf('klien/') === 0;

    return '<div class="client-card-v2" onclick="openForm(\'' + esc(x.slug) + '\')">' +
      '<div class="cc-banner"></div>' +
      '<div class="cc-icon">' + esc(init) + '</div>' +
      '<div class="cc-body">' +
        '<div class="cc-couple">' + esc(x.couple || x.slug) + '</div>' +
        '<div class="cc-meta">' +
          '<div class="cc-meta-item">📅 ' + esc(x.date || '-') + '</div>' +
          '<div class="cc-meta-item">🎨 ' + esc(x.template || '-') + '</div>' +
        '</div>' +
        '<div class="cc-actions">' +
          '<button class="cc-btn primary" onclick="event.stopPropagation();openForm(\'' + esc(x.slug) + '\')">✏️ Edit</button>' +
          '<a class="cc-btn" href="' + esc(url) + '?v=' + Date.now() + '" target="_blank" onclick="event.stopPropagation();">👁️ Preview</a>' +
          (del ? '<button class="cc-btn danger" onclick="event.stopPropagation();deleteClient(\'' + esc(x.slug) + '\')">🗑️</button>' : '') +
        '</div>' +
      '</div>' +
    '</div>';
  }).join('');
}

function reloadList() { loadList(); }

/* ═══ OPEN FORM ═══ */
function openForm(slug) {
  CURRENT_SLUG = slug;
  var lv = document.getElementById('listView');
  var fv = document.getElementById('formView');
  if (lv) lv.classList.add('hidden');
  if (fv) fv.classList.add('on');
  var sb = document.getElementById('saveBar');
  if (sb) sb.style.display = 'flex';
  setText('formSlug', slug);
  var fb = document.getElementById('formBody');
  if (fb) fb.innerHTML = '<div style="padding:20px;text-align:center;color:var(--mute);">Memuat...</div>';

  fetch(API + '/invitations/detail?slug=' + encodeURIComponent(slug), {
    headers: { 'Authorization': 'Bearer ' + TOKEN }
  })
  .then(function(r) { return r.json(); })
  .then(function(res) {
    if (!res.ok) {
      if (fb) fb.innerHTML = '<div style="padding:20px;color:var(--red);">Gagal: ' + esc(res.error) + '</div>';
      return;
    }
    CURRENT_DATA = res.data;
    setText('formCouple', ((res.data.groom && res.data.groom.name) || '-') + ' & ' + ((res.data.bride && res.data.bride.name) || '-'));
    renderForm();
  })
  .catch(function(e) {
    if (fb) fb.innerHTML = '<div style="padding:20px;color:var(--red);">Error: ' + esc(e.message) + '</div>';
  });
}

function backToList() {
  var lv = document.getElementById('listView');
  var fv = document.getElementById('formView');
  if (fv) fv.classList.remove('on');
  if (lv) lv.classList.remove('hidden');
  var sb = document.getElementById('saveBar');
  if (sb) sb.style.display = 'none';
  loadList();
}

/* ═══ SECTION HELPER ═══ */
function sec(icon, title, open, content) {
  return '<div class="sec ' + (open ? 'on' : '') + '">' +
    '<div class="sh" onclick="this.parentElement.classList.toggle(\'on\')">' +
      '<div class="shl"><span class="sicon">' + icon + '</span><h3>' + title + '</h3></div>' +
      '<span class="chev">▼</span>' +
    '</div>' +
    '<div class="sb">' + content + '</div>' +
  '</div>';
}

function fld(label, id, v, hint) {
  return '<div class="f"><label>' + label + '</label>' +
    '<input type="text" id="' + id + '" value="' + esc(v) + '">' +
    (hint ? '<div class="fh">' + hint + '</div>' : '') + '</div>';
}

function area(label, id, v) {
  return '<div class="f"><label>' + label + '</label>' +
    '<textarea id="' + id + '" rows="3">' + esc(v) + '</textarea></div>';
}

/* Upload button helper */
function uploadBtn(label, targetFile) {
  return '<div class="f">' +
    '<button type="button" data-target="' + targetFile + '" ' +
    'onclick="uploadPhoto(event, \'' + targetFile + '\')" ' +
    'style="width:100%;padding:14px;background:linear-gradient(135deg,var(--gold-l),var(--gold-d));color:#000;font-weight:700;border-radius:10px;font-size:.85rem;cursor:pointer;border:none;margin-top:6px;">📤 ' + label + '</button>' +
  '</div>';
}

/* ═══ RENDER FORM — SEMUA SECTION ═══ */
function renderForm() {
  var d = CURRENT_DATA;
  if (!d) return;
  var h = '';

  /* 1. INFO DASAR */
  h += sec('📋', 'Info Dasar', true,
    fld('Slug', 'f-slug', d.slug || '') +
    fld('Template', 'f-template', d.template || '') +
    fld('Preloader Name', 'f-preloaderName', d.preloaderName || '') +
    fld('Tagline', 'f-tagline', (d.wedding && d.wedding.tagline) || '') +
    fld('Cover Eyebrow', 'f-coverEyebrow', (d.wedding && d.wedding.coverEyebrow) || '') +
    uploadBtn('Upload Foto Cover (foto-pasangan.jpg)', 'foto-pasangan.jpg') +
    uploadBtn('Upload Hero BG (bg-hero.jpg)', 'bg-hero.jpg')
  );

  /* 2. MEMPELAI PRIA */
  h += sec('👤', 'Mempelai Pria', false,
    fld('Nama Panggilan', 'f-groomName', (d.groom && d.groom.name) || '') +
    fld('Nama Lengkap', 'f-groomFullName', (d.groom && d.groom.fullName) || '') +
    fld('Role', 'f-groomRole', (d.groom && d.groom.role) || '') +
    fld('Putra dari', 'f-groomParentLabel', (d.groom && d.groom.parentLabel) || '') +
    fld('Nama Orang Tua', 'f-groomParents', (d.groom && d.groom.parents) || '') +
    fld('Instagram', 'f-groomInstagram', (d.groom && d.groom.instagram) || '') +
    area('Quote', 'f-groomQuote', (d.groom && d.groom.quote) || '') +
    uploadBtn('Upload Foto Pria (pria.jpg)', 'pria.jpg')
  );

  /* 3. MEMPELAI WANITA */
  h += sec('👰', 'Mempelai Wanita', false,
    fld('Nama Panggilan', 'f-brideName', (d.bride && d.bride.name) || '') +
    fld('Nama Lengkap', 'f-brideFullName', (d.bride && d.bride.fullName) || '') +
    fld('Role', 'f-brideRole', (d.bride && d.bride.role) || '') +
    fld('Putri dari', 'f-brideParentLabel', (d.bride && d.bride.parentLabel) || '') +
    fld('Nama Orang Tua', 'f-brideParents', (d.bride && d.bride.parents) || '') +
    fld('Instagram', 'f-brideInstagram', (d.bride && d.bride.instagram) || '') +
    area('Quote', 'f-brideQuote', (d.bride && d.bride.quote) || '') +
    uploadBtn('Upload Foto Wanita (wanita.jpg)', 'wanita.jpg')
  );

  /* 4. ACARA */
  h += sec('💍', 'Acara', false,
    fld('Tanggal Tampil', 'f-dateDisplay', (d.wedding && d.wedding.dateDisplay) || '') +
    fld('Tanggal Singkat', 'f-dateShort', (d.wedding && d.wedding.dateShort) || '') +
    fld('Tanggal ISO', 'f-dateISO', (d.wedding && d.wedding.dateISO) || '', 'Format: 2027-06-20T09:00:00') +
    fld('Hashtag', 'f-hashtag', (d.wedding && d.wedding.hashtag) || '')
  );

  /* 5. LOKASI */
  h += sec('📍', 'Lokasi & Maps', false,
    fld('Nama Tempat', 'f-venueName', (d.venue && d.venue.name) || '') +
    area('Alamat', 'f-venueAddress', (d.venue && d.venue.address) || '') +
    fld('Google Maps URL', 'f-venueMaps', (d.venue && d.venue.mapsUrl) || '') +
    fld('Jam Akad', 'f-akadTime', (d.venue && d.venue.akad && d.venue.akad.time) || '') +
    fld('Jam Resepsi', 'f-resepsiTime', (d.venue && d.venue.resepsi && d.venue.resepsi.time) || '')
  );

  /* 6. RUNDOWN */
  h += sec('📅', 'Rundown Acara', false,
    '<div id="rundownList">' + renderRundownList(d.rundown || []) + '</div>'
  );

  /* 7. KISAH CINTA */
  h += sec('💕', 'Kisah Cinta', false,
    '<div id="loveList">' + renderLoveList(d.loveStory || []) + '</div>'
  );

  /* 8. GALERI FOTO */
  h += sec('📸', 'Galeri Foto', false,
    '<div id="galleryList">' + renderGalleryList(d.gallery || []) + '</div>'
  );

  /* 9. REKENING KADO */
  h += sec('💰', 'Rekening Kado', false,
    '<div id="bankList">' + renderBankList((d.gift && d.gift.banks) || []) + '</div>' +
    area('Alamat Kirim Kado', 'f-giftAddress', (d.gift && d.gift.address && d.gift.address.address) || '')
  );

  /* 10. DOA & ADAB */
  h += sec('🤲', 'Doa & Adab', false,
    area('Doa Arab', 'f-doaArabic', (d.doa && d.doa.arabic) || '') +
    area('Doa Latin', 'f-doaLatin', (d.doa && d.doa.latin) || '') +
    area('Doa Arti', 'f-doaArti', (d.doa && d.doa.arti) || '')
  );

  /* 11. VOWS */
  h += sec('💍', 'Janji Suci (Vows)', false,
    area('Vow Pria', 'f-vowGroom', (d.vows && d.vows.groom) || '') +
    area('Vow Wanita', 'f-vowBride', (d.vows && d.vows.bride) || '')
  );

  /* 12. DRESSCODE */
  h += sec('👔', 'Dresscode', false,
    '<div id="dressList">' + renderDressList(d.dresscode || []) + '</div>'
  );

  /* 13. MUSIK BACKGROUND */
  h += sec('🎵', 'Musik Background', false,
    '<div style="display:flex;flex-direction:column;gap:10px;width:100%;">' +
    '<input type="file" id="musicFileInput" accept=".mp3,.wav,.m4a" style="width:100%;padding:12px;background:var(--bg3);border:1px solid var(--border);border-radius:10px;color:var(--text);font-size:.85rem;box-sizing:border-box;">' +
    '<button type="button" onclick="uploadMusic(event)" style="width:100%;padding:14px;background:linear-gradient(135deg,var(--gold-l),var(--gold-d));color:#000;font-weight:700;border-radius:10px;font-size:.85rem;cursor:pointer;border:none;">📤 Upload MP3 (musik.mp3)</button>' +
    '<div style="font-size:.75rem;color:var(--mute);">Format .mp3, max 15MB</div>' +
    '</div>'
  );

  /* 14. HAPUS KLIEN */
  h += sec('🗑️', 'Hapus Klien', false,
    '<button onclick="deleteClient(CURRENT_SLUG)" style="width:100%;padding:14px;background:rgba(248,113,113,.15);color:var(--red);border:1px solid var(--red);border-radius:10px;font-weight:700;cursor:pointer;font-size:.85rem;">🗑️ Hapus Klien Ini</button>' +
    '<div style="font-size:.75rem;color:var(--mute);margin-top:8px;text-align:center;">Backup otomatis ke /tmp sebelum hapus.</div>'
  );

  var fb = document.getElementById('formBody');
  if (fb) fb.innerHTML = h;
}

/* ═══ RENDER RUNDOWN LIST ═══ */
function renderRundownList(arr) {
  if (!arr || !arr.length) {
    return '<p style="color:var(--mute);font-size:.8rem;padding:12px;">Belum ada rundown</p><button onclick="addRundown()" class="add-btn">+ Tambah Rundown</button>';
  }
  return arr.map(function(r, i) {
    return '<div class="item-block">' +
      '<input type="text" value="' + esc(r.timeStart || '') + '" onchange="updateRundown(' + i + ',\'timeStart\',this.value)" placeholder="08.00" style="margin-bottom:6px">' +
      '<input type="text" value="' + esc(r.title || '') + '" onchange="updateRundown(' + i + ',\'title\',this.value)" placeholder="Judul" style="margin-bottom:6px">' +
      '<textarea onchange="updateRundown(' + i + ',\'desc\',this.value)" placeholder="Deskripsi" rows="2">' + esc(r.desc || '') + '</textarea>' +
      '<button onclick="removeRundown(' + i + ')" class="item-del" style="margin-top:6px;width:100%;padding:10px">✕ Hapus</button>' +
    '</div>';
  }).join('') + '<button onclick="addRundown()" class="add-btn">+ Tambah Rundown</button>';
}

/* ═══ RENDER LOVE LIST ═══ */
function renderLoveList(arr) {
  if (!arr || !arr.length) {
    return '<p style="color:var(--mute);font-size:.8rem;padding:12px;">Belum ada kisah</p><button onclick="addLove()" class="add-btn">+ Tambah Kisah</button>';
  }
  return arr.map(function(l, i) {
    return '<div class="item-block">' +
      '<input type="text" value="' + esc(l.year || '') + '" onchange="updateLove(' + i + ',\'year\',this.value)" placeholder="Tahun (opsional)" style="margin-bottom:6px">' +
      '<input type="text" value="' + esc(l.title || '') + '" onchange="updateLove(' + i + ',\'title\',this.value)" placeholder="Judul" style="margin-bottom:6px">' +
      '<textarea onchange="updateLove(' + i + ',\'desc\',this.value)" placeholder="Cerita" rows="3">' + esc(l.desc || '') + '</textarea>' +
      '<div style="margin-top:8px;">' +
        '<div style="font-size:.7rem;color:var(--mute);margin-bottom:4px;">📷 Foto: <span style="color:var(--gold);">' + (l.photo || 'Belum ada') + '</span></div>' +
        '<div style="display:flex;gap:6px;">' +
          '<button onclick="uploadLovePhoto(' + i + ')" style="flex:1;padding:11px;background:linear-gradient(135deg,var(--gold-l),var(--gold-d));color:#000;border:none;border-radius:10px;font-size:.8rem;font-weight:700;cursor:pointer;">📤 Upload Foto</button>' +
          '<button onclick="removeLove(' + i + ')" style="flex:0 0 50px;padding:11px;background:rgba(248,113,113,.15);color:var(--red);border:1px solid rgba(248,113,113,.4);border-radius:10px;font-size:.85rem;font-weight:700;cursor:pointer;">✕</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }).join('') + '<button onclick="addLove()" class="add-btn">+ Tambah Kisah</button>';
}

/* ═══ RENDER GALLERY LIST ═══ */
function renderGalleryList(arr) {
  if (!arr || !arr.length) {
    return '<p style="color:var(--mute);font-size:.8rem;padding:12px;">Belum ada foto</p><button onclick="addGallery()" class="add-btn">+ Tambah Foto</button>';
  }
  return arr.map(function(g, i) {
    return '<div class="item-block">' +
      '<div style="font-size:.75rem;color:var(--gold);font-weight:700;margin-bottom:6px;">📸 Foto ' + (i+1) + '</div>' +
      '<input type="text" value="' + esc(g.src || '') + '" readonly style="margin-bottom:6px;color:var(--mute);font-size:.75rem">' +
      '<input type="text" value="' + esc(g.caption || '') + '" onchange="updateGallery(' + i + ',\'caption\',this.value)" placeholder="Caption..." style="margin-bottom:8px">' +
      '<div style="display:flex;gap:6px;">' +
        '<button onclick="uploadGalleryPhoto(' + i + ')" style="flex:1;padding:11px;background:linear-gradient(135deg,var(--gold-l),var(--gold-d));color:#000;border:none;border-radius:10px;font-size:.8rem;font-weight:700;cursor:pointer;">📤 Upload Foto</button>' +
        '<button onclick="removeGallery(' + i + ')" style="flex:0 0 50px;padding:11px;background:rgba(248,113,113,.15);color:var(--red);border:1px solid rgba(248,113,113,.4);border-radius:10px;font-size:.85rem;font-weight:700;cursor:pointer;">✕</button>' +
      '</div>' +
    '</div>';
  }).join('') + '<button onclick="addGallery()" class="add-btn">+ Tambah Foto</button>';
}

/* ═══ RENDER BANK LIST ═══ */
function renderBankList(arr) {
  if (!arr || !arr.length) {
    return '<p style="color:var(--mute);font-size:.8rem;padding:12px;">Belum ada rekening</p><button onclick="addBank()" class="add-btn">+ Tambah Rekening</button>';
  }
  return arr.map(function(b, i) {
    return '<div class="item-block">' +
      '<input type="text" value="' + esc(b.bankName || '') + '" onchange="updateBank(' + i + ',\'bankName\',this.value)" placeholder="Bank (BCA/Mandiri)" style="margin-bottom:6px">' +
      '<input type="text" value="' + esc(b.number || '') + '" onchange="updateBank(' + i + ',\'number\',this.value)" placeholder="Nomor Rekening" style="margin-bottom:6px">' +
      '<input type="text" value="' + esc(b.owner || '') + '" onchange="updateBank(' + i + ',\'owner\',this.value)" placeholder="Atas Nama" style="margin-bottom:6px">' +
      '<button onclick="removeBank(' + i + ')" class="item-del" style="width:100%;padding:10px">✕ Hapus</button>' +
    '</div>';
  }).join('') + '<button onclick="addBank()" class="add-btn">+ Tambah Rekening</button>';
}

/* ═══ RENDER DRESS LIST ═══ */
function renderDressList(arr) {
  if (!arr || !arr.length) {
    return '<p style="color:var(--mute);font-size:.8rem;padding:12px;">Belum ada dresscode</p><button onclick="addDress()" class="add-btn">+ Tambah Dresscode</button>';
  }
  return arr.map(function(d, i) {
    return '<div class="item-block">' +
      '<input type="text" value="' + esc(d.name || '') + '" onchange="updateDress(' + i + ',\'name\',this.value)" placeholder="Nama Warna" style="margin-bottom:6px">' +
      '<div style="display:flex;gap:8px;align-items:center;">' +
        '<input type="color" value="' + esc(d.color || '#000000') + '" onchange="updateDress(' + i + ',\'color\',this.value)" style="width:60px;height:44px;padding:2px;background:transparent;border:1px solid var(--border);border-radius:8px;cursor:pointer">' +
        '<span style="flex:1;font-size:.8rem;color:var(--mute);">' + esc(d.color || '-') + '</span>' +
        '<button onclick="removeDress(' + i + ')" class="item-del" style="padding:10px 14px">✕</button>' +
      '</div>' +
    '</div>';
  }).join('') + '<button onclick="addDress()" class="add-btn">+ Tambah Dresscode</button>';
}

/* ═══ ARRAY HANDLERS ═══ */
function updateArrayItem(arr, idx, key, val) {
  if (arr && arr[idx]) arr[idx][key] = val;
}
function updateRundown(i, k, v) { updateArrayItem(CURRENT_DATA.rundown, i, k, v); }
function updateLove(i, k, v) { updateArrayItem(CURRENT_DATA.loveStory, i, k, v); }
function updateGallery(i, k, v) { updateArrayItem(CURRENT_DATA.gallery, i, k, v); }
function updateBank(i, k, v) { updateArrayItem(CURRENT_DATA.gift.banks, i, k, v); }
function updateDress(i, k, v) { updateArrayItem(CURRENT_DATA.dresscode, i, k, v); }

function addRundown() {
  if (!CURRENT_DATA.rundown) CURRENT_DATA.rundown = [];
  CURRENT_DATA.rundown.push({ timeStart: '08.00', timeEnd: '09.00', title: 'Acara Baru', desc: '', icon: 'fas fa-circle' });
  renderForm();
}
function removeRundown(i) {
  if (confirm('Hapus rundown ini?')) { CURRENT_DATA.rundown.splice(i, 1); renderForm(); }
}
function addLove() {
  if (!CURRENT_DATA.loveStory) CURRENT_DATA.loveStory = [];
  CURRENT_DATA.loveStory.push({ year: '2024', title: 'Momen Baru', desc: '', photo: 'gallery-1.jpg' });
  renderForm();
}
function removeLove(i) {
  if (confirm('Hapus kisah ini?')) { CURRENT_DATA.loveStory.splice(i, 1); renderForm(); }
}
function addGallery() {
  if (!CURRENT_DATA.gallery) CURRENT_DATA.gallery = [];
  var nextNum = CURRENT_DATA.gallery.length + 1;
  CURRENT_DATA.gallery.push({ src: 'gallery-' + nextNum + '.jpg', caption: '' });
  renderForm();
}
function removeGallery(i) {
  if (confirm('Hapus foto ini?')) { CURRENT_DATA.gallery.splice(i, 1); renderForm(); }
}
function addBank() {
  if (!CURRENT_DATA.gift) CURRENT_DATA.gift = { banks: [] };
  if (!CURRENT_DATA.gift.banks) CURRENT_DATA.gift.banks = [];
  CURRENT_DATA.gift.banks.push({ bankName: 'BANK BCA', number: '', owner: '' });
  renderForm();
}
function removeBank(i) {
  if (confirm('Hapus rekening ini?')) { CURRENT_DATA.gift.banks.splice(i, 1); renderForm(); }
}
function addDress() {
  if (!CURRENT_DATA.dresscode) CURRENT_DATA.dresscode = [];
  CURRENT_DATA.dresscode.push({ name: 'Warna Baru', color: '#000000' });
  renderForm();
}
function removeDress(i) {
  if (confirm('Hapus dresscode ini?')) { CURRENT_DATA.dresscode.splice(i, 1); renderForm(); }
}

/* ═══ SAVE DATA ═══ */
function saveData() {
  if (!CURRENT_DATA) return;
  var btn = document.getElementById('saveBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Menyimpan...'; }

  var d = JSON.parse(JSON.stringify(CURRENT_DATA));
  function v(id) { var el = document.getElementById(id); return el ? el.value : undefined; }

  if (v('f-slug') !== undefined) d.slug = v('f-slug');
  if (v('f-template') !== undefined) d.template = v('f-template');
  if (v('f-preloaderName') !== undefined) d.preloaderName = v('f-preloaderName');

  d.wedding = d.wedding || {};
  if (v('f-tagline') !== undefined) d.wedding.tagline = v('f-tagline');
  if (v('f-coverEyebrow') !== undefined) d.wedding.coverEyebrow = v('f-coverEyebrow');
  if (v('f-dateDisplay') !== undefined) d.wedding.dateDisplay = v('f-dateDisplay');
  if (v('f-dateShort') !== undefined) d.wedding.dateShort = v('f-dateShort');
  if (v('f-dateISO') !== undefined) d.wedding.dateISO = v('f-dateISO');
  if (v('f-hashtag') !== undefined) d.wedding.hashtag = v('f-hashtag');

  d.groom = d.groom || {};
  if (v('f-groomName') !== undefined) d.groom.name = v('f-groomName');
  if (v('f-groomFullName') !== undefined) d.groom.fullName = v('f-groomFullName');
  if (v('f-groomRole') !== undefined) d.groom.role = v('f-groomRole');
  if (v('f-groomParentLabel') !== undefined) d.groom.parentLabel = v('f-groomParentLabel');
  if (v('f-groomParents') !== undefined) d.groom.parents = v('f-groomParents');
  if (v('f-groomInstagram') !== undefined) d.groom.instagram = v('f-groomInstagram');
  if (v('f-groomQuote') !== undefined) d.groom.quote = v('f-groomQuote');

  d.bride = d.bride || {};
  if (v('f-brideName') !== undefined) d.bride.name = v('f-brideName');
  if (v('f-brideFullName') !== undefined) d.bride.fullName = v('f-brideFullName');
  if (v('f-brideRole') !== undefined) d.bride.role = v('f-brideRole');
  if (v('f-brideParentLabel') !== undefined) d.bride.parentLabel = v('f-brideParentLabel');
  if (v('f-brideParents') !== undefined) d.bride.parents = v('f-brideParents');
  if (v('f-brideInstagram') !== undefined) d.bride.instagram = v('f-brideInstagram');
  if (v('f-brideQuote') !== undefined) d.bride.quote = v('f-brideQuote');

  d.venue = d.venue || {};
  if (v('f-venueName') !== undefined) d.venue.name = v('f-venueName');
  if (v('f-venueAddress') !== undefined) d.venue.address = v('f-venueAddress');
  if (v('f-venueMaps') !== undefined) d.venue.mapsUrl = v('f-venueMaps');
  d.venue.akad = d.venue.akad || {};
  if (v('f-akadTime') !== undefined) d.venue.akad.time = v('f-akadTime');
  d.venue.resepsi = d.venue.resepsi || {};
  if (v('f-resepsiTime') !== undefined) d.venue.resepsi.time = v('f-resepsiTime');

  d.doa = d.doa || {};
  if (v('f-doaArabic') !== undefined) d.doa.arabic = v('f-doaArabic');
  if (v('f-doaLatin') !== undefined) d.doa.latin = v('f-doaLatin');
  if (v('f-doaArti') !== undefined) d.doa.arti = v('f-doaArti');

  d.vows = d.vows || {};
  if (v('f-vowGroom') !== undefined) d.vows.groom = v('f-vowGroom');
  if (v('f-vowBride') !== undefined) d.vows.bride = v('f-vowBride');

  // Simpan loveStory & gallery
  d.loveStory = CURRENT_DATA.loveStory || [];
  d.gallery = CURRENT_DATA.gallery || [];
  d.rundown = CURRENT_DATA.rundown || [];
  d.adab = CURRENT_DATA.adab || [];
  d.dresscode = CURRENT_DATA.dresscode || [];

  d.gift = d.gift || { banks: [] };
  d.gift.address = d.gift.address || {};
  if (v('f-giftAddress') !== undefined) d.gift.address.address = v('f-giftAddress');

  fetch(API + '/invitations/detail?slug=' + encodeURIComponent(CURRENT_SLUG), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + TOKEN },
    body: JSON.stringify(d)
  })
  .then(function(r) { return r.json(); })
  .then(function(res) {
    if (res.ok) {
      toast('✅ Data tersimpan!', 0);
      CURRENT_DATA = d;
    } else {
      toast('❌ Gagal: ' + (res.error || 'Unknown'), 1);
    }
    if (btn) { btn.disabled = false; btn.textContent = 'Simpan'; }
  })
  .catch(function(e) {
    toast('❌ Error: ' + e.message, 1);
    if (btn) { btn.disabled = false; btn.textContent = 'Simpan'; }
  });
}

/* ═══ UPLOAD PHOTO ═══ */
function uploadPhoto(e, targetFile) {
  e.preventDefault();
  var input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = function() {
    var file = input.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast('⚠️ File > 10MB', 1); return; }

    /* Preview locally */
    var reader = new FileReader();
    reader.onload = function(ev) {
      var btns = document.querySelectorAll('button[data-target="' + targetFile + '"]');
      btns.forEach(function(btn) {
        var parent = btn.parentElement;
        var oldPreview = parent.querySelector('.upload-preview');
        if (oldPreview) oldPreview.remove();

        var preview = document.createElement('div');
        preview.className = 'upload-preview';
        preview.style.cssText = 'margin-top:10px;padding:12px;background:rgba(96,165,250,0.15);border:2px solid #60a5fa;border-radius:12px;display:flex;gap:12px;align-items:center;';
        preview.innerHTML = '<img src="' + ev.target.result + '" style="width:70px;height:70px;object-fit:cover;border-radius:10px;"><div style="flex:1;color:#60a5fa;font-weight:700;font-size:.85rem;line-height:1.4;">⏳ ' + targetFile + '<br><small style="opacity:0.7;font-size:.75rem">Sedang di-upload...</small></div>';
        parent.appendChild(preview);
      });
    };
    reader.readAsDataURL(file);

    toast('⏳ Uploading ' + targetFile + '...', 0);

    var fd = new FormData();
    fd.append('file', file);

    fetch(API + '/invitations/upload/' + encodeURIComponent(CURRENT_SLUG) + '?slug=' + encodeURIComponent(CURRENT_SLUG) + '&target=' + encodeURIComponent(targetFile), {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + TOKEN },
      body: fd
    })
    .then(function(r) { return r.json(); })
    .then(function(data) {
      if (data.ok) {
        toast('✅ ' + targetFile + ' BERHASIL!', 0);
        var previews = document.querySelectorAll('.upload-preview');
        previews.forEach(function(p) {
          if (p.textContent.indexOf(targetFile) !== -1) {
            p.style.background = 'rgba(74,222,128,0.2)';
            p.style.borderColor = '#4ade80';
            var div = p.querySelector('div');
            if (div) {
              div.style.color = '#4ade80';
              div.innerHTML = '✅ ' + targetFile + '<br><small style="opacity:0.7;font-size:.75rem">Sukses di-upload!</small>';
            }
          }
        });
      } else {
        toast('❌ GAGAL: ' + (data.error || 'Unknown'), 1);
      }
    })
    .catch(function(err) {
      toast('❌ ERROR: ' + err.message, 1);
    });
  };
  input.click();
}

/* ═══ UPLOAD GALLERY PHOTO ═══ */
function uploadLovePhoto(idx) {
  var input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = function() {
    if (!input.files || !input.files[0]) return;
    var file = input.files[0];
    var fd = new FormData();
    fd.append('photo', file);
    var target = 'love-' + idx + '-' + Date.now() + '.jpg';
    fetch(API + '/invitations/upload/' + encodeURIComponent(CURRENT_SLUG) + '?slug=' + encodeURIComponent(CURRENT_SLUG) + '&target=' + encodeURIComponent(target), {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + TOKEN },
      body: fd
    })
    .then(function(r) { return r.json(); })
    .then(function(d) {
      if (d.ok) {
        if (!CURRENT_DATA.loveStory[idx].photo) {
          CURRENT_DATA.loveStory[idx].photo = '';
        }
        CURRENT_DATA.loveStory[idx].photo = d.url || target;
        renderForm();
        toast('✅ Foto kisah uploaded', 0);
      } else {
        toast('❌ ' + (d.error || 'upload gagal'), 1);
      }
    })
    .catch(function(e) { toast('❌ ' + e.message, 1); });
  };
  input.click();
}

/* ═══ Render Form ═══ */
function uploadGalleryPhoto(idx) {
  var input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = function() {
    var file = input.files[0];
    if (!file) return;
    var targetFile = CURRENT_DATA.gallery[idx].src;
    var fd = new FormData();
    fd.append('file', file);
    toast('⏳ Uploading ' + targetFile + '...', 0);
    fetch(API + '/invitations/upload/' + encodeURIComponent(CURRENT_SLUG) + '?slug=' + encodeURIComponent(CURRENT_SLUG) + '&target=' + encodeURIComponent(targetFile), {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + TOKEN },
      body: fd
    })
    .then(function(r) { return r.json(); })
    .then(function(data) {
      if (data.ok) {
        toast('✅ ' + targetFile + ' BERHASIL!', 0);
        if (typeof saveData === 'function') setTimeout(function(){ saveData(); }, 500);
      } else toast('❌ ' + (data.error || 'Gagal'), 1);
    })
    .catch(function(err) { toast('❌ ' + err.message, 1); });
  };
  input.click();
}

/* ═══ UPLOAD MUSIC ═══ */
function uploadMusic(e) {
  e.preventDefault();
  var input = document.getElementById('musicFileInput');
  if (!input || !input.files || !input.files[0]) { toast('⚠️ Pilih file MP3 dulu', 1); return; }
  var file = input.files[0];
  if (file.size > 15 * 1024 * 1024) { toast('⚠️ File > 15MB', 1); return; }
  var fd = new FormData();
  fd.append('audio', file);
  toast('⏳ Uploading musik...', 0);
  fetch(API + '/templates/music/upload?template=' + encodeURIComponent(CURRENT_SLUG), {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + TOKEN },
    body: fd
  })
  .then(function(r) { return r.json(); })
  .then(function(data) {
    if (data.success) { toast('✅ Musik berhasil di-upload!', 0); input.value = ''; }
    else toast('❌ ' + (data.error || 'Gagal'), 1);
  })
  .catch(function(err) { toast('❌ ' + err.message, 1); });
}

/* ═══ PREVIEW ═══ */
function openPreview() {
  if (!CURRENT_SLUG) return;
  var dataForPreview = CURRENT_DATA || { slug: CURRENT_SLUG };
  var url = getPreviewUrl(dataForPreview);
  window.open(url, '_blank');
}

/* ═══ CREATE NEW CLIENT ═══ */
function openNewClientModal() {
  var m = document.getElementById('newClientModal');
  if (m) m.style.display = 'flex';
}

function closeNewClientModal() {
  var m = document.getElementById('newClientModal');
  if (m) m.style.display = 'none';
}

function createNewClient() {
  var slug = (document.getElementById('nc-slug').value || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
  var template = document.getElementById('nc-template').value;
  var groom = (document.getElementById('nc-groom').value || '').trim();
  var bride = (document.getElementById('nc-bride').value || '').trim();
  if (!slug || !groom || !bride) { toast('⚠️ Isi semua field', 1); return; }

  var btn = document.getElementById('nc-submit');
  if (btn) { btn.disabled = true; btn.textContent = 'Membuat...'; }

  fetch(API + '/invitations/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + TOKEN },
    body: JSON.stringify({ slug: slug, template: template, groomName: groom, brideName: bride })
  })
  .then(function(r) { return r.json(); })
  .then(function(d) {
    if (d.ok) {
      toast('✅ Klien ' + slug + ' dibuat!', 0);
      closeNewClientModal();
      document.getElementById('nc-slug').value = '';
      document.getElementById('nc-groom').value = '';
      document.getElementById('nc-bride').value = '';
      loadList();
    } else {
      toast('❌ ' + (d.error || 'Gagal'), 1);
    }
    if (btn) { btn.disabled = false; btn.textContent = 'Bikin Klien Baru'; }
  })
  .catch(function(e) {
    toast('❌ ' + e.message, 1);
    if (btn) { btn.disabled = false; btn.textContent = 'Bikin Klien Baru'; }
  });
}

/* ═══ DELETE CLIENT ═══ */
function deleteClient(slug) {
  if (!confirm('Hapus klien ' + slug + '?\nBackup otomatis ke /tmp.')) return;
  fetch(API + '/invitations/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + TOKEN },
    body: JSON.stringify({ slug: slug })
  })
  .then(function(r) { return r.json(); })
  .then(function(d) {
    if (d.ok) { toast('✅ Klien dihapus', 0); backToList(); }
    else toast('❌ ' + (d.error || 'Gagal'), 1);
  })
  .catch(function(e) { toast('❌ ' + e.message, 1); });
}

/* ═══ INIT ═══ */
document.addEventListener('DOMContentLoaded', function() {
  if (TOKEN) showApp();
  else {
    var login = document.getElementById('loginScreen');
    if (login) login.style.display = 'flex';
  }
});

/* ═══════════════════════════════════════════════════════════
   LANDING EDITOR — Logic
   Append: 15 Okt 2026
   ═══════════════════════════════════════════════════════════ */

var LANDING_DATA = { config: {}, tiers: [] };
var LANDING_API = '/api/landing';

/* ═══ OPEN / CLOSE ═══ */
function openLandingEditor() {
  var lv = document.getElementById('landingView');
  var list = document.getElementById('listView');
  var fv = document.getElementById('formView');
  if (!lv) { alert('landingView tidak ditemukan'); return; }
  if (list) list.style.display = 'none';
  if (fv) fv.style.display = 'none';
  lv.style.display = 'block';
  loadLanding();
}

function closeLandingEditor() {
  var lv = document.getElementById('landingView');
  var list = document.getElementById('listView');
  if (lv) lv.style.display = 'none';
  if (list) list.style.display = 'block';
}

/* ═══ LOAD ═══ */
function loadLanding() {
  var loading = document.getElementById('lvLoading');
  var content = document.getElementById('lvContent');
  if (loading) loading.style.display = 'block';
  if (content) content.style.display = 'none';

  fetch(LANDING_API + '/load', {
    headers: { 'Authorization': 'Bearer ' + TOKEN }
  })
  .then(function(r) { return r.json(); })
  .then(function(d) {
    if (!d.ok) { showLvToast('Gagal: ' + (d.error || '-'), 1); return; }
    LANDING_DATA = { config: d.config || {}, tiers: d.tiers || [] };
    renderLanding();
    if (loading) loading.style.display = 'none';
    if (content) content.style.display = 'block';
  })
  .catch(function(e) {
    showLvToast('Error: ' + e.message, 1);
    if (loading) loading.style.display = 'none';
  });
}

/* ═══ RENDER ═══ */
function renderLanding() {
  var cfg = LANDING_DATA.config || {};
  var keys = ['hero_title','hero_subtitle','hero_cta_text','hero_cta_link',
              'faq_1_q','faq_1_a','faq_2_q','faq_2_a','faq_3_q','faq_3_a',
              'preview_bg_img','preview_eyebrow','preview_name_1','preview_name_2','preview_date','preview_link',
              'meta_1_num','meta_1_label','meta_2_num','meta_2_label','meta_3_num','meta_3_label'];
  // Showcase Premium 1-4
  [1,2,3,4].forEach(function(n) {
    keys.push('showcase_premium_' + n + '_bg_img');
    keys.push('showcase_premium_' + n + '_eyebrow');
    keys.push('showcase_premium_' + n + '_name_1');
    keys.push('showcase_premium_' + n + '_name_2');
    keys.push('showcase_premium_' + n + '_date');
    keys.push('showcase_premium_' + n + '_title');
    keys.push('showcase_premium_' + n + '_desc');
    keys.push('showcase_premium_' + n + '_link');
  });
  keys.forEach(function(k) {
    var el = document.querySelector('[data-key="' + k + '"]');
    if (el) el.value = cfg[k] || '';
  });

  // Update preview foto bg (kalau ada)
  var bgPreview = document.getElementById('lv_preview_bg_preview');
  if (bgPreview && cfg['preview_bg_img']) {
    bgPreview.src = cfg['preview_bg_img'];
    bgPreview.style.display = 'block';
  }

  // Update preview foto showcase premium 1-4
  [1,2,3,4].forEach(function(n) {
    var prev = document.getElementById('lv_showcase_premium_' + n + '_preview');
    var key = 'showcase_premium_' + n + '_bg_img';
    if (prev && cfg[key]) {
      prev.src = cfg[key];
      prev.style.display = 'block';
    }
  });

  var wrap = document.getElementById('lvTiers');
  if (!wrap) return;
  var tiers = LANDING_DATA.tiers || [];
  if (!tiers.length) {
    wrap.innerHTML = '<div style="text-align:center;padding:30px;color:#888;font-style:italic;">Belum ada tier</div>';
    return;
  }
  wrap.innerHTML = tiers.map(renderTierCard).join('');
}

function renderTierCard(t) {
  var features = (t.features || []).join('\n');
  return '<div class="lv-tier-card" data-slug="' + t.slug + '">' +
    '<div class="lv-tier-head">' +
      '<div class="lv-tier-name">' + (t.name || t.slug) + '</div>' +
      '<button class="lv-tier-del" onclick="deleteLandingTier(\'' + t.slug + '\')">Hapus</button>' +
    '</div>' +
    '<div class="lv-grid">' +
      '<div><label>Nama Tier</label><input type="text" data-tier="name" value="' + escAttr(t.name) + '"></div>' +
      '<div><label>Slug</label><input type="text" data-tier="slug" value="' + escAttr(t.slug) + '" disabled></div>' +
      '<div><label>Harga (rb)</label><input type="number" data-tier="price" value="' + (t.price || 0) + '"></div>' +
      '<div><label>Harga Lama (rb)</label><input type="number" data-tier="price_old" value="' + (t.price_old || '') + '"></div>' +
      '<div><label>Promo (%)</label><input type="number" data-tier="promo_percent" value="' + (t.promo_percent || '') + '"></div>' +
      '<div><label>Revisi (x)</label><input type="number" data-tier="revisi" value="' + (t.revisi || 0) + '"></div>' +
      '<div><label>Hosting (bulan)</label><input type="number" data-tier="hosting" value="' + (t.hosting || 0) + '"></div>' +
      '<div><label>Galeri</label><input type="text" data-tier="galeri" value="' + escAttr(t.galeri) + '"></div>' +
    '</div>' +
    '<label>Fitur (satu per baris)</label>' +
    '<textarea data-tier="features" class="lv-features" placeholder="Fitur 1&#10;Fitur 2">' + escHtml(features) + '</textarea>' +
    '<div class="lv-photo-wrap">' +
      '<label>Foto Screenshot</label>' +
      (t.screenshot ? '<img src="' + t.screenshot + '" class="lv-photo-preview">' : '') +
      '<input type="file" class="lv-photo-input" id="file-' + t.slug + '" onchange="uploadTierPhoto(\'' + t.slug + '\')" accept="image/*">' +
      '<label for="file-' + t.slug + '" class="lv-photo-btn"><i class="fas fa-upload"></i> Upload Foto</label>' +
    '</div>' +
  '</div>';
}

function escAttr(s) {
  if (!s) return '';
  return String(s).replace(/&/g,'&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escHtml(s) {
  if (!s) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* ═══ SAVE ═══ */
function saveLanding() {
  var btn = document.getElementById('lvSaveBtn');
  var orig = btn ? btn.innerHTML : '';
  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Saving...'; }

  var config = {};
  document.querySelectorAll('[data-key]').forEach(function(el) {
    config[el.dataset.key] = el.value;
  });

  var tiers = [];
  document.querySelectorAll('.lv-tier-card').forEach(function(card) {
    var t = { slug: card.dataset.slug };
    card.querySelectorAll('[data-tier]').forEach(function(el) {
      var k = el.dataset.tier;
      if (k === 'features') {
        t.features = el.value.split('\n').map(function(s){ return s.trim(); }).filter(Boolean);
      } else if (k === 'price' || k === 'price_old' || k === 'promo_percent' || k === 'revisi' || k === 'hosting') {
        t[k] = el.value ? parseInt(el.value, 10) : null;
      } else {
        t[k] = el.value;
      }
    });
    tiers.push(t);
  });

  fetch(LANDING_API + '/save', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + TOKEN },
    body: JSON.stringify({ config: config })
  })
  .then(function(r) { return r.json(); })
  .then(function() {
    var promises = tiers.map(function(t) {
      return fetch(LANDING_API + '/tier/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + TOKEN },
        body: JSON.stringify(t)
      });
    });
    return Promise.all(promises);
  })
  .then(function() {
    showLvToast('✅ Berhasil disimpan!');
    if (btn) { btn.disabled = false; btn.innerHTML = orig; }
  })
  .catch(function(e) {
    showLvToast('❌ Gagal: ' + e.message, 1);
    if (btn) { btn.disabled = false; btn.innerHTML = orig; }
  });
}

/* ═══ ADD TIER ═══ */
function addLandingTier() {
  var slug = prompt('Slug tier baru (huruf kecil, tanpa spasi):\nContoh: adat-sunda');
  if (!slug) return;
  slug = slug.toLowerCase().replace(/[^a-z0-9-]/g, '-');
  var name = prompt('Nama tier baru:\nContoh: Adat Sunda');
  if (!name) return;

  fetch(LANDING_API + '/tier/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + TOKEN },
    body: JSON.stringify({
      slug: slug, name: name, price: 0, price_old: null, promo_percent: null,
      revisi: 2, hosting: 1, galeri: '5 foto', features: []
    })
  })
  .then(function(r) { return r.json(); })
  .then(function(d) {
    if (d.ok) { showLvToast('✅ Tier ' + name + ' ditambah'); loadLanding(); }
    else { showLvToast('❌ ' + (d.error || 'gagal'), 1); }
  })
  .catch(function(e) { showLvToast('❌ ' + e.message, 1); });
}

/* ═══ DELETE TIER ═══ */
function deleteLandingTier(slug) {
  if (!confirm('Hapus tier ' + slug + '?\n(Tier tidak akan muncul di landing)')) return;
  fetch(LANDING_API + '/tier/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + TOKEN },
    body: JSON.stringify({ slug: slug })
  })
  .then(function(r) { return r.json(); })
  .then(function(d) {
    if (d.ok) { showLvToast('✅ Tier ' + slug + ' dihapus'); loadLanding(); }
    else { showLvToast('❌ ' + (d.error || 'gagal'), 1); }
  })
  .catch(function(e) { showLvToast('❌ ' + e.message, 1); });
}

/* ═══ UPLOAD TIER PHOTO ═══ */
function uploadTierPhoto(slug) {
  var input = document.getElementById('file-' + slug);
  if (!input || !input.files || !input.files[0]) return;
  var file = input.files[0];
  var formData = new FormData();
  formData.append('file', file);

  var btn = input.nextElementSibling;
  if (btn) btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Uploading...';

  fetch(LANDING_API + '/upload?target=tier-' + slug, {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + TOKEN },
    body: formData
  })
  .then(function(r) { return r.json(); })
  .then(function(d) {
    if (d.ok) {
      showLvToast('✅ Foto uploaded');
      var wrap = input.closest('.lv-photo-wrap');
      if (wrap) {
        var prev = wrap.querySelector('.lv-photo-preview');
        if (!prev) {
          prev = document.createElement('img');
          prev.className = 'lv-photo-preview';
          wrap.insertBefore(prev, input);
        }
        prev.src = d.url || d.path || '';
      }
      if (btn) btn.innerHTML = '<i class="fas fa-upload"></i> Upload Foto';
    } else {
      showLvToast('❌ ' + (d.error || 'upload gagal'), 1);
      if (btn) btn.innerHTML = '<i class="fas fa-upload"></i> Upload Foto';
    }
  })
  .catch(function(e) {
    showLvToast('❌ ' + e.message, 1);
    if (btn) btn.innerHTML = '<i class="fas fa-upload"></i> Upload Foto';
  });
}

/* ═══ UPLOAD FOTO SHOWCASE PREMIUM (n=1..4) ═══ */
function uploadShowcasePhoto(n) {
  var input = document.getElementById('lv_showcase_premium_' + n + '_file');
  if (!input || !input.files || !input.files[0]) return;
  var file = input.files[0];
  var formData = new FormData();
  formData.append('file', file);

  var btn = document.querySelector('label[for="lv_showcase_premium_' + n + '_file"]');
  var origHtml = btn ? btn.innerHTML : '';
  if (btn) btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Uploading...';

  fetch(LANDING_API + '/upload?target=showcase-premium-' + n, {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + TOKEN },
    body: formData
  })
  .then(function(r) { return r.json(); })
  .then(function(d) {
    if (d.ok) {
      showLvToast('✅ Foto showcase premium ' + n + ' uploaded');
      var url = d.url || d.path || '';
      var hidden = document.getElementById('lv_showcase_premium_' + n + '_bg_img');
      if (hidden) hidden.value = url;
      var prev = document.getElementById('lv_showcase_premium_' + n + '_preview');
      if (prev) { prev.src = url; prev.style.display = 'block'; }
      if (btn) btn.innerHTML = origHtml;
    } else {
      showLvToast('❌ ' + (d.error || 'upload gagal'), 1);
      if (btn) btn.innerHTML = origHtml;
    }
  })
  .catch(function(e) {
    showLvToast('❌ ' + e.message, 1);
    if (btn) btn.innerHTML = origHtml;
  });
}

/* ═══ UPLOAD PREVIEW BG (Hero Preview HP) ═══ */
function uploadPreviewBg() {
  var input = document.getElementById('lv_preview_bg_file');
  if (!input || !input.files || !input.files[0]) return;
  var file = input.files[0];
  var formData = new FormData();
  formData.append('file', file);

  var btn = document.querySelector('label[for="lv_preview_bg_file"]');
  var origHtml = btn ? btn.innerHTML : '';
  if (btn) btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Uploading...';

  fetch(LANDING_API + '/upload?target=preview-hp', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + TOKEN },
    body: formData
  })
  .then(function(r) { return r.json(); })
  .then(function(d) {
    if (d.ok) {
      showLvToast('✅ Foto uploaded');
      var url = d.url || d.path || '';
      var hidden = document.getElementById('lv_preview_bg_img');
      if (hidden) hidden.value = url;
      var prev = document.getElementById('lv_preview_bg_preview');
      if (prev) { prev.src = url; prev.style.display = 'block'; }
      if (btn) btn.innerHTML = origHtml;
    } else {
      showLvToast('❌ ' + (d.error || 'upload gagal'), 1);
      if (btn) btn.innerHTML = origHtml;
    }
  })
  .catch(function(e) {
    showLvToast('❌ ' + e.message, 1);
    if (btn) btn.innerHTML = origHtml;
  });
}

/* ═══ APPLY TO HTML ═══ */
function applyLandingToHtml() {
  if (!confirm('Generate ulang undangan.html?\nFile lama akan di-backup otomatis (max 5).')) return;

  // Update tombol utama (kalau ada)
  var mainBtn = document.getElementById('lvApplyBtn');
  var origHtml = mainBtn ? mainBtn.innerHTML : '';
  if (mainBtn) { mainBtn.disabled = true; mainBtn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Generating...'; }

  // Update tombol header (kalau ada)
  var headerBtn = document.getElementById('btnPublish');
  var origHeader = headerBtn ? headerBtn.innerHTML : '';
  if (headerBtn) { headerBtn.disabled = true; headerBtn.innerHTML = '⏳'; }

  updateApplyStatus('⏳ Sedang generate...', 'fresh');
  showLvToast('🚀 Generating...');

  fetch(LANDING_API + '/apply', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + TOKEN }
  })
  .then(function(r) { return r.json(); })
  .then(function(d) {
    if (mainBtn) { mainBtn.disabled = false; mainBtn.innerHTML = origHtml; }
    if (headerBtn) { headerBtn.disabled = false; headerBtn.innerHTML = origHeader; }

    if (d.ok) {
      if (d.changed) {
        var info = '✅ Berhasil! ' + (d.updated ? d.updated.length : 0) + ' field di-update';
        if (d.backupsDeleted > 0) info += ' · ' + d.backupsDeleted + ' backup lama dihapus';
        showLvToast(info);
        updateApplyStatus('✅ Terakhir generate: baru aja (' + (d.updated ? d.updated.length : 0) + ' field)', 'stamp');
      } else {
        showLvToast('ℹ️ Tidak ada perubahan');
        updateApplyStatus('ℹ️ Tidak ada perubahan (semua sama)', 'stamp');
      }
    } else {
      showLvToast('⚠️ ' + (d.error || 'Gagal'), 1);
      updateApplyStatus('❌ Gagal: ' + (d.error || 'unknown'), 'stamp-fresh');
    }
  })
  .catch(function(e) {
    if (mainBtn) { mainBtn.disabled = false; mainBtn.innerHTML = origHtml; }
    if (headerBtn) { headerBtn.disabled = false; headerBtn.innerHTML = origHeader; }
    showLvToast('❌ ' + e.message, 1);
    updateApplyStatus('❌ Error: ' + e.message, 'stamp-fresh');
  });
}

/* ═══ PREVIEW LANDING (buka undangan.html tab baru) ═══ */
function previewLanding() {
  window.open('/undangan.html?v=' + Date.now(), '_blank');
}

/* ═══ UPDATE APPLY STATUS (text kecil di bawah tombol) ═══ */
function updateApplyStatus(text, cls) {
  var el = document.getElementById('lvApplyStatus');
  if (!el) return;
  el.innerHTML = '<span class="' + (cls || 'stamp') + '">' + text + '</span>';
}

/* ═══ TOAST ═══ */
var lvToastTimer;
function showLvToast(msg, isError) {
  var t = document.getElementById('lvToast');
  if (!t) { console.log('[lvToast]', msg); return; }
  t.textContent = msg;
  t.className = 'lv-toast show' + (isError ? ' error' : '');
  clearTimeout(lvToastTimer);
  lvToastTimer = setTimeout(function() {
    t.className = 'lv-toast';
  }, 3000);
}

console.log('%c🌐 Landing Editor Loaded', 'color:#5fd8a8;font-weight:bold;font-size:12px;');

/* ═══════════════════════════════════════════════════════════
   TOOLKIT — Katalog & Tools (FINAL)
   ═══════════════════════════════════════════════════════════ */

function openToolkit() {
  var tk = document.getElementById('toolkitView');
  var list = document.getElementById('listView');
  var fv = document.getElementById('formView');
  var lv = document.getElementById('landingView');
  if (!tk) { console.error('toolkitView not found'); return; }
  if (list) list.style.display = 'none';
  if (fv) fv.style.display = 'none';
  if (lv) lv.style.display = 'none';
  tk.style.display = 'block';
  switchToolkitTab('katalog');
  console.log('%c📚 Toolkit opened', 'color:#c4667a;font-weight:bold;');
}

function closeToolkit() {
  var tk = document.getElementById('toolkitView');
  var list = document.getElementById('listView');
  if (tk) tk.style.display = 'none';
  if (list) list.style.display = 'block';
}

function switchToolkitTab(name) {
  document.querySelectorAll('.tk-tab').forEach(function(t) {
    t.classList.toggle('active', t.getAttribute('data-tab') === name);
  });
  document.querySelectorAll('.tk-panel').forEach(function(p) {
    p.classList.toggle('active', p.id === 'tk-panel-' + name);
  });
}

function copyToolkit(id) {
  var el = document.getElementById(id);
  if (!el) { showToolkitToast('❌ Element tidak ditemukan', true); return; }
  var text = el.value || el.textContent || '';
  if (!text.trim()) { showToolkitToast('⚠️ Konten kosong', true); return; }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function() {
      showToolkitToast('✅ Berhasil di-copy!');
    }).catch(function() {
      fallbackCopyToolkit(text, id);
    });
  } else {
    fallbackCopyToolkit(text, id);
  }
}

function fallbackCopyToolkit(text, id) {
  var el = document.getElementById(id);
  if (el && el.select) {
    el.select();
    el.setSelectionRange(0, 99999);
    try {
      document.execCommand('copy');
      showToolkitToast('✅ Berhasil di-copy!');
    } catch(e) {
      showToolkitToast('❌ Gagal copy', true);
    }
    if (window.getSelection) window.getSelection().removeAllRanges();
  }
}

function resetToolkit(id) {
  var el = document.getElementById(id);
  if (!el) return;
  el.value = '';
  showToolkitToast('🔄 Direset');
}

var tkToastTimer;
function showToolkitToast(msg, isError) {
  var t = document.getElementById('tkToast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'tkToast';
    t.className = 'tk-toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.className = 'tk-toast show' + (isError ? ' error' : '');
  clearTimeout(tkToastTimer);
  tkToastTimer = setTimeout(function() {
    t.className = 'tk-toast';
  }, 2500);
}

console.log('%c📚 Toolkit ready', 'color:#c4667a;font-weight:bold;');

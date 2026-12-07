/* ZANA Dashboard v3.0 — Rebuild Final */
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

function toast(msg, isError) {
  var t = document.getElementById('toast');
  if (!t) { alert(msg); return; }
  t.textContent = msg;
  t.style.cssText = 'position:fixed;bottom:90px;left:50%;transform:translateX(-50%);background:' + (isError ? '#7f1d1d' : '#1a1a1a') + ';color:' + (isError ? '#f87171' : '#f4d58d') + ';padding:14px 24px;border-radius:12px;font-size:.9rem;font-weight:600;z-index:99999;box-shadow:0 10px 40px rgba(0,0,0,0.7);border:1px solid rgba(212,175,55,0.5);max-width:90vw;text-align:center;display:block;opacity:1;visibility:visible;';
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(function() {
    t.style.opacity = '0';
    setTimeout(function() { t.style.display = 'none'; }, 300);
  }, 3000);
}

function getPreviewUrl(x) {
  var p = (x && x.path) || '';
  p = p.replace(/^\/var\/www\/html\/?/, '');
  if (p) return '/' + p + '/';
  var slug = (x && x.slug) || '';
  if (!slug) return '/';
  if (slug.indexOf('klien/') === 0 || slug.indexOf('undangan/') === 0 || slug.indexOf('undangan-') === 0) {
    return '/' + slug + '/';
  }
  var t = ((x && x.type) || '').toLowerCase();
  if (t === 'klien') return '/klien/' + slug + '/';
  if (t === 'elegan') return '/undangan/' + slug + '/';
  return '/' + slug + '/';
}

/* ═══ LOGIN ═══ */
function doLogin(btn) {
  var u = document.getElementById('userInput').value.trim();
  var p = document.getElementById('passInput').value;
  if (!u || !p) { toast('Isi username & password', 1); return; }
  btn.disabled = true; btn.textContent = 'Loading...';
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

/* ═══ LOAD LIST ═══ */
function loadList() {
  fetch(API + '/invitations', { headers: { 'Authorization': 'Bearer ' + TOKEN } })
  .then(function(r) { return r.json(); })
  .then(function(d) {
    if (!d.ok) { toast('Gagal: ' + (d.error || '-'), 1); return; }
    var list = d.data || d.invitations || [];
    var premium = [], elegan = [], klien = [];
    list.forEach(function(x) {
      var t = (x.type || '').toLowerCase();
      if (t === 'klien') klien.push(x);
      else if (t === 'elegan') elegan.push(x);
      else premium.push(x);
    });

    setText('statPremium', premium.length);
    setText('statElegan', elegan.length);
    setText('statKlien', klien.length);
    setText('statTotal', list.length);
    setText('countPremium', premium.length + ' template');
    setText('countElegan', elegan.length + ' template');
    setText('countKlien', klien.length + ' klien');

    renderGrid('gridPremium', premium);
    renderGrid('gridElegan', elegan);
    renderGrid('gridKlien', klien);
  })
  .catch(function(e) { toast('Error: ' + e.message, 1); });
}

function setText(id, val) {
  var el = document.getElementById(id);
  if (el) el.textContent = val;
}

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
    var del = (x.type || '').toLowerCase() === 'klien';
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

/* ═══ FORM ═══ */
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

function renderForm() {
  var d = CURRENT_DATA;
  if (!d) return;
  var h = '';

  h += sec('📋', 'Info Dasar', true,
    fld('Slug', 'f-slug', d.slug || '') +
    fld('Template', 'f-template', d.template || '') +
    fld('Tagline', 'f-tagline', (d.wedding && d.wedding.tagline) || '') +
    fld('Cover Eyebrow', 'f-coverEyebrow', (d.wedding && d.wedding.coverEyebrow) || '') +
    fld('Preloader Name', 'f-preloaderName', d.preloaderName || '')
  );

  h += sec('👤', 'Mempelai Pria', false,
    fld('Nama Panggilan', 'f-groomName', (d.groom && d.groom.name) || '') +
    fld('Nama Lengkap', 'f-groomFullName', (d.groom && d.groom.fullName) || '') +
    fld('Putra dari', 'f-groomParentLabel', (d.groom && d.groom.parentLabel) || '') +
    fld('Nama Orang Tua', 'f-groomParents', (d.groom && d.groom.parents) || '') +
    fld('Instagram', 'f-groomInstagram', (d.groom && d.groom.instagram) || '') +
    area('Quote', 'f-groomQuote', (d.groom && d.groom.quote) || '')
  );

  h += sec('👰', 'Mempelai Wanita', false,
    fld('Nama Panggilan', 'f-brideName', (d.bride && d.bride.name) || '') +
    fld('Nama Lengkap', 'f-brideFullName', (d.bride && d.bride.fullName) || '') +
    fld('Putri dari', 'f-brideParentLabel', (d.bride && d.bride.parentLabel) || '') +
    fld('Nama Orang Tua', 'f-brideParents', (d.bride && d.bride.parents) || '') +
    fld('Instagram', 'f-brideInstagram', (d.bride && d.bride.instagram) || '') +
    area('Quote', 'f-brideQuote', (d.bride && d.bride.quote) || '')
  );

  h += sec('💍', 'Acara', false,
    fld('Tanggal Tampil', 'f-dateDisplay', (d.wedding && d.wedding.dateDisplay) || '') +
    fld('Tanggal Singkat', 'f-dateShort', (d.wedding && d.wedding.dateShort) || '') +
    fld('Tanggal ISO', 'f-dateISO', (d.wedding && d.wedding.dateISO) || '', 'Format: 2027-06-20T09:00:00') +
    fld('Hashtag', 'f-hashtag', (d.wedding && d.wedding.hashtag) || '')
  );

  h += sec('📍', 'Lokasi & Maps', false,
    fld('Nama Tempat', 'f-venueName', (d.venue && d.venue.name) || '') +
    area('Alamat', 'f-venueAddress', (d.venue && d.venue.address) || '') +
    fld('Google Maps URL', 'f-venueMaps', (d.venue && d.venue.mapsUrl) || '') +
    fld('Jam Akad', 'f-akadTime', (d.venue && d.venue.akad && d.venue.akad.time) || '') +
    fld('Jam Resepsi', 'f-resepsiTime', (d.venue && d.venue.resepsi && d.venue.resepsi.time) || '')
  );

  h += sec('📸', 'Galeri Foto', false,
    '<div id="galleryList">' + renderGallery(d.gallery || []) + '</div>'
  );

  h += sec('💰', 'Rekening Kado', false,
    '<div id="bankList">' + renderBanks((d.gift && d.gift.banks) || []) + '</div>'
  );

  h += sec('🤲', 'Doa & Vows', false,
    area('Doa Arab', 'f-doaArabic', (d.doa && d.doa.arabic) || '') +
    area('Doa Latin', 'f-doaLatin', (d.doa && d.doa.latin) || '') +
    area('Doa Arti', 'f-doaArti', (d.doa && d.doa.arti) || '') +
    area('Vow Pria', 'f-vowGroom', (d.vows && d.vows.groom) || '') +
    area('Vow Wanita', 'f-vowBride', (d.vows && d.vows.bride) || '')
  );

  h += sec('🎵', 'Musik Background', false,
    '<div style="display:flex;flex-direction:column;gap:10px;width:100%;">' +
    '<input type="file" id="musicFileInput" accept=".mp3,.wav,.m4a" style="width:100%;padding:10px;background:var(--bg3);border:1px solid var(--border);border-radius:8px;color:var(--text);font-size:.85rem;box-sizing:border-box;">' +
    '<button type="button" onclick="uploadMusic(event)" style="width:100%;padding:12px;background:linear-gradient(135deg,var(--gold-l),var(--gold-d));color:#000;font-weight:700;border-radius:8px;font-size:.85rem;cursor:pointer;border:none;">Upload MP3</button>' +
    '<div style="font-size:.75rem;color:var(--mute);">Format .mp3, max 15MB</div>' +
    '</div>'
  );

  h += sec('🗑️', 'Hapus Klien', false,
    '<button onclick="deleteClient(CURRENT_SLUG)" style="width:100%;padding:12px;background:rgba(248,113,113,.15);color:var(--red);border:1px solid var(--red);border-radius:8px;font-weight:700;cursor:pointer;">🗑️ Hapus Klien Ini</button>'
  );

  var fb = document.getElementById('formBody');
  if (fb) fb.innerHTML = h;
}

function renderGallery(gallery) {
  if (!gallery.length) return '<p style="color:var(--mute);font-size:.8rem;padding:12px;">Belum ada foto</p>';
  return gallery.map(function(g, i) {
    return '<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);">' +
      '<div style="width:40px;height:40px;border-radius:8px;background:var(--bg3);display:flex;align-items:center;justify-content:center;color:var(--mute);">' + (i+1) + '</div>' +
      '<div style="flex:1;font-size:.8rem;">' + esc(g.caption || g.src) + '</div>' +
      '<button onclick="uploadGalleryPhoto(' + i + ')" style="padding:6px 12px;background:var(--bg3);border:1px solid var(--border);border-radius:6px;font-size:.72rem;color:var(--text);cursor:pointer;">📤 Upload</button>' +
    '</div>';
  }).join('');
}

function renderBanks(banks) {
  if (!banks.length) return '<p style="color:var(--mute);font-size:.8rem;padding:12px;">Belum ada rekening</p>';
  return banks.map(function(b) {
    return '<div style="padding:10px;background:var(--bg3);border-radius:8px;margin-bottom:8px;">' +
      '<div style="font-weight:700;color:var(--gold);font-size:.85rem;">' + esc(b.bankName || '-') + '</div>' +
      '<div style="font-size:.8rem;color:var(--mute);">' + esc(b.number || '-') + ' — ' + esc(b.owner || '-') + '</div>' +
    '</div>';
  }).join('');
}

function saveData() {
  if (!CURRENT_DATA) return;
  var btn = document.getElementById('saveBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Menyimpan...'; }
  var d = JSON.parse(JSON.stringify(CURRENT_DATA));
  function v(id) { var el = document.getElementById(id); return el ? el.value : undefined; }

  d.slug = v('f-slug') || d.slug;
  d.template = v('f-template') || d.template;
  d.preloaderName = v('f-preloaderName') || d.preloaderName;
  d.wedding = d.wedding || {};
  d.wedding.tagline = v('f-tagline');
  d.wedding.coverEyebrow = v('f-coverEyebrow');
  d.wedding.dateDisplay = v('f-dateDisplay');
  d.wedding.dateShort = v('f-dateShort');
  d.wedding.dateISO = v('f-dateISO');
  d.wedding.hashtag = v('f-hashtag');
  d.groom = d.groom || {};
  d.groom.name = v('f-groomName');
  d.groom.fullName = v('f-groomFullName');
  d.groom.parentLabel = v('f-groomParentLabel');
  d.groom.parents = v('f-groomParents');
  d.groom.instagram = v('f-groomInstagram');
  d.groom.quote = v('f-groomQuote');
  d.bride = d.bride || {};
  d.bride.name = v('f-brideName');
  d.bride.fullName = v('f-brideFullName');
  d.bride.parentLabel = v('f-brideParentLabel');
  d.bride.parents = v('f-brideParents');
  d.bride.instagram = v('f-brideInstagram');
  d.bride.quote = v('f-brideQuote');
  d.venue = d.venue || {};
  d.venue.name = v('f-venueName');
  d.venue.address = v('f-venueAddress');
  d.venue.mapsUrl = v('f-venueMaps');
  d.venue.akad = d.venue.akad || {};
  d.venue.akad.time = v('f-akadTime');
  d.venue.resepsi = d.venue.resepsi || {};
  d.venue.resepsi.time = v('f-resepsiTime');
  d.doa = d.doa || {};
  d.doa.arabic = v('f-doaArabic');
  d.doa.latin = v('f-doaLatin');
  d.doa.arti = v('f-doaArti');
  d.vows = d.vows || {};
  d.vows.groom = v('f-vowGroom');
  d.vows.bride = v('f-vowBride');

  fetch(API + '/invitations/detail?slug=' + encodeURIComponent(CURRENT_SLUG), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + TOKEN },
    body: JSON.stringify(d)
  })
  .then(function(r) { return r.json(); })
  .then(function(res) {
    if (res.ok) { toast('✅ Tersimpan!', 0); CURRENT_DATA = d; }
    else { toast('❌ ' + (res.error || 'Gagal'), 1); }
    if (btn) { btn.disabled = false; btn.textContent = 'Simpan'; }
  })
  .catch(function(e) {
    toast('❌ Error: ' + e.message, 1);
    if (btn) { btn.disabled = false; btn.textContent = 'Simpan'; }
  });
}

function uploadMusic(e) {
  e.preventDefault();
  var input = document.getElementById('musicFileInput');
  if (!input || !input.files || !input.files[0]) { toast('⚠️ Pilih file MP3 dulu', 1); return; }
  var file = input.files[0];
  if (file.size > 15 * 1024 * 1024) { toast('⚠️ File > 15MB', 1); return; }
  var fd = new FormData();
  fd.append('audio', file);
  toast('⏳ Uploading...', 0);

  fetch(API + '/templates/music/upload?template=' + encodeURIComponent(CURRENT_SLUG), {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + TOKEN },
    body: fd
  })
  .then(function(r) { return r.json(); })
  .then(function(data) {
    if (data.success) { toast('✅ Musik diperbarui!', 0); input.value = ''; }
    else { toast('❌ ' + (data.error || 'Gagal'), 1); }
  })
  .catch(function(err) { toast('❌ ' + err.message, 1); });
}

function uploadGalleryPhoto(idx) {
  var input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = function() {
    var file = input.files[0];
    if (!file) return;
    var fd = new FormData();
    fd.append('file', file);
    var targetName = 'gallery-' + (idx + 1) + '.jpg';
    toast('⏳ Uploading...', 0);
    fetch(API + '/invitations/upload/' + encodeURIComponent(CURRENT_SLUG) + '?slug=' + encodeURIComponent(CURRENT_SLUG) + '&target=' + encodeURIComponent(targetName), {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + TOKEN },
      body: fd
    })
    .then(function(r) { return r.json(); })
    .then(function(data) {
      if (data.ok) { toast('✅ Foto diupload!', 0); }
      else { toast('❌ ' + (data.error || 'Gagal'), 1); }
    })
    .catch(function(err) { toast('❌ ' + err.message, 1); });
  };
  input.click();
}

function openPreview() {
  if (!CURRENT_SLUG) return;
  var url = getPreviewUrl({ slug: CURRENT_SLUG, type: CURRENT_SLUG.indexOf('klien/') === 0 ? 'klien' : 'premium', path: '' });
  window.open(url, '_blank');
}

function openNewClientModal() {
  var m = document.getElementById('newClientModal');
  if (m) m.style.display = 'flex';
}

function closeNewClientModal() {
  var m = document.getElementById('newClientModal');
  if (m) m.style.display = 'none';
}

function createNewClient() {
  var slug = document.getElementById('nc-slug').value.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
  var template = document.getElementById('nc-template').value;
  var groom = document.getElementById('nc-groom').value.trim();
  var bride = document.getElementById('nc-bride').value.trim();
  if (!slug || !groom || !bride) { toast('Isi semua field', 1); return; }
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

function deleteClient(slug) {
  if (!confirm('Hapus klien ' + slug + '? Backup otomatis.')) return;
  fetch(API + '/invitations/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + TOKEN },
    body: JSON.stringify({ slug: slug })
  })
  .then(function(r) { return r.json(); })
  .then(function(d) {
    if (d.ok) { toast('✅ Klien dihapus', 0); backToList(); }
    else { toast('❌ ' + (d.error || 'Gagal'), 1); }
  })
  .catch(function(e) { toast('❌ ' + e.message, 1); });
}

document.addEventListener('DOMContentLoaded', function() {
  if (TOKEN) showApp();
  else {
    var login = document.getElementById('loginScreen');
    if (login) login.style.display = 'flex';
  }
});

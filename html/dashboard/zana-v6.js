/* ZANA Dashboard v4.0 — LENGKAP
   Match dengan data.js (24 fields) + asset (11 files)
*/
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
  t.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:' + (isError ? '#7f1d1d' : '#065f46') + ';color:#fff;padding:20px 32px;border-radius:16px;font-size:1.1rem;font-weight:700;z-index:999999;box-shadow:0 20px 60px rgba(0,0,0,0.9);border:2px solid rgba(212,175,55,0.8);max-width:90vw;text-align:center;display:block;opacity:1;line-height:1.4;';
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(function() { t.style.opacity = '0'; setTimeout(function(){ t.style.display = 'none'; }, 300); }, 2500);
}
function getPreviewUrl(x) {
  var slug = (x && x.slug) || '';
  if (!slug) return '/';

  /* PRIORITAS 1: kalau slug udah ada prefix, pakai langsung */
  if (slug.indexOf('klien/') === 0 || slug.indexOf('undangan/') === 0) {
    return '/' + slug + '/';
  }
  if (slug.indexOf('undangan-') === 0) {
    return '/' + slug + '/';
  }

  /* PRIORITAS 2: cek dari field type */
  var t = ((x && x.type) || '').toLowerCase();
  if (t === 'klien') return '/klien/' + slug + '/';
  if (t === 'elegan') return '/undangan/' + slug + '/';

  /* PRIORITAS 3: cek dari path (fallback) */
  var p = (x && x.path) || '';
  p = p.replace(/^\/var\/www\/html\/?/, '');
  if (p) return '/' + p + '/';

  /* Default: pakai slug apa adanya */
  return '/' + slug + '/';
}

/* ═══ LOGIN ═══ */
function doLogin(btn) {
  var u = document.getElementById('userInput').value.trim();
  var p = document.getElementById('passInput').value;
  if (!u || !p) { toast('Isi username & password', 1); return; }
  btn.disabled = true; btn.textContent = 'Loading...';
  fetch(API + '/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: u, password: p }) })
    .then(function(r) { return r.json(); })
    .then(function(d) {
      if (d.token) { TOKEN = d.token; localStorage.setItem('zana_token', TOKEN); showApp(); }
      else { toast(d.error || 'Login gagal', 1); btn.disabled = false; btn.textContent = 'Masuk'; }
    }).catch(function(e) { toast('Error: ' + e.message, 1); btn.disabled = false; btn.textContent = 'Masuk'; });
}
function showApp() {
  var login = document.getElementById('loginScreen');
  var app = document.getElementById('app');
  if (login) login.style.display = 'none';
  if (app) app.classList.add('on');
  loadList();
}
function logout() { TOKEN = ''; localStorage.removeItem('zana_token'); location.reload(); }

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
    }).catch(function(e) { toast('Error: ' + e.message, 1); });
}
function setText(id, val) { var el = document.getElementById(id); if (el) el.textContent = val; }
function renderGrid(id, items) {
  var el = document.getElementById(id);
  if (!el) return;
  if (!items.length) { el.innerHTML = '<div style="padding:20px;text-align:center;color:var(--mute);font-size:.8rem;border:1px dashed var(--border);border-radius:12px;">Belum ada</div>'; return; }
  el.innerHTML = items.map(function(x) {
    var init = (x.couple || x.slug || 'Z').charAt(0).toUpperCase();
    var url = getPreviewUrl(x);
    var del = (x.type || '').toLowerCase() === 'klien';
    return '<div class="client-card-v2" onclick="openForm(\'' + esc(x.slug) + '\')">' +
      '<div class="cc-banner"></div>' +
      '<div class="cc-icon">' + esc(init) + '</div>' +
      '<div class="cc-body">' +
        '<div class="cc-couple">' + esc(x.couple || x.slug) + '</div>' +
        '<div class="cc-meta"><div class="cc-meta-item">📅 ' + esc(x.date || '-') + '</div><div class="cc-meta-item">🎨 ' + esc(x.template || '-') + '</div></div>' +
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
  var lv = document.getElementById('listView'); if (lv) lv.classList.add('hidden');
  var fv = document.getElementById('formView'); if (fv) fv.classList.add('on');
  var sb = document.getElementById('saveBar'); if (sb) sb.style.display = 'flex';
  setText('formSlug', slug);
  var fb = document.getElementById('formBody'); if (fb) fb.innerHTML = '<div style="padding:20px;text-align:center;color:var(--mute);">Memuat...</div>';
  fetch(API + '/invitations/detail?slug=' + encodeURIComponent(slug), { headers: { 'Authorization': 'Bearer ' + TOKEN } })
    .then(function(r) { return r.json(); })
    .then(function(res) {
      if (!res.ok) { if (fb) fb.innerHTML = '<div style="padding:20px;color:var(--red);">Gagal: ' + esc(res.error) + '</div>'; return; }
      CURRENT_DATA = res.data;
      setText('formCouple', ((res.data.groom && res.data.groom.name) || '-') + ' & ' + ((res.data.bride && res.data.bride.name) || '-'));
      renderForm();
    }).catch(function(e) { if (fb) fb.innerHTML = '<div style="padding:20px;color:var(--red);">Error: ' + esc(e.message) + '</div>'; });
}
function backToList() {
  var lv = document.getElementById('listView'); if (lv) lv.classList.remove('hidden');
  var fv = document.getElementById('formView'); if (fv) fv.classList.remove('on');
  var sb = document.getElementById('saveBar'); if (sb) sb.style.display = 'none';
  loadList();
}
function sec(icon, title, open, content) {
  return '<div class="sec ' + (open ? 'on' : '') + '"><div class="sh" onclick="this.parentElement.classList.toggle(\'on\')"><div class="shl"><span class="sicon">' + icon + '</span><h3>' + title + '</h3></div><span class="chev">▼</span></div><div class="sb">' + content + '</div></div>';
}
function fld(label, id, v, hint) { return '<div class="f"><label>' + label + '</label><input type="text" id="' + id + '" value="' + esc(v) + '">' + (hint ? '<div class="fh">' + hint + '</div>' : '') + '</div>'; }
function area(label, id, v) { return '<div class="f"><label>' + label + '</label><textarea id="' + id + '" rows="3">' + esc(v) + '</textarea></div>'; }
function uploadBtn(label, targetFile) {
  return '<div class="f"><button type="button" data-target="' + targetFile + '" onclick="uploadPhoto(event, \'' + targetFile + '\')" style="width:100%;padding:12px;background:linear-gradient(135deg,var(--gold-l),var(--gold-d));color:#000;font-weight:700;border-radius:8px;font-size:.85rem;cursor:pointer;border:none;margin-top:6px;">📤 ' + label + '</button></div>';
}

function renderForm() {
  var d = CURRENT_DATA; if (!d) return;
  var h = '';

  /* 1. Info Dasar */
  h += sec('📋', 'Info Dasar', true,
    fld('Slug', 'f-slug', d.slug || '') +
    fld('Template', 'f-template', d.template || '') +
    fld('Preloader Name', 'f-preloaderName', d.preloaderName || '') +
    fld('Tagline', 'f-tagline', (d.wedding && d.wedding.tagline) || '') +
    fld('Cover Eyebrow', 'f-coverEyebrow', (d.wedding && d.wedding.coverEyebrow) || '') +
    uploadBtn('Upload Foto Cover (foto-pasangan.jpg)', 'foto-pasangan.jpg') +
    uploadBtn('Upload Hero BG (bg-hero.jpg)', 'bg-hero.jpg')
  );

  /* 2. Mempelai Pria */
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

  /* 3. Mempelai Wanita */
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

  /* 4. Acara */
  h += sec('💍', 'Acara', false,
    fld('Tanggal Tampil', 'f-dateDisplay', (d.wedding && d.wedding.dateDisplay) || '') +
    fld('Tanggal Singkat', 'f-dateShort', (d.wedding && d.wedding.dateShort) || '') +
    fld('Tanggal ISO', 'f-dateISO', (d.wedding && d.wedding.dateISO) || '', 'Format: 2027-06-20T09:00:00') +
    fld('Hashtag', 'f-hashtag', (d.wedding && d.wedding.hashtag) || '')
  );

  /* 5. Lokasi */
  h += sec('📍', 'Lokasi & Maps', false,
    fld('Nama Tempat', 'f-venueName', (d.venue && d.venue.name) || '') +
    area('Alamat', 'f-venueAddress', (d.venue && d.venue.address) || '') +
    fld('Google Maps URL', 'f-venueMaps', (d.venue && d.venue.mapsUrl) || '') +
    fld('Jam Akad', 'f-akadTime', (d.venue && d.venue.akad && d.venue.akad.time) || '') +
    fld('Jam Resepsi', 'f-resepsiTime', (d.venue && d.venue.resepsi && d.venue.resepsi.time) || '')
  );

  /* 6. Rundown (readonly preview — advanced edit via JSON) */
  h += sec('📅', 'Rundown Acara', false,
    '<div id="rundownList">' + renderRundownList(d.rundown || []) + '</div>'
  );

  /* 7. Kisah Cinta */
  h += sec('💕', 'Kisah Cinta', false,
    '<div id="loveList">' + renderLoveList(d.loveStory || []) + '</div>'
  );

  /* 8. Galeri Foto */
  h += sec('📸', 'Galeri Foto', false,
    '<div id="galleryList">' + renderGalleryList(d.gallery || []) + '</div>'
  );

  /* 9. Rekening Kado */
  h += sec('💰', 'Rekening Kado', false,
    '<div id="bankList">' + renderBankList((d.gift && d.gift.banks) || []) + '</div>' +
    area('Alamat Kirim Kado', 'f-giftAddress', (d.gift && d.gift.address && d.gift.address.address) || '')
  );

  /* 10. Doa & Adab */
  h += sec('🤲', 'Doa & Adab', false,
    area('Doa Arab', 'f-doaArabic', (d.doa && d.doa.arabic) || '') +
    area('Doa Latin', 'f-doaLatin', (d.doa && d.doa.latin) || '') +
    area('Doa Arti', 'f-doaArti', (d.doa && d.doa.arti) || '')
  );

  /* 11. Vows */
  h += sec('💍', 'Janji Suci (Vows)', false,
    area('Vow Pria', 'f-vowGroom', (d.vows && d.vows.groom) || '') +
    area('Vow Wanita', 'f-vowBride', (d.vows && d.vows.bride) || '')
  );

  /* 12. Dresscode */
  h += sec('👔', 'Dresscode', false,
    '<div id="dressList">' + renderDressList(d.dresscode || []) + '</div>'
  );

  /* 13. Musik Background */
  h += sec('🎵', 'Musik Background', false,
    '<div style="display:flex;flex-direction:column;gap:10px;width:100%;">' +
    '<input type="file" id="musicFileInput" accept=".mp3,.wav,.m4a" style="width:100%;padding:10px;background:var(--bg3);border:1px solid var(--border);border-radius:8px;color:var(--text);font-size:.85rem;box-sizing:border-box;">' +
    '<button type="button" onclick="uploadMusic(event)" style="width:100%;padding:12px;background:linear-gradient(135deg,var(--gold-l),var(--gold-d));color:#000;font-weight:700;border-radius:8px;font-size:.85rem;cursor:pointer;border:none;">📤 Upload MP3 (musik.mp3)</button>' +
    '<div style="font-size:.75rem;color:var(--mute);">Format .mp3, max 15MB</div>' +
    '</div>'
  );

  /* 14. Hapus Klien */
  h += sec('🗑️', 'Hapus Klien', false,
    '<button onclick="deleteClient(CURRENT_SLUG)" style="width:100%;padding:12px;background:rgba(248,113,113,.15);color:var(--red);border:1px solid var(--red);border-radius:8px;font-weight:700;cursor:pointer;">🗑️ Hapus Klien Ini</button>'
  );

  var fb = document.getElementById('formBody'); if (fb) fb.innerHTML = h;
}

function renderRundownList(arr) {
  if (!arr || !arr.length) {
    return '<p style="color:var(--mute);font-size:.8rem;padding:12px;">Belum ada rundown</p><button onclick="addRundown()" class="add-btn">+ Tambah Rundown</button>';
  }
  return arr.map(function(r, i) {
    return '<div class="item-block">' +
      '<input type="text" value="' + esc(r.timeStart || '') + '" onchange="updateRundown(' + i + ',\'timeStart\',this.value)" placeholder="08.00" style="margin-bottom:6px">' +
      '<input type="text" value="' + esc(r.title || '') + '" onchange="updateRundown(' + i + ',\'title\',this.value)" placeholder="Judul" style="margin-bottom:6px">' +
      '<textarea onchange="updateRundown(' + i + ',\'desc\',this.value)" placeholder="Deskripsi" rows="2" style="width:100%;padding:10px;background:var(--bg2);border:1px solid var(--border);border-radius:8px;color:var(--text);font-size:.85rem;font-family:inherit">' + esc(r.desc || '') + '</textarea>' +
      '<button onclick="removeRundown(' + i + ')" class="item-del" style="margin-top:6px;width:100%;padding:8px">✕ Hapus</button>' +
    '</div>';
  }).join('') + '<button onclick="addRundown()" class="add-btn">+ Tambah Rundown</button>';
}

function renderLoveList(arr) {
  if (!arr || !arr.length) {
    return '<p style="color:var(--mute);font-size:.8rem;padding:12px;">Belum ada kisah</p><button onclick="addLove()" class="add-btn">+ Tambah Kisah</button>';
  }
  return arr.map(function(l, i) {
    return '<div class="item-block">' +
      '<input type="text" value="' + esc(l.year || '') + '" onchange="updateLove(' + i + ',\'year\',this.value)" placeholder="Tahun" style="margin-bottom:6px">' +
      '<input type="text" value="' + esc(l.title || '') + '" onchange="updateLove(' + i + ',\'title\',this.value)" placeholder="Judul" style="margin-bottom:6px">' +
      '<textarea onchange="updateLove(' + i + ',\'desc\',this.value)" placeholder="Cerita" rows="2" style="width:100%;padding:10px;background:var(--bg2);border:1px solid var(--border);border-radius:8px;color:var(--text);font-size:.85rem;font-family:inherit">' + esc(l.desc || '') + '</textarea>' +
      '<button onclick="removeLove(' + i + ')" class="item-del" style="margin-top:6px;width:100%;padding:8px">✕ Hapus</button>' +
    '</div>';
  }).join('') + '<button onclick="addLove()" class="add-btn">+ Tambah Kisah</button>';
}

function renderGalleryList(arr) {
  if (!arr || !arr.length) {
    return '<p style="color:var(--mute);font-size:.8rem;padding:12px;">Belum ada foto</p><button onclick="addGallery()" class="add-btn">+ Tambah Foto</button>';
  }
  return arr.map(function(g, i) {
    return '<div class="item-block" style="background:var(--bg3);border:1px solid var(--border);border-radius:8px;padding:10px;margin-bottom:8px;">' +
      '<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;">' +
        '<div style="flex:0 0 auto;font-size:.75rem;color:var(--gold);font-weight:700;">📸 Foto ' + (i+1) + '</div>' +
        '<input type="text" value="' + esc(g.src || '') + '" readonly style="flex:1;padding:6px;background:var(--bg2);border:1px solid var(--border);border-radius:6px;color:var(--mute);font-size:.7rem">' +
      '</div>' +
      '<input type="text" value="' + esc(g.caption || '') + '" onchange="updateGallery(' + i + ',\'caption\',this.value)" placeholder="Caption..." style="width:100%;padding:8px;background:var(--bg2);border:1px solid var(--border);border-radius:6px;color:var(--text);font-size:.85rem;margin-bottom:8px">' +
      '<div style="display:flex;gap:6px;">' +
        '<button onclick="uploadGalleryPhoto(' + i + ')" style="flex:1;padding:10px;background:linear-gradient(135deg,var(--gold-l),var(--gold-d));color:#000;border:none;border-radius:8px;font-size:.8rem;font-weight:700;cursor:pointer;">📤 Upload Foto</button>' +
        '<button onclick="removeGallery(' + i + ')" style="flex:0 0 auto;padding:10px 14px;background:rgba(248,113,113,.15);color:var(--red);border:1px solid rgba(248,113,113,.4);border-radius:8px;font-size:.8rem;font-weight:700;cursor:pointer;">✕</button>' +
      '</div>' +
    '</div>';
  }).join('') + '<button onclick="addGallery()" class="add-btn">+ Tambah Foto</button>';
}

function renderBankList(arr) {
  if (!arr || !arr.length) {
    return '<p style="color:var(--mute);font-size:.8rem;padding:12px;">Belum ada rekening</p><button onclick="addBank()" class="add-btn">+ Tambah Rekening</button>';
  }
  return arr.map(function(b, i) {
    return '<div class="item-block">' +
      '<input type="text" value="' + esc(b.bankName || '') + '" onchange="updateBank(' + i + ',\'bankName\',this.value)" placeholder="Bank" style="margin-bottom:6px">' +
      '<input type="text" value="' + esc(b.number || '') + '" onchange="updateBank(' + i + ',\'number\',this.value)" placeholder="Nomor Rekening" style="margin-bottom:6px">' +
      '<input type="text" value="' + esc(b.owner || '') + '" onchange="updateBank(' + i + ',\'owner\',this.value)" placeholder="Atas Nama" style="margin-bottom:6px">' +
      '<button onclick="removeBank(' + i + ')" class="item-del" style="width:100%;padding:8px">✕ Hapus</button>' +
    '</div>';
  }).join('') + '<button onclick="addBank()" class="add-btn">+ Tambah Rekening</button>';
}

function renderDressList(arr) {
  if (!arr || !arr.length) {
    return '<p style="color:var(--mute);font-size:.8rem;padding:12px;">Belum ada dresscode</p><button onclick="addDress()" class="add-btn">+ Tambah Dresscode</button>';
  }
  return arr.map(function(d, i) {
    return '<div class="item-row">' +
      '<input type="text" value="' + esc(d.name || '') + '" onchange="updateDress(' + i + ',\'name\',this.value)" placeholder="Nama Warna" style="flex:1">' +
      '<input type="color" value="' + esc(d.color || '#000000') + '" onchange="updateDress(' + i + ',\'color\',this.value)" style="width:50px;height:40px;padding:2px;background:transparent;border:1px solid var(--border);border-radius:6px">' +
      '<button onclick="removeDress(' + i + ')" class="item-del">✕</button>' +
    '</div>';
  }).join('') + '<button onclick="addDress()" class="add-btn">+ Tambah Dresscode</button>';
}

/* ═══ ARRAY EDIT HANDLERS ═══ */
function updateArrayItem(arr, idx, key, val) {
  if (arr && arr[idx]) arr[idx][key] = val;
}
function updateRundown(i, k, v) { updateArrayItem(CURRENT_DATA.rundown, i, k, v); }
function updateLove(i, k, v) { updateArrayItem(CURRENT_DATA.loveStory, i, k, v); }
function updateGallery(i, k, v) { updateArrayItem(CURRENT_DATA.gallery, i, k, v); }
function updateBank(i, k, v) { updateArrayItem(CURRENT_DATA.gift.banks, i, k, v); }
function updateDress(i, k, v) { updateArrayItem(CURRENT_DATA.dresscode, i, k, v); }

function addRundown() { CURRENT_DATA.rundown.push({ timeStart: '08.00', timeEnd: '09.00', title: 'Acara Baru', desc: '', icon: 'fas fa-circle' }); renderForm(); }
function removeRundown(i) { CURRENT_DATA.rundown.splice(i, 1); renderForm(); }
function addLove() { CURRENT_DATA.loveStory.push({ year: '2024', title: 'Momen Baru', desc: '', photo: 'gallery-1.jpg' }); renderForm(); }
function removeLove(i) { CURRENT_DATA.loveStory.splice(i, 1); renderForm(); }
function addGallery() { CURRENT_DATA.gallery.push({ src: 'gallery-' + (CURRENT_DATA.gallery.length + 1) + '.jpg', caption: '' }); renderForm(); }
function removeGallery(i) { CURRENT_DATA.gallery.splice(i, 1); renderForm(); }
function addBank() { CURRENT_DATA.gift = CURRENT_DATA.gift || { banks: [] }; CURRENT_DATA.gift.banks.push({ bankName: 'BANK BCA', number: '', owner: '' }); renderForm(); }
function removeBank(i) { CURRENT_DATA.gift.banks.splice(i, 1); renderForm(); }
function addDress() { CURRENT_DATA.dresscode = CURRENT_DATA.dresscode || []; CURRENT_DATA.dresscode.push({ name: 'Warna Baru', color: '#000000' }); renderForm(); }
function removeDress(i) { CURRENT_DATA.dresscode.splice(i, 1); renderForm(); }

/* ═══ SAVE ═══ */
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
  ['name:f-groomName', 'fullName:f-groomFullName', 'role:f-groomRole', 'parentLabel:f-groomParentLabel', 'parents:f-groomParents', 'instagram:f-groomInstagram', 'quote:f-groomQuote'].forEach(function(pair) {
    var parts = pair.split(':'); var val = v(parts[1]); if (val !== undefined) d.groom[parts[0]] = val;
  });
  d.bride = d.bride || {};
  ['name:f-brideName', 'fullName:f-brideFullName', 'role:f-brideRole', 'parentLabel:f-brideParentLabel', 'parents:f-brideParents', 'instagram:f-brideInstagram', 'quote:f-brideQuote'].forEach(function(pair) {
    var parts = pair.split(':'); var val = v(parts[1]); if (val !== undefined) d.bride[parts[0]] = val;
  });

  d.venue = d.venue || {};
  if (v('f-venueName') !== undefined) d.venue.name = v('f-venueName');
  if (v('f-venueAddress') !== undefined) d.venue.address = v('f-venueAddress');
  if (v('f-venueMaps') !== undefined) d.venue.mapsUrl = v('f-venueMaps');
  d.venue.akad = d.venue.akad || {}; if (v('f-akadTime') !== undefined) d.venue.akad.time = v('f-akadTime');
  d.venue.resepsi = d.venue.resepsi || {}; if (v('f-resepsiTime') !== undefined) d.venue.resepsi.time = v('f-resepsiTime');

  d.doa = d.doa || {};
  if (v('f-doaArabic') !== undefined) d.doa.arabic = v('f-doaArabic');
  if (v('f-doaLatin') !== undefined) d.doa.latin = v('f-doaLatin');
  if (v('f-doaArti') !== undefined) d.doa.arti = v('f-doaArti');

  d.vows = d.vows || {};
  if (v('f-vowGroom') !== undefined) d.vows.groom = v('f-vowGroom');
  if (v('f-vowBride') !== undefined) d.vows.bride = v('f-vowBride');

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
      if (res.ok) { toast('✅ Tersimpan!', 0); CURRENT_DATA = d; }
      else { toast('❌ ' + (res.error || 'Gagal'), 1); }
      if (btn) { btn.disabled = false; btn.textContent = 'Simpan'; }
    }).catch(function(e) {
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

    /* Show preview locally */
    var reader = new FileReader();
    reader.onload = function(ev) {
      /* Find all buttons with this targetFile, show preview */
      var btns = document.querySelectorAll('button[data-target="' + targetFile + '"]');
      btns.forEach(function(btn) {
        var parent = btn.parentElement;
        var oldPreview = parent.querySelector('.upload-preview');
        if (oldPreview) oldPreview.remove();

        var preview = document.createElement('div');
        preview.className = 'upload-preview';
        preview.style.cssText = 'margin-top:10px;padding:10px;background:rgba(74,222,128,0.1);border:2px solid #4ade80;border-radius:10px;display:flex;gap:10px;align-items:center;';
        preview.innerHTML = '<img src="' + ev.target.result + '" style="width:60px;height:60px;object-fit:cover;border-radius:8px;"><div style="flex:1;color:#4ade80;font-weight:700;font-size:.85rem;">✅ ' + targetFile + '<br><small style="opacity:0.7">Sedang di-upload...</small></div>';
        parent.appendChild(preview);
      });
    };
    reader.readAsDataURL(file);

    toast('⏳ Meng-upload ' + targetFile + '...', 0);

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
        toast('✅ ' + targetFile + ' BERHASIL DI-UPLOAD!', 0);
        /* Update preview jadi sukses */
        var previews = document.querySelectorAll('.upload-preview');
        previews.forEach(function(p) {
          if (p.textContent.indexOf(targetFile) !== -1) {
            p.style.background = 'rgba(74,222,128,0.2)';
            p.querySelector('div').innerHTML = '✅ ' + targetFile + '<br><small style="opacity:0.7">Sukses ke-upload!</small>';
            setTimeout(function() { p.style.opacity = '0.5'; }, 2000);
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
        if (data.ok) toast('✅ ' + targetFile + ' berhasil!', 0);
        else toast('❌ ' + (data.error || 'Gagal'), 1);
      }).catch(function(err) { toast('❌ ' + err.message, 1); });
  };
  input.click();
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
      else toast('❌ ' + (data.error || 'Gagal'), 1);
    }).catch(function(err) { toast('❌ ' + err.message, 1); });
}

/* ═══ PREVIEW, NEW, DELETE ═══ */
function openPreview() {
  if (!CURRENT_SLUG) return;
  var url = getPreviewUrl({ slug: CURRENT_SLUG, type: CURRENT_SLUG.indexOf('klien/') === 0 ? 'klien' : 'premium', path: '' });
  window.open(url, '_blank');
}
function openNewClientModal() { var m = document.getElementById('newClientModal'); if (m) m.style.display = 'flex'; }
function closeNewClientModal() { var m = document.getElementById('newClientModal'); if (m) m.style.display = 'none'; }
function createNewClient() {
  var slug = document.getElementById('nc-slug').value.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
  var template = document.getElementById('nc-template').value;
  var groom = document.getElementById('nc-groom').value.trim();
  var bride = document.getElementById('nc-bride').value.trim();
  if (!slug || !groom || !bride) { toast('Isi semua field', 1); return; }
  var btn = document.getElementById('nc-submit');
  if (btn) { btn.disabled = true; btn.textContent = 'Membuat...'; }
  fetch(API + '/invitations/create', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + TOKEN }, body: JSON.stringify({ slug: slug, template: template, groomName: groom, brideName: bride }) })
    .then(function(r) { return r.json(); })
    .then(function(d) {
      if (d.ok) { toast('✅ Klien ' + slug + ' dibuat!', 0); closeNewClientModal(); document.getElementById('nc-slug').value = ''; document.getElementById('nc-groom').value = ''; document.getElementById('nc-bride').value = ''; loadList(); }
      else toast('❌ ' + (d.error || 'Gagal'), 1);
      if (btn) { btn.disabled = false; btn.textContent = 'Bikin Klien Baru'; }
    }).catch(function(e) { toast('❌ ' + e.message, 1); if (btn) { btn.disabled = false; btn.textContent = 'Bikin Klien Baru'; } });
}
function deleteClient(slug) {
  if (!confirm('Hapus klien ' + slug + '? Backup otomatis.')) return;
  fetch(API + '/invitations/delete', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + TOKEN }, body: JSON.stringify({ slug: slug }) })
    .then(function(r) { return r.json(); })
    .then(function(d) {
      if (d.ok) { toast('✅ Klien dihapus', 0); backToList(); }
      else toast('❌ ' + (d.error || 'Gagal'), 1);
    }).catch(function(e) { toast('❌ ' + e.message, 1); });
}

document.addEventListener('DOMContentLoaded', function() {
  if (TOKEN) showApp();
  else { var login = document.getElementById('loginScreen'); if (login) login.style.display = 'flex'; }
});

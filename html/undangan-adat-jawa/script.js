/* ZANA PLATINUM — Rebuild 2026 */
(function(){
'use strict';
const D = window.WEDDING_DATA || {};

function showScene(id){
  document.querySelectorAll('.scene').forEach(s => s.classList.remove('active'));
  const el = document.getElementById(id);
  if (el) el.classList.add('active');
}

/* SCENE 0 — LOADING GONG */
(function initLoading(){
  const progress = document.getElementById('gongProgress');
  const percent = document.getElementById('gongPercent');
  const CIRC = 628;
  if (!progress || !percent) {
    setTimeout(() => showScene('scene1'), 300);
    return;
  }
  let prog = 0;
  const interval = setInterval(() => {
    prog += 1.2;
    if (prog >= 100) { prog = 100; clearInterval(interval); }
    progress.style.strokeDashoffset = CIRC * (1 - prog / 100);
    percent.textContent = Math.round(prog);
  }, 35);
  setTimeout(() => {
    progress.style.strokeDashoffset = 0;
    percent.textContent = '100';
    setTimeout(() => showScene('scene1'), 600);
  }, 3200);
  const sparkleBox = document.getElementById('scene0Sparkles');
  if (sparkleBox) {
    const CHARS = ['✦','◆','✧','❖'];
    function spawn() {
      const s = document.createElement('span');
      s.textContent = CHARS[Math.floor(Math.random()*CHARS.length)];
      s.style.left = (Math.random()*100)+'%';
      s.style.bottom = '-20px';
      s.style.fontSize = (10+Math.random()*10)+'px';
      s.style.animationDuration = (3+Math.random()*3)+'s';
      sparkleBox.appendChild(s);
      setTimeout(()=>s.remove(), 7000);
    }
    for (let i = 0; i < 6; i++) setTimeout(spawn, i*400);
    setInterval(()=>{ if(!document.hidden) spawn(); }, 1200);
  }

  // Melati gugur di scene 0
  const melatiBox = document.getElementById('scene0Melati');
  if (melatiBox) {
    const MELATI = ['❀','✿','❁','✾','✽'];
    function spawnMelati() {
      const s = document.createElement('span');
      s.textContent = MELATI[Math.floor(Math.random()*MELATI.length)];
      s.style.left = (Math.random()*100)+'%';
      s.style.fontSize = (12+Math.random()*8)+'px';
      s.style.animationDuration = (5+Math.random()*4)+'s';
      s.style.animationDelay = (Math.random()*1)+'s';
      melatiBox.appendChild(s);
      setTimeout(()=>s.remove(), 10000);
    }
    for (let i = 0; i < 8; i++) setTimeout(spawnMelati, i*350);
    setInterval(()=>{ if(!document.hidden) spawnMelati(); }, 900);
  }
})();

/* SCENE 1 → 2 (VIDEO + SUARA) */
window.playVideo = function(){
  showScene('scene2');
  const v = document.getElementById('preVideo');
  const bar = document.getElementById('barFill');
  const pct = document.getElementById('percentText');
  if (!v) { skipToContent(); return; }
  v.muted = false;
  v.volume = 1.0;
  v.currentTime = 0;
  v.play().catch(e => {
    v.muted = true;
    v.play().catch(() => skipToContent());
  });
  let progress = 0;
  const interval = setInterval(() => {
    progress += 1;
    if (progress >= 100) { progress = 100; clearInterval(interval); }
    if (bar) bar.style.width = progress + '%';
    if (pct) pct.textContent = progress + '%';
  }, 100);
  v.addEventListener('ended', () => {
    clearInterval(interval);
    if (bar) bar.style.width = '100%';
    if (pct) pct.textContent = '100%';
    setTimeout(skipToContent, 400);
  }, { once: true });
  setTimeout(() => {
    if (document.getElementById('scene2').classList.contains('active')) {
      clearInterval(interval);
      skipToContent();
    }
  }, 11500);
};

function skipToContent(){
  showScene('scene3');
  document.body.classList.remove('lock');
  document.body.classList.add('content-ready');
  const scene3 = document.getElementById('scene3');
  if (scene3) scene3.scrollTop = 0;
  startMusic();
  initAllSections();
}

/* MUSIC */
let isPlaying = false;
const musicEl = document.getElementById('bg-music');
function startMusic(){
  if (!musicEl) return;
  musicEl.volume = 0;
  musicEl.play().then(() => {
    isPlaying = true;
    const icon = document.getElementById('music-icon');
    if (icon) icon.parentElement.classList.add('spinning');
    let vol = 0;
    const fade = setInterval(() => {
      vol += 0.04;
      if (vol >= 0.7) { vol = 0.7; clearInterval(fade); }
      musicEl.volume = vol;
    }, 100);
  }).catch(e => console.log('Autoplay blocked'));
}
window.toggleMusic = function(){
  if (!musicEl) return;
  const icon = document.getElementById('music-icon');
  if (isPlaying) {
    musicEl.pause();
    if (icon) icon.parentElement.classList.remove('spinning');
    isPlaying = false;
  } else {
    musicEl.play().then(() => {
      if (icon) icon.parentElement.classList.add('spinning');
      isPlaying = true;
    });
  }
};

/* GUEST NAME */
(function initGuest(){
  const params = new URLSearchParams(window.location.search);
  const tamu = params.get('to') || params.get('dear') || params.get('kepada');
  if (!tamu) return;
  const name = decodeURIComponent(tamu.replace(/\+/g, ' '));
  document.querySelectorAll('#guestName, #qr-guest-name').forEach(el => el.textContent = name);
})();

let sectionsInited = false;
function initAllSections(){
  if (sectionsInited) return;
  sectionsInited = true;
  initScrollProgress();
  initScrollSpy();
  initRevealObserver();
  initCountdown();
  // Render rundown/love/gift dari engine.js (jangan double)
  // initRundown();
  // initLoveStory();
  initGallery();
  initLightbox();
  initRSVP();
  // initGift();  // engine yang render
  initQRCheckIn();
  initShare();
  initHeroSparkles();
  initClosingSparkles();
  console.log('%c✅ Script.js init done (engine handles render)', 'color:#4ade80;font-weight:bold;');
}

/* SCROLL PROGRESS */
function initScrollProgress(){
  const bar = document.getElementById('scroll-progress-bar');
  const sideBar = document.getElementById('scroll-side-bar');
  if (!bar && !sideBar) return;
  window.addEventListener('scroll', () => {
    const h = document.documentElement;
    const s = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
    if (bar) bar.style.width = s + '%';
    if (sideBar) sideBar.style.height = s + '%';
  });

  // Bunga gugur pas scroll
  let lastFlower = 0;
  window.addEventListener('scroll', () => {
    const now = Date.now();
    if (now - lastFlower < 1500) return;
    if (Math.random() > 0.4) return;
    lastFlower = now;
    const flower = document.createElement('div');
    flower.className = 'scroll-flower';
    const chars = ['❀','✿','❁','✾','✽'];
    flower.textContent = chars[Math.floor(Math.random()*chars.length)];
    flower.style.left = (Math.random()*100) + 'vw';
    flower.style.color = Math.random() > 0.5 ? '#e8b4a0' : '#f4d58d';
    flower.style.animationDuration = (6 + Math.random()*3) + 's';
    document.body.appendChild(flower);
    setTimeout(() => flower.remove(), 10000);
  });
}

/* SCROLL SPY */
function initScrollSpy(){
  const sections = document.querySelectorAll('section[id]');
  const dots = document.querySelectorAll('.side-dot');
  const bns = document.querySelectorAll('.bn-item');
  if (!sections.length) return;
  window.addEventListener('scroll', () => {
    let current = '';
    const scrollY = window.scrollY + 300;
    sections.forEach(sec => {
      if (scrollY >= sec.offsetTop && scrollY < sec.offsetTop + sec.offsetHeight) current = sec.id;
    });
    dots.forEach(d => d.classList.toggle('active', d.dataset.section === current));
    bns.forEach(d => d.classList.toggle('active', d.dataset.section === current));
  });
  [...dots, ...bns].forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      e.preventDefault();
      const t = document.querySelector(href);
      if (t) t.scrollIntoView({ behavior:'smooth', block:'start' });
    });
  });
}

/* REVEAL */
function initRevealObserver(){
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('active'); });
  }, { threshold:0.12, rootMargin:'0px 0px -60px 0px' });
  document.querySelectorAll('.reveal-item, .love-item').forEach(el => obs.observe(el));
}

/* COUNTDOWN */
function initCountdown(){
  const target = new Date((D.wedding && D.wedding.dateISO) || '2027-06-20T09:00:00').getTime();
  if (isNaN(target)) return;
  const els = {
    d: document.getElementById('cd-days'),
    h: document.getElementById('cd-hours'),
    m: document.getElementById('cd-mins'),
    s: document.getElementById('cd-secs')
  };
  if (!els.d) return;
  const pad = n => String(n).padStart(2, '0');
  function tick(){
    const diff = target - Date.now();
    if (diff <= 0) {
      if (els.d) els.d.textContent = '00';
      if (els.h) els.h.textContent = '00';
      if (els.m) els.m.textContent = '00';
      if (els.s) els.s.textContent = '00';
      return;
    }
    if (els.d) els.d.textContent = pad(Math.floor(diff / 86400000));
    if (els.h) els.h.textContent = pad(Math.floor((diff % 86400000) / 3600000));
    if (els.m) els.m.textContent = pad(Math.floor((diff % 3600000) / 60000));
    if (els.s) els.s.textContent = pad(Math.floor((diff % 60000) / 1000));
  }
  tick();
  setInterval(tick, 1000);
}

/* RUNDOWN */
function initRundown(){
  const c = document.getElementById('rundown-list');
  if (!c || !D.rundown || !D.rundown.length) return;
  c.innerHTML = D.rundown.map(r => {
    const f = r.featured ? 'featured' : '';
    const dc = r.featured ? 'gold' : '';
    const badge = r.badge ? '<span class="rundown-badge">' + r.badge + '</span>' : '';
    return '<div class="rundown-item reveal-item"><div class="rundown-time"><span class="time-start">' + (r.timeStart||'') + '</span><span class="time-end">' + (r.timeEnd||'') + '</span></div><div class="rundown-dot ' + dc + '"><i class="' + (r.icon||'fas fa-circle') + '"></i></div><div class="rundown-content ' + f + '">' + badge + '<h3>' + (r.title||'') + '</h3><p>' + (r.desc||'') + '</p></div></div>';
  }).join('');
}

/* LOVE STORY */
function initLoveStory(){
  const c = document.getElementById('love-spiral');
  if (!c || !D.loveStory || !D.loveStory.length) return;
  c.innerHTML = D.loveStory.map((s, i) =>
    '<article class="love-item reveal-item"><div class="love-photo"><img src="' + (s.photo||'gallery-1.jpg') + '" alt=""><div class="love-frame"></div><span class="love-num">' + String(i+1).padStart(2,'0') + '</span></div><div class="love-text"><span class="love-year">' + (s.year||'') + '</span><h3>' + (s.title||'') + '</h3><p>' + (s.desc||'') + '</p></div></article>'
  ).join('');
}

/* SPARKLES */
function initHeroSparkles(){
  const box = document.getElementById('heroSparkles');
  if (!box) return;
  const CHARS = ['✦','◆','✧','❖'];
  function spawn(){
    const s = document.createElement('span');
    s.textContent = CHARS[Math.floor(Math.random()*CHARS.length)];
    s.style.left = (Math.random()*100)+'%';
    s.style.bottom = '-20px';
    s.style.fontSize = (10+Math.random()*12)+'px';
    s.style.animationDuration = (5+Math.random()*4)+'s';
    box.appendChild(s);
    setTimeout(()=>s.remove(), 10000);
  }
  for (let i = 0; i < 8; i++) setTimeout(spawn, i*400);
  setInterval(()=>{ if(!document.hidden) spawn(); }, 1000);
}

function initClosingSparkles(){
  const box = document.getElementById('closing-sparkles');
  if (!box) return;
  const CHARS = ['✦','◆','✧','❖','✶'];
  for (let i = 0; i < 30; i++) {
    const s = document.createElement('span');
    s.textContent = CHARS[Math.floor(Math.random()*CHARS.length)];
    s.style.left = Math.random()*100+'%';
    s.style.top = Math.random()*100+'%';
    s.style.animationDelay = Math.random()*4+'s';
    s.style.animationDuration = (3+Math.random()*2)+'s';
    s.style.fontSize = (10+Math.random()*14)+'px';
    box.appendChild(s);
  }
}

/* TOAST */
let toastTimer;
window.showToast = function(msg){
  const toast = document.getElementById('toast');
  const msgEl = document.getElementById('toast-msg');
  if (!toast || !msgEl) return;
  msgEl.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
};

/* GALLERY COVERFLOW */
let galleryImages = [];
let currentIndex = 0;
let cfItems = [];

function initGallery(){
  const stage = document.getElementById('gallery-coverflow');
  if (!stage || !D.gallery || !D.gallery.length) return;
  galleryImages = D.gallery.map((g, i) => ({ src:g.src, caption:g.caption||('0'+(i+1)), alt:'Foto '+(i+1) }));
  stage.innerHTML = galleryImages.map((img, i) =>
    '<figure class="cover-item" data-index="' + i + '"><img src="' + img.src + '" alt="' + img.alt + '" loading="lazy"><figcaption>' + img.caption + '</figcaption></figure>'
  ).join('');
  cfItems = Array.from(stage.querySelectorAll('.cover-item'));
  cfItems.forEach((el, i) => {
    el.addEventListener('click', () => {
      if (i === currentIndex) openLightbox(i);
      else { currentIndex = i; layoutCoverflow(); }
    });
  });
  setTimeout(layoutCoverflow, 100);
  setTimeout(layoutCoverflow, 500);
  let tX=0, tY=0, swiped=false;
  stage.addEventListener('touchstart', e => { tX=e.touches[0].clientX; tY=e.touches[0].clientY; swiped=false; }, { passive:true });
  stage.addEventListener('touchmove', e => {
    if (swiped) return;
    const dx = Math.abs(e.touches[0].clientX - tX);
    const dy = Math.abs(e.touches[0].clientY - tY);
    if (dx > 40 && dx > dy) swiped = true;
  }, { passive:true });
  stage.addEventListener('touchend', e => {
    if (!swiped) return;
    const diff = e.changedTouches[0].clientX - tX;
    if (diff > 50) coverflowNav(-1);
    else if (diff < -50) coverflowNav(1);
  }, { passive:true });
}

function layoutCoverflow(){
  if (!cfItems.length) return;
  const total = cfItems.length;
  cfItems.forEach((el, i) => {
    let offset = i - currentIndex;
    if (offset > total/2) offset -= total;
    if (offset < -total/2) offset += total;
    const abs = Math.abs(offset);
    const sign = offset < 0 ? -1 : 1;
    const x = offset * 130;
    const scale = Math.max(0.55, 1 - abs * 0.18);
    const rotateY = sign * Math.min(60, abs * 22);
    const z = -abs * 180;
    const opacity = Math.max(0.3, 1 - abs * 0.22);
    el.setAttribute('style', 'transform:translateX(' + x + 'px) translateZ(' + z + 'px) rotateY(' + rotateY + 'deg) scale(' + scale + ');opacity:' + opacity + ';z-index:' + (100-abs) + ';position:absolute;');
    el.classList.toggle('center', offset === 0);
  });
}

window.coverflowNav = function(dir){
  if (!cfItems.length) return;
  currentIndex = (currentIndex + dir + cfItems.length) % cfItems.length;
  layoutCoverflow();
};

/* LIGHTBOX */
function initLightbox(){
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  const total = document.getElementById('lb-total');
  if (total) total.textContent = galleryImages.length;
  const thumbs = document.getElementById('lb-thumbs');
  if (thumbs) {
    thumbs.innerHTML = galleryImages.map((img, i) =>
      '<div class="lb-thumb" data-index="' + i + '" onclick="goToImage(' + i + ')"><img src="' + img.src + '" alt=""></div>'
    ).join('');
  }
  const bd = lb.querySelector('.lightbox-backdrop');
  if (bd) bd.addEventListener('click', closeLightbox);
}

window.openLightbox = function(i){
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  currentIndex = i || 0;
  updateLightbox();
  lb.classList.add('active');
  document.body.style.overflow = 'hidden';
};
window.closeLightbox = function(){
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  lb.classList.remove('active');
  document.body.style.overflow = '';
};
window.nextImage = function(){ currentIndex = (currentIndex+1)%galleryImages.length; updateLightbox(); };
window.prevImage = function(){ currentIndex = (currentIndex-1+galleryImages.length)%galleryImages.length; updateLightbox(); };
window.goToImage = function(i){ currentIndex = i; updateLightbox(); };
function updateLightbox(){
  const img = document.getElementById('lightbox-img');
  const cur = document.getElementById('lb-current');
  if (img && galleryImages[currentIndex]) img.src = galleryImages[currentIndex].src;
  if (cur) cur.textContent = currentIndex + 1;
  document.querySelectorAll('.lb-thumb').forEach((t, i) => t.classList.toggle('active', i === currentIndex));
}

/* RSVP */
function initRSVP(){
  const listEl = document.getElementById('guest-list');
  if (!listEl) return;
  const slug = D.slug || 'adat-jawa';
  const KEY = 'zana_guests_' + slug;
  const USE_FB = typeof firebase !== 'undefined' && typeof db !== 'undefined';

  function esc(s){ return String(s||'').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }
  function timeAgo(ts){
    if (!ts) return 'Baru saja';
    const d = Math.floor((Date.now() - ts) / 1000);
    if (d < 60) return 'Baru saja';
    if (d < 3600) return Math.floor(d/60) + ' menit lalu';
    if (d < 86400) return Math.floor(d/3600) + ' jam lalu';
    if (d < 604800) return Math.floor(d/86400) + ' hari lalu';
    return new Date(ts).toLocaleDateString('id-ID');
  }
  function render(guests){
    let h=0, t=0, r=0;
    guests.forEach(g => {
      if (g.attendance === 'hadir') h++;
      else if (g.attendance === 'tidak-hadir') t++;
      else r++;
    });
    const sH = document.getElementById('stat-hadir');
    const sT = document.getElementById('stat-tidak');
    const sR = document.getElementById('stat-ragu');
    if (sH) sH.textContent = h;
    if (sT) sT.textContent = t;
    if (sR) sR.textContent = r;
    if (!guests.length) {
      listEl.innerHTML = '<div class="guest-loading"><i class="fas fa-gem"></i> Belum ada ucapan</div>';
      return;
    }
    listEl.innerHTML = guests.map(g => {
      const init = (g.name||'?').charAt(0).toUpperCase();
      const label = { 'hadir':'Hadir','tidak-hadir':'Tidak Hadir','ragu':'Ragu' }[g.attendance] || '';
      return '<div class="guest-item"><div class="guest-avatar">' + esc(init) + '</div><div class="guest-body"><div class="guest-header"><strong>' + esc(g.name||'Anonim') + '</strong><span class="guest-badge ' + (g.attendance||'') + '">' + label + '</span></div><p class="guest-msg">' + esc(g.message||'') + '</p><small class="guest-time">' + timeAgo(g.timestamp) + '</small></div></div>';
    }).join('');
  }
  try {
    const local = JSON.parse(localStorage.getItem(KEY) || '[]');
    render(local.sort((a,b) => b.timestamp - a.timestamp));
  } catch(e) {}
  if (USE_FB) {
    try {
      db.ref('guests_' + slug).on('value', snap => {
        const data = snap.val() || {};
        const guests = Object.values(data).sort((a,b) => b.timestamp - a.timestamp);
        let localG = [];
        try { localG = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch(e) {}
        const seen = new Set();
        const merged = [];
        [...guests, ...localG].forEach(g => {
          const k = g.timestamp + '|' + g.name;
          if (!seen.has(k)) { seen.add(k); merged.push(g); }
        });
        merged.sort((a,b) => b.timestamp - a.timestamp);
        render(merged);
      }, err => console.warn('FB err:', err));
    } catch(e) {}
  }
  window.submitGuest = function(e){
    e.preventDefault();
    const btn = document.getElementById('btn-submit-guest');
    const nameEl = document.getElementById('g-name');
    const msgEl = document.getElementById('g-message');
    const attEl = document.querySelector('input[name="attendance"]:checked');
    if (!nameEl || !msgEl || !attEl) return;
    const data = { name:nameEl.value.trim(), message:msgEl.value.trim(), attendance:attEl.value, timestamp:Date.now() };
    if (!data.name || !data.message) { showToast('⚠️ Nama & ucapan wajib'); return; }
    if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Mengirim...'; }
    function saveLocal(d){
      try {
        const local = JSON.parse(localStorage.getItem(KEY) || '[]');
        local.push(d);
        localStorage.setItem(KEY, JSON.stringify(local));
        render(local.sort((a,b) => b.timestamp - a.timestamp));
      } catch(e) {}
    }
    function finish(){
      showToast('💎 Terima kasih');
      if (e.target && e.target.reset) e.target.reset();
      const cc = document.getElementById('char-count');
      if (cc) cc.textContent = '0';
      if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-paper-plane"></i> Kirim Ucapan'; }
    }
    if (USE_FB) {
      let done = false;
      const to = setTimeout(() => { if (!done) { saveLocal(data); finish(); } }, 3000);
      try {
        db.ref('guests_' + slug).push(data).then(() => { done = true; clearTimeout(to); finish(); })
          .catch(() => { done = true; clearTimeout(to); saveLocal(data); finish(); });
      } catch(e) { clearTimeout(to); saveLocal(data); finish(); }
    } else { saveLocal(data); finish(); }
  };
  const msgInput = document.getElementById('g-message');
  if (msgInput) {
    msgInput.addEventListener('input', () => {
      const c = document.getElementById('char-count');
      if (c) c.textContent = msgInput.value.length;
    });
  }
}

/* GIFT */
function initGift(){
  const container = document.getElementById('gift-banks');
  if (!container || !D.gift || !D.gift.banks || !D.gift.banks.length) return;
  container.innerHTML = D.gift.banks.map(b =>
    '<div class="gift-card reveal-item"><div class="gift-card-bg"></div><div class="gift-card-shine"></div><div class="gift-card-content"><div class="gift-card-header"><span>' + (b.bankName||'') + '</span><i class="fas fa-gem"></i></div><div class="gift-card-chip"><div class="chip-line"></div><div class="chip-line"></div><div class="chip-line"></div></div><p class="gift-card-number">' + (b.number||'') + '</p><p class="gift-card-owner">a.n. ' + (b.owner||'') + '</p><button class="gift-card-btn" onclick="copyRekening(\'' + b.number + '\', this)"><i class="far fa-copy"></i> Salin No. Rekening</button></div></div>'
  ).join('');
}
window.copyRekening = function(text, btn){
  navigator.clipboard.writeText(text).then(() => {
    const orig = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-check"></i> Tersalin!';
    showToast('💎 Berhasil disalin');
    setTimeout(() => { btn.innerHTML = orig; }, 2000);
  }).catch(() => showToast('Gagal menyalin'));
};
window.copyAlamat = function(btn){
  const el = document.querySelector('[data-bind="gift.address.address"]');
  if (el) window.copyRekening(el.textContent.trim(), btn);
};

/* QR CHECK-IN */
function initQRCheckIn(){
  const qrEl = document.getElementById('qrcode');
  if (!qrEl) return;
  if (typeof QRCode === 'undefined') {
    qrEl.innerHTML = '<p style="font-size:0.7rem;color:#8b5a2b;text-align:center;padding:20px;">QR library gagal dimuat</p>';
    return;
  }
  const params = new URLSearchParams(window.location.search);
  const tamu = params.get('to') || params.get('dear') || params.get('kepada');
  const guestName = tamu ? decodeURIComponent(tamu.replace(/\+/g, ' ')) : 'Tamu Undangan';
  const gN = document.getElementById('qr-guest-name');
  if (gN) gN.textContent = guestName;
  let hash = 0;
  const str = guestName + '|' + (D.slug||'zana') + '|' + (D.wedding && D.wedding.dateISO || '');
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash = hash & hash;
  }
  const token = 'ZNA-' + Math.abs(hash).toString(36).toUpperCase().padStart(8,'0').slice(0,8);
  const tEl = document.getElementById('qr-token');
  if (tEl) tEl.textContent = token;
  const qrData = JSON.stringify({ n:guestName, t:token, s:D.slug, e:'platinum' });
  qrEl.innerHTML = '';
  try {
    new QRCode(qrEl, {
      text:qrData, width:188, height:188,
      colorDark:'#3d2415', colorLight:'#ffffff',
      correctLevel:QRCode.CorrectLevel.H
    });
  } catch(e) { console.warn('QR err:', e); }
}

/* SHARE */
function initShare(){
  window.shareWhatsApp = function(){
    const url = window.location.href;
    const g = (D.groom && D.groom.name) || '';
    const b = (D.bride && D.bride.name) || '';
    const text = "Assalamu'alaikum, kami mengundang Anda ke pernikahan " + g + " & " + b + ".\n\n" + url;
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
  };
  window.copyLink = function(){
    navigator.clipboard.writeText(window.location.href).then(() => showToast('🔗 Link disalin')).catch(() => showToast('Gagal'));
  };
  window.shareNative = function(){
    if (navigator.share) {
      navigator.share({ title:'Undangan', text:'Undangan Pernikahan Adat Jawa', url:window.location.href }).catch(() => {});
    } else { window.copyLink(); }
  };
}

/* SAVE TO CALENDAR */
window.saveToCalendar = function(){
  const w = D.wedding || {};
  const v = D.venue || {};
  const date = new Date(w.dateISO || '2027-06-20T09:00:00');
  const start = date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const end = new Date(date.getTime() + 5*60*60*1000).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const g = (D.groom && D.groom.name) || '';
  const b = (D.bride && D.bride.name) || '';
  const ics = 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//ZANA//ID\r\nBEGIN:VEVENT\r\nUID:' + Date.now() + '@zana\r\nDTSTAMP:' + start + '\r\nDTSTART:' + start + '\r\nDTEND:' + end + '\r\nSUMMARY:Pernikahan ' + g + ' & ' + b + '\r\nLOCATION:' + (v.name||'') + '\r\nEND:VEVENT\r\nEND:VCALENDAR';
  const blob = new Blob([ics], { type:'text/calendar' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'wedding.ics';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('📅 Disimpan ke kalender');
};


/* ═══ PARALLAX SCROLL 3D — Card Depth ═══ */
(function initParallax(){
  let ticking = false;
  function update(){
    const cards = document.querySelectorAll('.section-inner, .rundown-item, .love-item, .mempelai-card, .acara-card');
    const vh = window.innerHeight;
    cards.forEach(card => {
      const rect = card.getBoundingClientRect();
      const progress = (vh - rect.top) / (vh + rect.height);
      if (progress < -0.2 || progress > 1.2) return;
      const p = Math.max(-0.3, Math.min(1.3, progress));
      const ty = (p - 0.5) * 20;
      const rotateX = (p - 0.5) * 3;
      card.style.transform = 'translateY(' + ty + 'px) rotateX(' + rotateX + 'deg)';
    });
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive:true });
  setTimeout(update, 500);
  console.log('%c🎭 Parallax 3D aktif', 'color:#c9a961;font-weight:bold;font-style:italic;');
})();

})();

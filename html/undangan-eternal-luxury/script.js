/* =====================================================
   ETERNAL LUXURY — Premium Wedding Invitation
   Script v1.0 — ZANA Invitation
   ===================================================== */

/* =====================================================
   PRELOADER
   ===================================================== */
window.addEventListener('load', () => {
  const bar = document.getElementById('preloader-progress');
  const preloader = document.getElementById('preloader');
  if (!bar || !preloader) return;

  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.random() * 12 + 4;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      setTimeout(() => {
        preloader.classList.add('hide');
        document.body.style.overflow = '';
        setTimeout(initAfterPreloader, 400);
      }, 500);
    }
    bar.style.width = progress + '%';
  }, 130);
});

function initAfterPreloader() {
  const hero = document.querySelector('.hero-full');
  if (hero) hero.classList.add('active');
}

/* =====================================================
   INIT ON DOM READY
   ===================================================== */
document.addEventListener('DOMContentLoaded', () => {
  document.body.style.overflow = 'hidden';

  // Guest name from URL
  const params = new URLSearchParams(window.location.search);
  const tamu = params.get('to') || params.get('dear') || params.get('kepada');
  if (tamu) {
    const name = decodeURIComponent(tamu.replace(/\+/g, ' '));
    const coverGuest = document.getElementById('cover-guest-name');
    if (coverGuest) coverGuest.innerText = name;
  }

  // Char counter
  const msgInput = document.getElementById('g-message');
  if (msgInput) {
    msgInput.addEventListener('input', () => {
      const c = document.getElementById('char-count');
      if (c) c.innerText = msgInput.value.length;
    });
  }

  initDiamondSparkle();
  initHeroSparkles();
  initClosingSparkles();
  initScrollObserver();
  initScrollSpy();
  initScrollProgress();
  initParallax();
  loadGuestBook();
  // startCountdown(); // DISABLED — pakai countdown-fix.js
  initGallery();
  initAnniversary();
  initSparkleFall();
});

/* =====================================================
   DIAMOND SPARKLE CANVAS (Cover)
   ===================================================== */
function initDiamondSparkle() {
  const canvas = document.getElementById('diamond-sparkle');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let w, h;
  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const SPARKLE_COUNT = 40;
  const COLORS = ['#d4af37', '#f4d58d', '#e8e8e8', '#fafafa'];

  function drawDiamond(ctx, x, y, size, rotation, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.shadowBlur = 15;
    ctx.shadowColor = color;

    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.6, 0);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.6, 0);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  const sparkles = [];
  for (let i = 0; i < SPARKLE_COUNT; i++) {
    sparkles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      size: Math.random() * 4 + 2,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.02,
      vy: -Math.random() * 0.3 - 0.1,
      vx: (Math.random() - 0.5) * 0.2,
      alpha: Math.random() * 0.5 + 0.3,
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: Math.random() * 0.03 + 0.01,
      color: COLORS[Math.floor(Math.random() * COLORS.length)]
    });
  }

  function animate() {
    ctx.clearRect(0, 0, w, h);

    sparkles.forEach(s => {
      s.y += s.vy;
      s.x += s.vx;
      s.rotation += s.rotationSpeed;
      s.pulse += s.pulseSpeed;

      if (s.y < -20) {
        s.y = h + 20;
        s.x = Math.random() * w;
      }
      if (s.x < -20) s.x = w + 20;
      if (s.x > w + 20) s.x = -20;

      const alpha = s.alpha * (0.5 + 0.5 * Math.sin(s.pulse));
      drawDiamond(ctx, s.x, s.y, s.size, s.rotation, s.color, alpha);
    });

    requestAnimationFrame(animate);
  }
  animate();
}

/* =====================================================
   HERO SPARKLES (Static decorative)
   ===================================================== */
function initHeroSparkles() {
  const container = document.getElementById('hero-sparkles');
  if (!container) return;

  const COUNT = 25;
  const emojis = ['✦', '◆', '✧', '❖'];

  for (let i = 0; i < COUNT; i++) {
    const sparkle = document.createElement('span');
    sparkle.innerText = emojis[Math.floor(Math.random() * emojis.length)];
    sparkle.style.left = Math.random() * 100 + '%';
    sparkle.style.top = Math.random() * 100 + '%';
    sparkle.style.animationDelay = Math.random() * 4 + 's';
    sparkle.style.animationDuration = (3 + Math.random() * 2) + 's';
    sparkle.style.fontSize = (10 + Math.random() * 12) + 'px';
    container.appendChild(sparkle);
  }
}

/* =====================================================
   CLOSING SPARKLES
   ===================================================== */
function initClosingSparkles() {
  const container = document.getElementById('closing-sparkles');
  if (!container) return;

  const COUNT = 30;
  const emojis = ['✦', '◆', '✧', '❖', '✶'];

  for (let i = 0; i < COUNT; i++) {
    const sparkle = document.createElement('span');
    sparkle.innerText = emojis[Math.floor(Math.random() * emojis.length)];
    sparkle.style.left = Math.random() * 100 + '%';
    sparkle.style.top = Math.random() * 100 + '%';
    sparkle.style.animationDelay = Math.random() * 4 + 's';
    sparkle.style.animationDuration = (3 + Math.random() * 2) + 's';
    sparkle.style.fontSize = (10 + Math.random() * 14) + 'px';
    container.appendChild(sparkle);
  }
}

/* =====================================================
   ENVELOPE 3D FLIP
   ===================================================== */
function openEnvelope() {
  const wrap = document.getElementById('envelope-wrap');
  if (!wrap) return;
  if (wrap.classList.contains('opened')) return;

  if (navigator.vibrate) navigator.vibrate([30, 60, 80, 60, 30]);

  wrap.classList.add('opened');

  setTimeout(() => {
    showToast('💎 Amplop terbuka — tekan tombol untuk masuk');
  }, 1800);
}

/* =====================================================
   MUSIC
   ===================================================== */
let isPlaying = false;
const music = document.getElementById('bg-music');

function openInvitation() {
  const cover = document.getElementById('welcome-cover');
  if (!cover) return;

  cover.classList.add('slide-up');
  document.body.style.overflow = '';
  document.body.classList.add('invitation-open');

  if (music) {
    music.volume = 0;
    music.play().then(() => {
      const icon = document.getElementById('music-icon');
      if (icon) icon.parentElement.classList.add('spinning');
      isPlaying = true;

      let vol = 0;
      const fade = setInterval(() => {
        vol += 0.04;
        if (vol >= 0.8) { vol = 0.8; clearInterval(fade); }
        music.volume = vol;
      }, 100);
    }).catch(e => console.log('Autoplay blocked:', e));
  }

  setTimeout(() => {
    const hero = document.getElementById('hero');
    if (hero) hero.scrollIntoView({ behavior: 'smooth' });
  }, 400);

  setTimeout(() => {
    const hero = document.getElementById('hero');
    if (hero) hero.classList.add('active');
  }, 800);
}

function toggleMusic() {
  if (!music) return;
  const icon = document.getElementById('music-icon');
  if (isPlaying) {
    music.pause();
    if (icon) icon.parentElement.classList.remove('spinning');
    isPlaying = false;
  } else {
    music.play().then(() => {
      if (icon) icon.parentElement.classList.add('spinning');
      isPlaying = true;
    });
  }
}

/* =====================================================
   SCROLL OBSERVER
   ===================================================== */
function initScrollObserver() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.reveal-on-scroll, section').forEach(el => {
    observer.observe(el);
  });
}

/* =====================================================
   SCROLL SPY
   ===================================================== */
function initScrollSpy() {
  const sections = document.querySelectorAll('section[id], div[id="hero"]');
  const sideDots = document.querySelectorAll('.side-dot');
  const bottomItems = document.querySelectorAll('.bn-item');
  if (!sections.length) return;

  window.addEventListener('scroll', () => {
    let current = '';
    const scrollY = window.scrollY + 250;
    sections.forEach(sec => {
      if (scrollY >= sec.offsetTop && scrollY < sec.offsetTop + sec.offsetHeight) {
        current = sec.id;
      }
    });
    sideDots.forEach(dot => {
      dot.classList.toggle('active', dot.dataset.section === current);
    });
    bottomItems.forEach(item => {
      item.classList.toggle('active', item.getAttribute('href') === `#${current}`);
    });
  });

  [...sideDots, ...bottomItems].forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

/* =====================================================
   SCROLL PROGRESS
   ===================================================== */
function initScrollProgress() {
  const bar = document.getElementById('scroll-progress-bar');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const h = document.documentElement;
    const scrolled = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
    bar.style.width = scrolled + '%';
  });
}

/* =====================================================
   PARALLAX HERO
   ===================================================== */
function initParallax() {
  const heroBg = document.getElementById('hero-bg');
  if (!heroBg) return;
  window.addEventListener('scroll', () => {
    const scroll = window.scrollY;
    if (scroll < window.innerHeight) {
      heroBg.style.transform = `translateY(${scroll * 0.4}px) scale(1.1)`;
    }
  });
}

/* =====================================================
   COUNTDOWN — DIAMOND
   ===================================================== */
function startCountdown() {
  const target = new Date('August 8, 2026 09:00:00').getTime();
  const els = {
    d: document.getElementById('days'),
    h: document.getElementById('hours'),
    m: document.getElementById('minutes'),
    s: document.getElementById('seconds')
  };
  if (!els.d) return;

  const tick = () => {
    const diff = target - Date.now();
    if (diff <= 0) {
      if (els.d) els.d.innerText = '00';
      if (els.h) els.h.innerText = '00';
      if (els.m) els.m.innerText = '00';
      if (els.s) els.s.innerText = '00';
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    const update = (el, val) => {
      if (!el) return;
      const str = String(val).padStart(2, '0');
      if (el.innerText !== str) {
        el.innerText = str;
        const parent = el.parentElement;
        if (parent) {
          parent.classList.remove('tick');
          void parent.offsetWidth;
          parent.classList.add('tick');
        }
      }
    };
    update(els.d, d);
    update(els.h, h);
    update(els.m, m);
    update(els.s, s);
  };
  tick();
  setInterval(tick, 1000);
}

/* =====================================================
   SAVE TO CALENDAR
   ===================================================== */
function saveToCalendar() {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ZANA Invitation//Eternal Luxury//ID',
    'BEGIN:VEVENT',
    'UID:' + Date.now() + '@zana-eternal',
    'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z',
    'DTSTART:20260808T020000Z',
    'DTEND:20260808T070000Z',
    'SUMMARY:Pernikahan Fajar & Citra',
    'DESCRIPTION:Undangan Pernikahan Fajar & Citra — Eternal Luxury',
    'LOCATION:Gedung Graha Wisata Jl Raya TMII Ceger Cipayung Jakarta Timur',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'wedding-fajar-citra.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('📅 Undangan disimpan ke kalender');
}

/* =====================================================
   ANNIVERSARY COUNTER (Hidden until wedding day passed)
   ===================================================== */
function initAnniversary() {
  const weddingDate = new Date('2026-08-08T09:00:00').getTime();
  const now = Date.now();

  // Only show if wedding day has passed
  if (now < weddingDate) return;

  const section = document.getElementById('anniversary');
  if (section) section.style.display = 'block';

  const diff = now - weddingDate;
  const days = Math.floor(diff / 86400000);
  const years = Math.floor(days / 365);
  const remainingDays = days % 365;

  const yearsEl = document.getElementById('ann-years');
  const daysEl = document.getElementById('ann-days');
  if (yearsEl) yearsEl.innerText = years;
  if (daysEl) daysEl.innerText = remainingDays;
}

/* =====================================================
   COPY REKENING
   ===================================================== */
function copyRekening(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    const original = btn.innerHTML;
    btn.classList.add('copied');
    btn.innerHTML = '<i class="fas fa-check"></i> Berhasil Disalin!';
    showToast('💎 Berhasil disalin');
    setTimeout(() => {
      btn.classList.remove('copied');
      btn.innerHTML = original;
    }, 2200);
  }).catch(() => {
    showToast('Gagal menyalin, coba manual');
  });
}

/* =====================================================
   TOAST
   ===================================================== */
let toastTimer;
function showToast(msg) {
  const toast = document.getElementById('toast');
  const msgEl = document.getElementById('toast-msg');
  if (!toast || !msgEl) return;
  msgEl.innerText = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

/* =====================================================
   SPARKLE FALL (Random falling diamonds)
   ===================================================== */
function initSparkleFall() {
  function createSparkle() {
    const sparkle = document.createElement('div');
    sparkle.className = 'sparkle-fall';
    sparkle.innerText = ['✦', '◆', '✧', '❖'][Math.floor(Math.random() * 4)];
    sparkle.style.left = Math.random() * 100 + 'vw';
    sparkle.style.top = '-20px';
    sparkle.style.fontSize = (10 + Math.random() * 12) + 'px';
    sparkle.style.animationDuration = (2.5 + Math.random() * 1.5) + 's';
    document.body.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 4500);
  }

  // Randomly spawn sparkle
  setInterval(() => {
    if (Math.random() > 0.6) createSparkle();
  }, 2500);
}

/* =====================================================
   GUEST BOOK (Firebase)
   ===================================================== */
function loadGuestBook() {
  const listEl = document.getElementById('guest-list');
  if (!listEl) return;

  /* Helper: render guests */
  function renderGuests(guests) {
    let hadir = 0, tidak = 0, ragu = 0;
    guests.forEach(g => {
      if (g.attendance === 'hadir') hadir++;
      else if (g.attendance === 'tidak-hadir') tidak++;
      else ragu++;
    });
    const statH = document.getElementById('stat-hadir');
    const statT = document.getElementById('stat-tidak');
    const statR = document.getElementById('stat-ragu');
    if (statH) statH.innerText = hadir;
    if (statT) statT.innerText = tidak;
    if (statR) statR.innerText = ragu;

    if (guests.length === 0) {
      listEl.innerHTML = '<div class="guest-loading"><i class="fas fa-gem"></i> Belum ada ucapan. Jadilah yang pertama!</div>';
      return;
    }
    listEl.innerHTML = guests.map(g => `
      <div class="guest-item">
        <div class="guest-avatar">${escapeHtml((g.name || '?').charAt(0).toUpperCase())}</div>
        <div class="guest-body">
          <div class="guest-header">
            <strong>${escapeHtml(g.name || 'Anonim')}</strong>
            <span class="guest-badge ${g.attendance}">${attendanceLabel(g.attendance)}</span>
          </div>
          <p class="guest-msg">${escapeHtml(g.message || '')}</p>
          <small class="guest-time">${timeAgo(g.timestamp)}</small>
        </div>
      </div>
    `).join('');
  }

  /* STEP 1: Render dari localStorage DULU (instan) */
  try {
    const localGuests = JSON.parse(localStorage.getItem('zana_guests_' + ((window.WEDDING_DATA && window.WEDDING_DATA.slug) || 'default')) || '[]');
    renderGuests(localGuests.sort((a, b) => b.timestamp - a.timestamp));
  } catch(e) {
    console.warn('localStorage error:', e);
  }

  /* STEP 2: Coba Firebase — kalau resolve, overwrite */
  if (typeof db === 'undefined' || !db) {
    return;
  }

  let firebaseDone = false;
  const safetyTimeout = setTimeout(() => {
    if (firebaseDone) return;
    console.warn('Firebase slow, stay with localStorage');
  }, 5000);

  try {
    db.ref('guests_' + ((window.WEDDING_DATA && window.WEDDING_DATA.slug) || 'default')).on('value', snapshot => {
      firebaseDone = true;
      clearTimeout(safetyTimeout);
      const data = snapshot.val() || {};
      const guests = Object.values(data).sort((a, b) => b.timestamp - a.timestamp);
      /* Merge: gabung Firebase + localStorage (hilangkan duplikat by timestamp) */
      let localGuests = [];
      try { localGuests = JSON.parse(localStorage.getItem('zana_guests_' + ((window.WEDDING_DATA && window.WEDDING_DATA.slug) || 'default')) || '[]'); } catch(e) {}
      const seen = new Set();
      const merged = [];
      [...guests, ...localGuests].forEach(g => {
        const key = g.timestamp + '|' + g.name;
        if (!seen.has(key)) {
          seen.add(key);
          merged.push(g);
        }
      });
      merged.sort((a, b) => b.timestamp - a.timestamp);
      renderGuests(merged);
    }, (error) => {
      console.warn('Firebase error, stay with localStorage:', error);
    });
  } catch(e) {
    console.warn('Firebase exception:', e);
  }
}

function attendanceLabel(val) {
  return { 'hadir': 'Hadir', 'tidak-hadir': 'Tidak Hadir', 'ragu': 'Ragu' }[val] || '';
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function timeAgo(ts) {
  if (!ts) return 'Baru saja';
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 60) return 'Baru saja';
  if (diff < 3600) return Math.floor(diff / 60) + ' menit lalu';
  if (diff < 86400) return Math.floor(diff / 3600) + ' jam lalu';
  if (diff < 604800) return Math.floor(diff / 86400) + ' hari lalu';
  return new Date(ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function submitGuest(e) {
  e.preventDefault();
  const btn = document.getElementById('btn-submit-guest');
  const nameInput = document.getElementById('g-name');
  const msgInput = document.getElementById('g-message');
  const attInput = document.querySelector('input[name="attendance"]:checked');
  if (!nameInput || !msgInput || !attInput) return;

  const name = nameInput.value.trim();
  const msg = msgInput.value.trim();
  const att = attInput.value;
  if (!name || !msg || !att) return;

  if (typeof db === 'undefined') {
    showToast('Firebase belum terhubung');
    return;
  }

  btn.disabled = true;
  const originalHTML = btn.innerHTML;
  btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Mengirim...';

  var data = {
    name: name,
    message: msg,
    attendance: att,
    timestamp: Date.now()
  };
    var resolved = false;
    var safetyTimeout = setTimeout(function() {
      if (resolved) return;
      resolved = true;
      console.warn('Firebase timeout, use local');
      try { var guests = JSON.parse(localStorage.getItem('zana_guests_' + ((window.WEDDING_DATA && window.WEDDING_DATA.slug) || 'default')) || '[]'); guests.push(data); localStorage.setItem('zana_guests_' + ((window.WEDDING_DATA && window.WEDDING_DATA.slug) || 'default'), JSON.stringify(guests)); } catch(e) {}
      showToast('💎 Terima kasih atas ucapan Anda');
    e.target.reset();
    const cc = document.getElementById('char-count');
    if (cc) cc.innerText = '0';
    btn.disabled = false;
    btn.innerHTML = originalHTML;
    }, 3000);

    db.ref('guests_' + ((window.WEDDING_DATA && window.WEDDING_DATA.slug) || 'default')).push(data).then(function() {
      if (resolved) return;
      resolved = true;
      clearTimeout(safetyTimeout);
      showToast('💎 Terima kasih atas ucapan Anda');
    e.target.reset();
    const cc = document.getElementById('char-count');
    if (cc) cc.innerText = '0';
    btn.disabled = false;
    btn.innerHTML = originalHTML;
    }).catch(function(err) {
      if (resolved) return;
      resolved = true;
      clearTimeout(safetyTimeout);
      console.error(err);
      try { var guests = JSON.parse(localStorage.getItem('zana_guests_' + ((window.WEDDING_DATA && window.WEDDING_DATA.slug) || 'default')) || '[]'); guests.push(data); localStorage.setItem('zana_guests_' + ((window.WEDDING_DATA && window.WEDDING_DATA.slug) || 'default'), JSON.stringify(guests)); } catch(e) {}
      showToast('💎 Terima kasih atas ucapan Anda');
    e.target.reset();
    const cc = document.getElementById('char-count');
    if (cc) cc.innerText = '0';
    btn.disabled = false;
    btn.innerHTML = originalHTML;
    });
}

/* =====================================================
   SHARE
   ===================================================== */
function shareWhatsApp() {
  const url = window.location.href;
  const text = `Assalamu'alaikum, kami mengundang Anda ke pernikahan Fajar & Citra.\n\n${url}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
}

function copyLink() {
  navigator.clipboard.writeText(window.location.href).then(() => {
    showToast('🔗 Link undangan disalin');
  }).catch(() => {
    showToast('Gagal menyalin link');
  });
}

function shareNative() {
  if (navigator.share) {
    navigator.share({
      title: 'The Wedding of Fajar & Citra',
      text: 'Undangan Pernikahan Fajar & Citra — Eternal Luxury',
      url: window.location.href
    }).catch(() => {});
  } else {
    copyLink();
  }
}

/* =====================================================
   GALERI — FILM STRIP + LIGHTBOX
   ===================================================== */
let galleryImages = [];
let currentIndex = 0;
let touchStartX = 0;
let touchEndX = 0;

function initGallery() {
  const frames = document.querySelectorAll('#film-track .film-frame');
  if (!frames.length) return;
  galleryImages = [];

  frames.forEach((frame, index) => {
    const img = frame.querySelector('img');
    if (!img) return;
    galleryImages.push({
      src: img.getAttribute('src'),
      alt: img.getAttribute('alt') || `Foto ${index + 1}`
    });
    frame.addEventListener('click', () => openLightbox(index));
  });

  // Build thumbs
  const thumbsContainer = document.getElementById('lb-thumbs');
  if (thumbsContainer) {
    thumbsContainer.innerHTML = galleryImages.map((img, i) => `
      <div class="lb-thumb" data-index="${i}" onclick="goToImage(${i})">
        <img src="${img.src}" alt="${img.alt}">
      </div>
    `).join('');
  }

  const totalEl = document.getElementById('lb-total');
  if (totalEl) totalEl.innerText = galleryImages.length;
}

function openLightbox(index = 0) {
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  currentIndex = index;
  updateLightboxImage();
  lb.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  lb.classList.remove('active');
  document.body.style.overflow = '';
  const img = document.getElementById('lightbox-img');
  if (img) img.classList.remove('zoomed');
}

function updateLightboxImage() {
  const img = document.getElementById('lightbox-img');
  const loader = document.querySelector('.lb-loader');
  const currentEl = document.getElementById('lb-current');
  const thumbs = document.querySelectorAll('.lb-thumb');
  if (!img || !galleryImages[currentIndex]) return;

  if (loader) loader.classList.add('active');
  img.classList.remove('zoomed');
  img.style.opacity = '0';

  const newSrc = galleryImages[currentIndex].src;
  const preload = new Image();
  preload.onload = () => {
    img.src = newSrc;
    img.alt = galleryImages[currentIndex].alt;
    img.classList.remove('animate');
    void img.offsetWidth;
    img.classList.add('animate');
    img.style.opacity = '1';
    if (loader) loader.classList.remove('active');
  };
  preload.onerror = () => {
    img.src = newSrc;
    img.style.opacity = '1';
    if (loader) loader.classList.remove('active');
  };
  preload.src = newSrc;

  if (currentEl) currentEl.innerText = currentIndex + 1;

  thumbs.forEach((t, i) => {
    t.classList.toggle('active', i === currentIndex);
    if (i === currentIndex) {
      t.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  });
}

function nextImage() {
  if (!galleryImages.length) return;
  currentIndex = (currentIndex + 1) % galleryImages.length;
  updateLightboxImage();
}

function prevImage() {
  if (!galleryImages.length) return;
  currentIndex = (currentIndex - 1 + galleryImages.length) % galleryImages.length;
  updateLightboxImage();
}

function goToImage(index) {
  currentIndex = index;
  updateLightboxImage();
}

function downloadImage() {
  if (!galleryImages[currentIndex]) return;
  const img = galleryImages[currentIndex];
  const a = document.createElement('a');
  a.href = img.src;
  a.download = (img.alt || 'foto').replace(/\s+/g, '-').toLowerCase() + '.jpg';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  showToast('📸 Foto sedang diunduh');
}

function shareImage() {
  if (!galleryImages[currentIndex]) return;
  const img = galleryImages[currentIndex];
  const fullUrl = window.location.origin + '/' + img.src.replace(/^\.?\//, '');
  if (navigator.share) {
    navigator.share({
      title: 'Momen Bahagia',
      text: 'Lihat momen bahagia kami 💎',
      url: fullUrl
    }).catch(() => {});
  } else {
    navigator.clipboard.writeText(fullUrl);
    showToast('Link foto disalin');
  }
}

/* =====================================================
   LIGHTBOX EVENT LISTENERS
   ===================================================== */
document.addEventListener('click', (e) => {
  if (e.target.id === 'lightbox-img') {
    e.target.classList.toggle('zoomed');
  }
});

document.addEventListener('keydown', (e) => {
  const lb = document.getElementById('lightbox');
  if (!lb || !lb.classList.contains('active')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowRight') nextImage();
  if (e.key === 'ArrowLeft') prevImage();
});

document.addEventListener('touchstart', (e) => {
  const lb = document.getElementById('lightbox');
  if (!lb || !lb.classList.contains('active')) return;
  touchStartX = e.changedTouches[0].screenX;
}, { passive: true });

document.addEventListener('touchend', (e) => {
  const lb = document.getElementById('lightbox');
  if (!lb || !lb.classList.contains('active')) return;
  touchEndX = e.changedTouches[0].screenX;
  handleSwipe();
}, { passive: true });

function handleSwipe() {
  const threshold = 60;
  const diff = touchStartX - touchEndX;
  if (Math.abs(diff) < threshold) return;
  if (diff > 0) nextImage();
  else prevImage();
}

document.addEventListener('DOMContentLoaded', () => {
  const lb = document.getElementById('lightbox');
  if (lb) {
    const bd = lb.querySelector('.lightbox-backdrop');
    if (bd) bd.addEventListener('click', closeLightbox);
  }
});

/* =====================================================
   MOUSE SPARKLE CURSOR (Desktop only — diamond)
   ===================================================== */
if (window.matchMedia('(pointer: fine)').matches) {
  let lastSparkle = 0;
  document.addEventListener('mousemove', (e) => {
    const now = Date.now();
    if (now - lastSparkle < 130) return;
    lastSparkle = now;

    if (Math.random() > 0.6) return;

    const sparkle = document.createElement('div');
    const size = 4 + Math.random() * 3;
    sparkle.style.cssText = `
      position: fixed;
      left: ${e.clientX}px;
      top: ${e.clientY}px;
      width: ${size}px;
      height: ${size}px;
      background: linear-gradient(135deg, #f4d58d, #d4af37);
      transform: translate(-50%, -50%) rotate(45deg);
      pointer-events: none;
      z-index: 99999;
      box-shadow: 0 0 10px #d4af37, 0 0 20px rgba(212,175,55,0.5);
      transition: opacity 0.8s ease, transform 0.8s ease;
      opacity: 1;
    `;
    document.body.appendChild(sparkle);

    requestAnimationFrame(() => {
      sparkle.style.opacity = '0';
      sparkle.style.transform = 'translate(-50%, -50%) rotate(180deg) scale(2.5)';
    });

    setTimeout(() => sparkle.remove(), 900);
  });
}

/* =====================================================
   MOBILE TAP EFFECT (Diamond burst)
   ===================================================== */
if (window.matchMedia('(pointer: coarse)').matches) {
  let lastTap = 0;
  document.addEventListener('touchstart', (e) => {
    const now = Date.now();
    if (now - lastTap < 200) return;
    lastTap = now;
    if (Math.random() > 0.7) return;

    const t = e.touches[0];
    if (!t) return;

    // Burst 4 mini diamonds
    for (let i = 0; i < 4; i++) {
      const diamond = document.createElement('div');
      const angle = (Math.PI * 2 * i) / 4;
      diamond.style.cssText = `
        position: fixed;
        left: ${t.clientX}px;
        top: ${t.clientY}px;
        width: 6px;
        height: 6px;
        background: linear-gradient(135deg, #f4d58d, #d4af37);
        transform: translate(-50%, -50%) rotate(45deg);
        pointer-events: none;
        z-index: 99998;
        box-shadow: 0 0 8px #d4af37;
        transition: all 1s ease;
        opacity: 1;
      `;
      document.body.appendChild(diamond);

      requestAnimationFrame(() => {
        diamond.style.transform = `translate(calc(-50% + ${Math.cos(angle) * 40}px), calc(-50% + ${Math.sin(angle) * 40}px)) rotate(180deg) scale(0.5)`;
        diamond.style.opacity = '0';
      });

      setTimeout(() => diamond.remove(), 1100);
    }
  }, { passive: true });
}

/* =====================================================
   KEYBOARD SHORTCUT
   ===================================================== */
document.addEventListener('keydown', (e) => {
  // Tekan "M" untuk toggle music
  if (e.key === 'm' || e.key === 'M') {
    const tag = document.activeElement.tagName;
    if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
      toggleMusic();
    }
  }
  // Tekan "E" untuk buka amplop (kalau belum dibuka)
  if (e.key === 'e' || e.key === 'E') {
    const wrap = document.getElementById('envelope-wrap');
    if (wrap && !wrap.classList.contains('opened')) {
      const tag = document.activeElement.tagName;
      if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
        openEnvelope();
      }
    }
  }
});

/* =====================================================
   VISIBILITY — PAUSE MUSIC KALAU TAB DI-HIDE
   ===================================================== */
document.addEventListener('visibilitychange', () => {
  if (!music) return;
  if (document.hidden && isPlaying) {
    music.pause();
    const icon = document.getElementById('music-icon');
    if (icon) icon.parentElement.classList.remove('spinning');
    isPlaying = false;
  }
});

/* =====================================================
   FALLING DIAMOND — efek tambahan di scroll
   ===================================================== */
let lastScrollY = 0;
let diamondCooldown = 0;

window.addEventListener('scroll', () => {
  const now = Date.now();
  if (now - diamondCooldown < 1200) return;
  if (Math.abs(window.scrollY - lastScrollY) < 100) return;
  diamondCooldown = now;
  lastScrollY = window.scrollY;

  if (Math.random() > 0.5) return;

  const diamond = document.createElement('div');
  diamond.innerText = ['✦', '◆', '✧', '❖'][Math.floor(Math.random() * 4)];
  diamond.style.cssText = `
    position: fixed;
    left: ${Math.random() * 100}vw;
    bottom: 0;
    font-size: ${14 + Math.random() * 14}px;
    color: #d4af37;
    pointer-events: none;
    z-index: 9990;
    opacity: 0.85;
    transition: transform 3.5s ease-out, opacity 3.5s ease-out;
    filter: drop-shadow(0 0 10px rgba(212,175,55,0.8));
  `;
  document.body.appendChild(diamond);

  requestAnimationFrame(() => {
    diamond.style.transform = `translateY(-${window.innerHeight + 100}px) rotate(${(Math.random() - 0.5) * 720}deg)`;
    diamond.style.opacity = '0';
  });

  setTimeout(() => diamond.remove(), 3800);
});

/* =====================================================
   PARALLAX LOVE PHOTOS — 3D perspective on hover/scroll
   ===================================================== */
(function initLovePhotoParallax() {
  const photos = document.querySelectorAll('.love-3d-photo');
  if (!photos.length || window.matchMedia('(pointer: coarse)').matches) return;

  photos.forEach(photo => {
    photo.addEventListener('mousemove', (e) => {
      const rect = photo.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      const parent = photo.parentElement;
      const isReverse = parent && parent.classList.contains('reverse');
      const baseRotate = isReverse ? 5 : -5;

      photo.style.transform = `perspective(1200px) rotateY(${baseRotate + x * 10}deg) rotateX(${-y * 8}deg) translateY(-8px)`;
    });

    photo.addEventListener('mouseleave', () => {
      photo.style.transform = '';
    });
  });
})();

/* =====================================================
   FILM STRIP — Auto-scroll ke tengah saat masuk viewport
   ===================================================== */
(function initFilmStripCenter() {
  const track = document.getElementById('film-track');
  if (!track) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && track.scrollLeft === 0) {
        // Auto center pertama kali masuk
        const firstFrame = track.querySelector('.film-frame');
        if (firstFrame) {
          setTimeout(() => {
            track.scrollTo({
              left: (track.scrollWidth - track.clientWidth) / 2,
              behavior: 'smooth'
            });
          }, 500);
        }
      }
    });
  }, { threshold: 0.3 });

  observer.observe(track);
})();

/* =====================================================
   CONFETTI EFFECT pada tombol submit sukses
   ===================================================== */
function fireConfetti() {
  const colors = ['#d4af37', '#f4d58d', '#e8e8e8', '#fafafa', '#8b6f2a'];
  const count = 30;

  for (let i = 0; i < count; i++) {
    const confetti = document.createElement('div');
    const size = 6 + Math.random() * 6;
    const startX = window.innerWidth / 2;
    const startY = window.innerHeight / 2;

    confetti.style.cssText = `
      position: fixed;
      left: ${startX}px;
      top: ${startY}px;
      width: ${size}px;
      height: ${size}px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      transform: translate(-50%, -50%) rotate(${Math.random() * 360}deg);
      pointer-events: none;
      z-index: 99999;
      box-shadow: 0 0 8px currentColor;
      transition: all ${1.5 + Math.random()}s cubic-bezier(0.16, 1, 0.3, 1);
      opacity: 1;
    `;
    document.body.appendChild(confetti);

    const angle = Math.random() * Math.PI * 2;
    const distance = 100 + Math.random() * 300;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance - 100;

    requestAnimationFrame(() => {
      confetti.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${Math.random() * 720}deg) scale(0.3)`;
      confetti.style.opacity = '0';
    });

    setTimeout(() => confetti.remove(), 2500);
  }
}

// Attach ke submitGuest lewat listener global (hanya sekali)
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('guest-form');
  if (form) {
    form.addEventListener('submit', () => {
      // Delay dikit biar paralel dengan submit Firebase
      setTimeout(fireConfetti, 300);
    });
  }
});

/* =====================================================
   OPENING SEQUENCE — Trigger animation saat invitation dibuka
   ===================================================== */
document.addEventListener('DOMContentLoaded', () => {
  // Watch body class change
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.attributeName === 'class') {
        if (document.body.classList.contains('invitation-open')) {
          // Trigger subtle sparkle burst
          setTimeout(() => {
            for (let i = 0; i < 8; i++) {
              setTimeout(() => {
                const spark = document.createElement('div');
                spark.innerText = '✦';
                spark.style.cssText = `
                  position: fixed;
                  left: ${Math.random() * 100}vw;
                  top: ${Math.random() * 60}vh;
                  color: #d4af37;
                  font-size: ${12 + Math.random() * 10}px;
                  pointer-events: none;
                  z-index: 9998;
                  animation: sparkleAnim 2s ease-in-out forwards;
                  filter: drop-shadow(0 0 8px rgba(212,175,55,0.8));
                  opacity: 0;
                `;
                document.body.appendChild(spark);
                setTimeout(() => spark.remove(), 2200);
              }, i * 150);
            }
          }, 500);
        }
      }
    });
  });

  observer.observe(document.body, { attributes: true });
});

/* =====================================================
   GREETING BERDASARKAN WAKTU
   ===================================================== */
(function initGreeting() {
  const hour = new Date().getHours();
  let greeting = '';
  let emoji = '';

  if (hour < 4) { greeting = 'Selamat malam'; emoji = '💎'; }
  else if (hour < 11) { greeting = 'Selamat pagi'; emoji = '✨'; }
  else if (hour < 15) { greeting = 'Selamat siang'; emoji = '👑'; }
  else if (hour < 19) { greeting = 'Selamat sore'; emoji = '✨'; }
  else { greeting = 'Selamat malam'; emoji = '💎'; }

  console.log(
    `%c${emoji} ${greeting}, selamat datang di undangan Fajar & Citra`,
    'color:#d4af37;font-family:Cormorant Garamond,serif;font-style:italic;font-size:13px;letter-spacing:1px;'
  );
})();

/* =====================================================
   CONSOLE SIGNATURE
   ===================================================== */
console.log(
  '%c👑 ETERNAL LUXURY %c by ZANA Invitation ',
  'background:linear-gradient(135deg,#d4af37,#f4d58d,#d4af37);color:#0a0a0a;font-family:Cormorant Garamond,serif;font-size:14px;font-weight:700;padding:8px 16px;border-radius:4px 0 0 4px;letter-spacing:3px;',
  'background:#0a0a0a;color:#d4af37;font-family:Cormorant Garamond,serif;font-size:14px;font-weight:700;padding:8px 16px;border-radius:0 4px 4px 0;letter-spacing:3px;border:1px solid #d4af37;'
);
console.log(
  '%c Theme: Platinum + Champagne Gold + Onyx Black',
  'color:#f4d58d;font-family:Cormorant Garamond,serif;font-style:italic;font-size:12px;letter-spacing:1px;'
);
console.log(
  '%c Dibuat dengan ❤ oleh Roma — hbw.my.id',
  'color:#d4af37;font-family:Montserrat,sans-serif;font-size:11px;letter-spacing:1px;'
);
console.log(
  '%c Mau undangan keren kayak gini? WA: 0838-9389-7346',
  'color:#f4d58d;font-weight:bold;font-family:Montserrat,sans-serif;font-size:12px;letter-spacing:1px;'
);

/* =====================================================
   END OF SCRIPT — Eternal Luxury v1.0
   ===================================================== */

/* ============ WEDDING HASHTAG — Eternal ============ */
function copyHashtag() {
  const el = document.getElementById('hashtag-text');
  if (!el) return;
  const hashtag = el.innerText.trim();

  navigator.clipboard.writeText(hashtag).then(() => {
    showToast('✨ Hashtag disalin: ' + hashtag);
    const btn = document.querySelector('.hashtag-copy-btn');
    if (btn) {
      const original = btn.innerHTML;
      btn.classList.add('copied');
      btn.innerHTML = '<i class="fas fa-check"></i> Tersalin!';
      setTimeout(() => {
        btn.classList.remove('copied');
        btn.innerHTML = original;
      }, 2200);
    }
  }).catch(() => {
    showToast('Gagal menyalin, coba manual');
  });
}

/* ============ EXTRA — Eternal (QR Checkin) ============ */
function initQRCheckin() {
  const qrEl = document.getElementById('qrcode');
  if (!qrEl) return;
  if (typeof QRCode === 'undefined') {
    qrEl.innerHTML = '<p style="font-size:0.72rem;color:#a8a8a8;text-align:center;padding:20px;">QR library gagal dimuat.</p>';
    return;
  }
  const params = new URLSearchParams(window.location.search);
  const tamu = params.get('to') || params.get('dear') || params.get('kepada');
  const guestName = tamu ? decodeURIComponent(tamu.replace(/\+/g, ' ')) : 'Tamu Undangan';

  const qrGuest = document.getElementById('qr-guest-name');
  if (qrGuest) qrGuest.innerText = guestName;

  const token = generateQRToken(guestName);
  const qrData = JSON.stringify({ n: guestName, t: token, d: '2026-08-08', e: 'fajar-citra' });

  qrEl.innerHTML = '';
  try {
    new QRCode(qrEl, {
      text: qrData, width: 200, height: 200,
      colorDark: '#0a0a0a', colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.H
    });
  } catch (err) { console.error('QR error:', err); }
}

function generateQRToken(name) {
  let hash = 0;
  const str = name + '|2026-08-08|zana-invitation';
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  const positive = Math.abs(hash).toString(36).toUpperCase().padStart(8, '0').slice(0, 8);
  return 'ZNA-' + positive;
}

document.addEventListener('DOMContentLoaded', () => {
  initQRCheckin();
});

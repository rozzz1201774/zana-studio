/* =====================================================
   SAKURA BLOSSOM — Premium Wedding Invitation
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

  initPetalRain();
  initHeroPetals();
  initCountdownPetals();
  initClosingPetals();
  initScrollObserver();
  initScrollSpy();
  initScrollProgress();
  initParallax();
  loadGuestBook();
  // startCountdown(); // DISABLED — pakai countdown-fix.js
  initGallery();
  initAcaraCarousel();
  initGalleryCarouselDots();
});

/* =====================================================
   PETAL RAIN CANVAS (Cover)
   ===================================================== */
function initPetalRain() {
  const canvas = document.getElementById('petal-rain');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let w, h;
  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const PETAL_COUNT = 40;
  const PETAL_COLORS = ['#ffd6e0', '#f4b8c8', '#e8b4bc', '#d4748f', '#fff8fa'];

  function drawPetal(ctx, x, y, size, rotation, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;

    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.6, size, 0, 0, Math.PI * 2);
    ctx.fill();

    // shine
    ctx.globalAlpha = alpha * 0.5;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-size * 0.2, -size * 0.3, size * 0.15, size * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  let petals = [];
  for (let i = 0; i < PETAL_COUNT; i++) {
    petals.push({
      x: Math.random() * w,
      y: Math.random() * h,
      size: Math.random() * 6 + 4,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.02,
      vx: (Math.random() - 0.5) * 0.5,
      vy: Math.random() * 0.8 + 0.4,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: Math.random() * 0.02 + 0.01,
      swayAmount: Math.random() * 30 + 15,
      alpha: Math.random() * 0.5 + 0.5,
      color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
    });
  }

  function animate() {
    ctx.clearRect(0, 0, w, h);

    petals.forEach(p => {
      p.y += p.vy;
      p.x += p.vx;
      p.sway += p.swaySpeed;
      p.rotation += p.rotationSpeed;

      const swayX = Math.sin(p.sway) * 0.5;

      if (p.y > h + 20) {
        p.y = -20;
        p.x = Math.random() * w;
      }
      if (p.x < -20) p.x = w + 20;
      if (p.x > w + 20) p.x = -20;

      drawPetal(ctx, p.x + swayX, p.y, p.size, p.rotation, p.color, p.alpha);
    });

    requestAnimationFrame(animate);
  }
  animate();
}

/* =====================================================
   SAKURA BLOOM (Cover)
   ===================================================== */
function bloomFlower() {
  const bloom = document.getElementById('bloom-flower');
  const cover = document.getElementById('welcome-cover');
  const tap = document.getElementById('bloom-tap');
  if (!bloom || !cover) return;

  if (bloom.classList.contains('active')) return;

  // Vibrate on mobile
  if (navigator.vibrate) navigator.vibrate([30, 40, 60, 40, 30]);

  // Activate bloom animation
  bloom.classList.add('active');
  if (tap) tap.classList.add('hide');

  // Show cover paper after bloom
  setTimeout(() => {
    cover.classList.add('opened');
    showToast('🌸 Selamat datang di hari bahagia kami');
  }, 2600);
}

/* =====================================================
   HERO PETALS (Floating sakura di hero)
   ===================================================== */
function initHeroPetals() {
  const container = document.getElementById('hero-petals');
  if (!container) return;

  const COUNT = 20;
  const emojis = ['🌸', '❀', '✿', '❁'];

  for (let i = 0; i < COUNT; i++) {
    const petal = document.createElement('span');
    petal.innerText = emojis[Math.floor(Math.random() * emojis.length)];
    petal.style.left = Math.random() * 100 + '%';
    petal.style.animationDelay = Math.random() * 12 + 's';
    petal.style.animationDuration = (10 + Math.random() * 8) + 's';
    petal.style.fontSize = (10 + Math.random() * 12) + 'px';
    petal.style.opacity = (0.3 + Math.random() * 0.5);
    container.appendChild(petal);
  }
}

/* =====================================================
   COUNTDOWN BG PETALS
   ===================================================== */
function initCountdownPetals() {
  const container = document.getElementById('countdown-bg-petals');
  if (!container) return;

  const COUNT = 15;
  const emojis = ['🌸', '❀', '✿'];

  for (let i = 0; i < COUNT; i++) {
    const petal = document.createElement('span');
    petal.innerText = emojis[Math.floor(Math.random() * emojis.length)];
    petal.style.left = Math.random() * 100 + '%';
    petal.style.animationDelay = Math.random() * 15 + 's';
    petal.style.animationDuration = (12 + Math.random() * 10) + 's';
    petal.style.fontSize = (10 + Math.random() * 10) + 'px';
    container.appendChild(petal);
  }
}

/* =====================================================
   CLOSING PETALS
   ===================================================== */
function initClosingPetals() {
  const container = document.getElementById('closing-petals');
  if (!container) return;

  const COUNT = 20;
  const emojis = ['🌸', '❀', '✿', '❁'];

  for (let i = 0; i < COUNT; i++) {
    const petal = document.createElement('span');
    petal.innerText = emojis[Math.floor(Math.random() * emojis.length)];
    petal.style.left = Math.random() * 100 + '%';
    petal.style.animationDelay = Math.random() * 12 + 's';
    petal.style.animationDuration = (10 + Math.random() * 8) + 's';
    petal.style.fontSize = (12 + Math.random() * 10) + 'px';
    container.appendChild(petal);
  }
}

/* =====================================================
   OPEN INVITATION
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
   COUNTDOWN
   ===================================================== */
function startCountdown() {
  const target = new Date('June 20, 2026 09:00:00').getTime();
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
      if (el.innerText !== str) el.innerText = str;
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
    'PRODID:-//ZANA Invitation//Sakura Blossom//ID',
    'BEGIN:VEVENT',
    'UID:' + Date.now() + '@zana-sakura',
    'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z',
    'DTSTART:20260620T020000Z',
    'DTEND:20260620T070000Z',
    'SUMMARY:Pernikahan Rizki & Ayu',
    'DESCRIPTION:Undangan Pernikahan Rizki & Ayu — Sakura Blossom',
    'LOCATION:Gedung Graha Wisata Jl Raya TMII Ceger Cipayung Jakarta Timur',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'wedding-rizki-ayu.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('🌸 Undangan disimpan ke kalender');
}

/* =====================================================
   COPY REKENING
   ===================================================== */
function copyRekening(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    const original = btn.innerHTML;
    btn.classList.add('copied');
    btn.innerHTML = '<i class="fas fa-check"></i> Berhasil Disalin!';
    showToast('✨ Berhasil disalin');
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
   GUEST BOOK (Firebase)
   ===================================================== */
function loadGuestBook() {
  const listEl = document.getElementById('guest-list');
  if (!listEl) return;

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

  try {
    const localGuests = JSON.parse(localStorage.getItem('zana_guests_' + ((window.WEDDING_DATA && window.WEDDING_DATA.slug) || 'default')) || '[]');
    renderGuests(localGuests.sort((a, b) => b.timestamp - a.timestamp));
  } catch(e) {}

  if (typeof db === 'undefined' || !db) return;

  let firebaseDone = false;
  setTimeout(() => { if (!firebaseDone) console.warn('Firebase slow'); }, 5000);

  try {
    db.ref('guests_' + ((window.WEDDING_DATA && window.WEDDING_DATA.slug) || 'default')).on('value', snapshot => {
      firebaseDone = true;
      const data = snapshot.val() || {};
      const guests = Object.values(data).sort((a, b) => b.timestamp - a.timestamp);
      let localGuests = [];
      try { localGuests = JSON.parse(localStorage.getItem('zana_guests_' + ((window.WEDDING_DATA && window.WEDDING_DATA.slug) || 'default')) || '[]'); } catch(e) {}
      const seen = new Set();
      const merged = [];
      [...guests, ...localGuests].forEach(g => {
        const key = g.timestamp + '|' + g.name;
        if (!seen.has(key)) { seen.add(key); merged.push(g); }
      });
      merged.sort((a, b) => b.timestamp - a.timestamp);
      renderGuests(merged);
    }, (error) => {
      console.warn('Firebase error:', error);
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
      showToast('🌸 Terima kasih atas ucapan Anda!');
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
      showToast('🌸 Terima kasih atas ucapan Anda!');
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
      showToast('🌸 Terima kasih atas ucapan Anda!');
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
  const text = `Assalamu'alaikum, kami mengundang Anda ke pernikahan Rizki & Ayu.\n\n${url}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
}

function copyLink() {
  navigator.clipboard.writeText(window.location.href).then(() => {
    showToast('🔗 Link undangan disalin!');
  }).catch(() => {
    showToast('Gagal menyalin link');
  });
}

function shareNative() {
  if (navigator.share) {
    navigator.share({
      title: 'The Wedding of Rizki & Ayu',
      text: 'Undangan Pernikahan Rizki & Ayu — Sakura Blossom',
      url: window.location.href
    }).catch(() => {});
  } else {
    copyLink();
  }
}

/* =====================================================
   HASHTAG
   ===================================================== */
function copyHashtag() {
  const el = document.getElementById('hashtag-text');
  if (!el) return;
  const hashtag = el.innerText.trim();
  navigator.clipboard.writeText(hashtag).then(() => {
    showToast('💕 Hashtag disalin: ' + hashtag);
    const btn = document.querySelector('.hashtag-copy');
    if (btn) {
      const original = btn.innerHTML;
      btn.classList.add('copied');
      btn.innerHTML = '<i class="fas fa-check"></i> Tersalin!';
      setTimeout(() => {
        btn.classList.remove('copied');
        btn.innerHTML = original;
      }, 2200);
    }
  });
}

/* =====================================================
   ACARA CAROUSEL — dots indicator
   ===================================================== */
function initAcaraCarousel() {
  const track = document.getElementById('acara-track');
  const dots = document.querySelectorAll('#acara-dots .carousel-dot');
  if (!track || !dots.length) return;

  track.addEventListener('scroll', () => {
    const scrollLeft = track.scrollLeft;
    const cardWidth = track.children[0].offsetWidth + 20;
    const index = Math.round(scrollLeft / cardWidth);
    dots.forEach((d, i) => {
      d.classList.toggle('active', i === index);
    });
  });

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      const index = parseInt(dot.dataset.index);
      const cardWidth = track.children[0].offsetWidth + 20;
      track.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
    });
  });
}

/* =====================================================
   GALERI — CAROUSEL + LIGHTBOX
   ===================================================== */
let galleryImages = [];
let currentIndex = 0;
let touchStartX = 0;
let touchEndX = 0;

function initGallery() {
  const slides = document.querySelectorAll('#gallery-track .gal-slide');
  if (!slides.length) return;

  galleryImages = [];
  slides.forEach((slide, index) => {
    const img = slide.querySelector('img');
    if (!img) return;
    galleryImages.push({
      src: img.getAttribute('src'),
      alt: img.getAttribute('alt') || `Foto ${index + 1}`
    });
    slide.addEventListener('click', () => openLightbox(index));
  });

  // Thumbs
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

function initGalleryCarouselDots() {
  const track = document.getElementById('gallery-track');
  const dotsContainer = document.getElementById('gallery-dots');
  if (!track || !dotsContainer) return;

  const slides = track.querySelectorAll('.gal-slide');
  if (!slides.length) return;

  // Build dots
  dotsContainer.innerHTML = Array.from(slides).map((_, i) => 
    `<span class="carousel-dot${i === 0 ? ' active' : ''}" data-index="${i}"></span>`
  ).join('');

  const dots = dotsContainer.querySelectorAll('.carousel-dot');

  track.addEventListener('scroll', () => {
    const scrollLeft = track.scrollLeft;
    const slideWidth = slides[0].offsetWidth + 20;
    const index = Math.round(scrollLeft / slideWidth);
    dots.forEach((d, i) => {
      d.classList.toggle('active', i === index);
    });
  });

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      const index = parseInt(dot.dataset.index);
      const slideWidth = slides[0].offsetWidth + 20;
      track.scrollTo({ left: index * slideWidth, behavior: 'smooth' });
    });
  });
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
  showToast('📸 Foto sedang diunduh...');
}

function shareImage() {
  if (!galleryImages[currentIndex]) return;
  const img = galleryImages[currentIndex];
  const fullUrl = window.location.origin + '/' + img.src.replace(/^\.?\//, '');
  if (navigator.share) {
    navigator.share({
      title: 'Momen Bahagia',
      text: 'Lihat momen bahagia kami 🌸',
      url: fullUrl
    }).catch(() => {});
  } else {
    navigator.clipboard.writeText(fullUrl);
    showToast('Link foto disalin!');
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
   KEYBOARD SHORTCUT
   ===================================================== */
document.addEventListener('keydown', (e) => {
  if (e.key === 'm' || e.key === 'M') {
    const tag = document.activeElement.tagName;
    if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
      toggleMusic();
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
   LOVE METER (bonus — floating hearts saat scroll)
   ===================================================== */
let lastScrollY = 0;
let heartCooldown = 0;
window.addEventListener('scroll', () => {
  const now = Date.now();
  if (now - heartCooldown < 800) return;
  if (Math.abs(window.scrollY - lastScrollY) < 100) return;
  heartCooldown = now;
  lastScrollY = window.scrollY;

  // Random 30% chance
  if (Math.random() > 0.4) return;

  const heart = document.createElement('div');
  heart.innerText = ['🌸', '💕', '❀', '✿'][Math.floor(Math.random() * 4)];
  heart.style.cssText = `
    position: fixed;
    left: ${Math.random() * 100}vw;
    bottom: 0;
    font-size: ${14 + Math.random() * 14}px;
    pointer-events: none;
    z-index: 9990;
    opacity: 0.85;
    transition: transform 3s ease-out, opacity 3s ease-out;
    filter: drop-shadow(0 0 8px rgba(244,184,200,0.6));
  `;
  document.body.appendChild(heart);

  requestAnimationFrame(() => {
    heart.style.transform = `translateY(-${window.innerHeight + 100}px) rotate(${(Math.random() - 0.5) * 360}deg)`;
    heart.style.opacity = '0';
  });

  setTimeout(() => heart.remove(), 3200);
});

/* =====================================================
   SPARKLE CURSOR (desktop only)
   ===================================================== */
if (window.matchMedia('(pointer: fine)').matches) {
  let lastSparkle = 0;
  document.addEventListener('mousemove', (e) => {
    const now = Date.now();
    if (now - lastSparkle < 100) return;
    lastSparkle = now;

    if (Math.random() > 0.5) return;

    const sparkle = document.createElement('div');
    sparkle.style.cssText = `
      position: fixed;
      left: ${e.clientX}px;
      top: ${e.clientY}px;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: radial-gradient(circle, #fff8fa, #f4b8c8);
      pointer-events: none;
      z-index: 99999;
      box-shadow: 0 0 10px #f4b8c8;
      transform: translate(-50%, -50%);
      transition: opacity 0.8s ease, transform 0.8s ease;
      opacity: 1;
    `;
    document.body.appendChild(sparkle);

    requestAnimationFrame(() => {
      sparkle.style.opacity = '0';
      sparkle.style.transform = 'translate(-50%, -50%) scale(2.5)';
    });

    setTimeout(() => sparkle.remove(), 900);
  });
}

/* =====================================================
   GREETING BERDASARKAN WAKTU
   ===================================================== */
(function initGreeting() {
  const hour = new Date().getHours();
  let greeting = '';
  if (hour < 11) greeting = 'Selamat pagi';
  else if (hour < 15) greeting = 'Selamat siang';
  else if (hour < 19) greeting = 'Selamat sore';
  else greeting = 'Selamat malam';

  console.log(`%c🌸 ${greeting}, selamat datang di undangan Rizki & Ayu`, 'color:#d4748f;font-style:italic;font-size:12px;');
})();

/* =====================================================
   CONSOLE SIGNATURE
   ===================================================== */
console.log('%c🌸 SAKURA BLOSSOM %c by ZANA Invitation ',
  'background:#d4748f;color:#fff8fa;font-family:Georgia,serif;font-size:14px;padding:6px 12px;border-radius:4px 0 0 4px;font-style:italic;',
  'background:#e8b4bc;color:#4a2c38;font-family:Georgia,serif;font-size:14px;padding:6px 12px;border-radius:0 4px 4px 0;font-weight:bold;font-style:italic;'
);
console.log('%c Theme: Blush Pink + Rose + Sage Green 🌸', 'color:#a84d6a;font-style:italic;font-size:11px;');
console.log('%c Dibuat dengan ❤ oleh Roma — hbw.my.id', 'color:#d4748f;font-size:11px;');
console.log('%c Mau undangan keren kayak gini? WA: 0838-9389-7346', 'color:#a84d6a;font-weight:bold;font-size:12px;');

/* =====================================================
   END OF SCRIPT — Sakura Blossom v1.0
   ===================================================== */

/* ============ EXTRA SCRIPTS — Sakura ============ */
function initQRCheckin() {
  const qrEl = document.getElementById('qrcode');
  if (!qrEl) return;
  if (typeof QRCode === 'undefined') {
    qrEl.innerHTML = '<p style="font-size:0.72rem;color:#8a6b78;text-align:center;padding:20px;">QR library gagal dimuat.</p>';
    return;
  }
  const params = new URLSearchParams(window.location.search);
  const tamu = params.get('to') || params.get('dear') || params.get('kepada');
  const guestName = tamu ? decodeURIComponent(tamu.replace(/\+/g, ' ')) : 'Tamu Undangan';

  const qrGuest = document.getElementById('qr-guest-name');
  if (qrGuest) qrGuest.innerText = guestName;

  const token = generateQRToken(guestName);
  const qrData = JSON.stringify({ n: guestName, t: token, d: '2026-06-20', e: 'rizki-ayu' });

  qrEl.innerHTML = '';
  try {
    new QRCode(qrEl, {
      text: qrData, width: 200, height: 200,
      colorDark: '#a84d6a', colorLight: '#fff8fa',
      correctLevel: QRCode.CorrectLevel.H
    });
  } catch (err) { console.error('QR error:', err); }
}

function generateQRToken(name) {
  let hash = 0;
  const str = name + '|2026-06-20|zana-invitation';
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  const positive = Math.abs(hash).toString(36).toUpperCase().padStart(8, '0').slice(0, 8);
  return 'ZNA-' + positive;
}

function initAnniversary() {
  const weddingDate = new Date('2026-06-20T09:00:00').getTime();
  const now = Date.now();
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

document.addEventListener('DOMContentLoaded', () => {
  initQRCheckin();
  initAnniversary();
});

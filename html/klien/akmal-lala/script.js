/* =====================================================
   ROYAL MAROON — Premium Wedding Invitation
   Script v1.0 — ZANA Invitation
   ===================================================== */

/* =====================================================
   PRELOADER
   ===================================================== */
window.addEventListener('load', () => {
  const bar = document.getElementById('preloader-progress');
  const ring = document.querySelector('.preloader-progress-ring');
  const preloader = document.getElementById('preloader');
  if (!bar || !preloader) return;

  let progress = 0;
  const circumference = 2 * Math.PI * 54; // r=54

  if (ring) {
    ring.style.strokeDasharray = circumference;
    ring.style.strokeDashoffset = circumference;
  }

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
    if (ring) {
      const offset = circumference - (progress / 100) * circumference;
      ring.style.strokeDashoffset = offset;
    }
  }, 130);
});

/* =====================================================
   INIT AFTER PRELOADER
   ===================================================== */
function initAfterPreloader() {
  // reveal first section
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
    const qrGuest = document.getElementById('qr-guest-name');
    if (qrGuest) qrGuest.innerText = name;
  }

  // Char counter
  const msgInput = document.getElementById('g-message');
  if (msgInput) {
    msgInput.addEventListener('input', () => {
      const c = document.getElementById('char-count');
      if (c) c.innerText = msgInput.value.length;
    });
  }

  initGoldParticles();
  initScrollObserver();
  initScrollSpy();
  initScrollProgress();
  initParallax();
  initFloatingHearts();
  loadGuestBook();
  // startCountdown(); // DISABLED — pakai countdown-fix.js
  initGallery();
  initQRCode();
});

/* =====================================================
   GOLD PARTICLES CANVAS
   ===================================================== */
function initGoldParticles() {
  const canvas = document.getElementById('gold-particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let particles = [];
  let w, h;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const PARTICLE_COUNT = 50;
  const GOLD_COLORS = ['#c9a26a', '#e8d5b7', '#f4d58d', '#8b6f3a'];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2 + 0.5,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -Math.random() * 0.5 - 0.1,
      alpha: Math.random() * 0.5 + 0.2,
      color: GOLD_COLORS[Math.floor(Math.random() * GOLD_COLORS.length)],
      pulse: Math.random() * Math.PI * 2,
    });
  }

  function animate() {
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.pulse += 0.02;

      if (p.y < -10) {
        p.y = h + 10;
        p.x = Math.random() * w;
      }
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;

      const alpha = p.alpha * (0.6 + 0.4 * Math.sin(p.pulse));

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha;
      ctx.shadowBlur = 10;
      ctx.shadowColor = p.color;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    });
    requestAnimationFrame(animate);
  }
  animate();
}

/* =====================================================
   WAX SEAL + UNROLL
   ===================================================== */
function breakSeal() {
  const seal = document.getElementById('wax-seal');
  const cover = document.getElementById('welcome-cover');
  if (!seal || !cover) return;

  seal.style.pointerEvents = 'none';
  cover.classList.add('opening');

  if (navigator.vibrate) navigator.vibrate([30, 40, 30]);

  setTimeout(() => {
    const openBtn = cover.querySelector('.open-btn');
    if (openBtn) {
      openBtn.style.opacity = '1';
      openBtn.style.transform = 'translateY(0)';
      openBtn.style.animation = 'none';
      openBtn.style.transition = 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
      setTimeout(() => {
        openBtn.style.transform = 'translateY(0) scale(1.05)';
      }, 50);
    }
    showToast('Segel dibuka — tekan "Buka Undangan"');
  }, 700);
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
   FLOATING HEARTS (Kisah Cinta)
   ===================================================== */
function initFloatingHearts() {
  // Sudah dihandle CSS animation, no JS needed
}

/* =====================================================
   COUNTDOWN
   ===================================================== */
function startCountdown() {
  const target = new Date('March 15, 2026 09:00:00').getTime();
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
    'PRODID:-//ZANA Invitation//Royal Maroon//ID',
    'BEGIN:VEVENT',
    'UID:' + Date.now() + '@zana-invitation',
    'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z',
    'DTSTART:20260315T020000Z',
    'DTEND:20260315T070000Z',
    'SUMMARY:Pernikahan Andi & Sinta',
    'DESCRIPTION:Undangan Pernikahan Andi & Sinta — The Royal Wedding',
    'LOCATION:Gedung Graha Wisata Jl Raya TMII Ceger Cipayung Jakarta Timur',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'wedding-andi-sinta.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Undangan disimpan ke kalender ✓');
}

/* =====================================================
   COPY REKENING
   ===================================================== */
function copyRekening(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    const original = btn.innerHTML;
    btn.classList.add('copied');
    btn.innerHTML = '<i class="fas fa-check"></i> <span>Berhasil Disalin!</span>';
    showToast('Berhasil disalin');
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
      showToast('Terima kasih atas ucapan Anda! 💐');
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
      showToast('Terima kasih atas ucapan Anda! 💐');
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
      showToast('Terima kasih atas ucapan Anda! 💐');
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
  const text = `Assalamu'alaikum, kami mengundang Anda ke pernikahan Andi & Sinta.\n\n${url}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
}

function copyLink() {
  navigator.clipboard.writeText(window.location.href).then(() => {
    showToast('Link undangan disalin!');
  }).catch(() => {
    showToast('Gagal menyalin link');
  });
}

function shareNative() {
  if (navigator.share) {
    navigator.share({
      title: 'The Royal Wedding of Andi & Sinta',
      text: 'Undangan Pernikahan Andi & Sinta',
      url: window.location.href
    }).catch(() => {});
  } else {
    copyLink();
  }
}

/* =====================================================
   GALERI — LIGHTBOX PREMIUM
   ===================================================== */
let galleryImages = [];
let currentIndex = 0;
let touchStartX = 0;
let touchEndX = 0;

function initGallery() {
  const items = document.querySelectorAll('#gallery-grid .gallery-item');
  if (!items.length) return;
  galleryImages = [];

  items.forEach((item, index) => {
    const img = item.querySelector('img');
    if (!img) return;
    galleryImages.push({
      src: img.getAttribute('src'),
      alt: img.getAttribute('alt') || `Foto ${index + 1}`
    });
    item.addEventListener('click', () => openLightbox(index));
  });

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
  showToast('Foto sedang diunduh...');
}

function shareImage() {
  if (!galleryImages[currentIndex]) return;
  const img = galleryImages[currentIndex];
  const fullUrl = window.location.origin + '/' + img.src.replace(/^\.?\//, '');
  if (navigator.share) {
    navigator.share({
      title: 'Momen Bahagia',
      text: 'Lihat momen bahagia kami',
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
   QR CODE — GUEST CHECK-IN
   ===================================================== */
function initQRCode() {
  const qrEl = document.getElementById('qrcode');
  if (!qrEl) return;

  if (typeof QRCode === 'undefined') {
    qrEl.innerHTML = '<p style="font-size:0.72rem;color:#6b5a4a;text-align:center;padding:20px;">QR library gagal dimuat. Cek koneksi internet.</p>';
    return;
  }

  // Ambil nama tamu dari URL (?to=NamaTamu) atau default
  const params = new URLSearchParams(window.location.search);
  const tamu = params.get('to') || params.get('dear') || params.get('kepada');
  const guestName = tamu
    ? decodeURIComponent(tamu.replace(/\+/g, ' '))
    : 'Tamu Undangan';

  // Generate unique token — kombinasi nama + tanggal + random
  const token = generateToken(guestName);

  // QR berisi data check-in
  const qrData = JSON.stringify({
    n: guestName,
    t: token,
    d: '2026-03-15',
    e: 'andi-sinta'
  });

  // Clear dan generate
  qrEl.innerHTML = '';
  try {
    new QRCode(qrEl, {
      text: qrData,
      width: 200,
      height: 200,
      colorDark: '#4a0812',
      colorLight: '#fdf8f3',
      correctLevel: QRCode.CorrectLevel.H
    });
  } catch (err) {
    console.error('QR generation error:', err);
    qrEl.innerHTML = '<p style="font-size:0.72rem;color:#6b5a4a;text-align:center;padding:20px;">Gagal membuat QR code.</p>';
  }
}

function generateToken(name) {
  let hash = 0;
  const str = name + '|2026-03-15|zana-invitation';
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  const positiveHash = Math.abs(hash).toString(36).toUpperCase().padStart(8, '0').slice(0, 8);
  return 'ZNA-' + positiveHash;
}

/* =====================================================
   ANNIVERSARY COUNTER (setelah hari H)
   ===================================================== */
function initAnniversary() {
  const weddingDate = new Date('2026-03-15T09:00:00').getTime();
  const now = Date.now();

  // Cuma jalan kalau udah lewat hari H
  if (now < weddingDate) return;

  const el = document.getElementById('anniversary-counter');
  if (!el) return;

  const diff = now - weddingDate;
  const days = Math.floor(diff / 86400000);
  const years = Math.floor(days / 365);
  const remainingDays = days % 365;

  el.innerHTML = `
    <div class="anniversary-inner">
      <i class="fas fa-heart"></i>
      <p>${years} tahun, ${remainingDays} hari bersama</p>
    </div>
  `;
}

/* =====================================================
   KEYBOARD SHORTCUT (opsional)
   ===================================================== */
document.addEventListener('keydown', (e) => {
  // Tekan "M" untuk toggle music
  if (e.key === 'm' || e.key === 'M') {
    if (document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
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
   CONSOLE SIGNATURE
   ===================================================== */
console.log('%c✨ ZANA Invitation %c Royal Maroon ',
  'background:#4a0812;color:#e8d5b7;font-family:Cinzel,serif;font-size:14px;padding:6px 12px;border-radius:4px 0 0 4px;',
  'background:#c9a26a;color:#4a0812;font-family:Cinzel,serif;font-size:14px;padding:6px 12px;border-radius:0 4px 4px 0;font-weight:bold;'
);
console.log('%c Theme: Burgundy + Antique Gold', 'color:#8b6f3a;font-style:italic;font-size:11px;');
console.log('%c Dibuat dengan ❤ oleh Roma — hbw.my.id', 'color:#6b0f1a;font-size:11px;');
console.log('%c Mau undangan keren kayak gini? WA: 0838-9389-7346', 'color:#c9a26a;font-weight:bold;font-size:12px;');

/* =====================================================
   END OF SCRIPT — Royal Maroon v1.0
   ===================================================== */

/* =====================================================
   ═══════════ EXTRA SCRIPTS (Standard Premium) ═══════════
   Hashtag + QR + Anniversary
   ===================================================== */

/* ============ WEDDING HASHTAG — Copy ============ */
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

/* ============ QR CHECK-IN — Generator ============ */
function initQRCheckin() {
  const qrEl = document.getElementById('qrcode');
  if (!qrEl) return;

  if (typeof QRCode === 'undefined') {
    qrEl.innerHTML = '<p style="font-size:0.72rem;color:#6b5a4a;text-align:center;padding:20px;">QR library gagal dimuat. Cek koneksi.</p>';
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const tamu = params.get('to') || params.get('dear') || params.get('kepada');
  const guestName = tamu ? decodeURIComponent(tamu.replace(/\+/g, ' ')) : 'Tamu Undangan';

  const qrGuest = document.getElementById('qr-guest-name');
  if (qrGuest) qrGuest.innerText = guestName;

  const token = generateQRToken(guestName);
  const qrData = JSON.stringify({
    n: guestName,
    t: token,
    d: '2026-03-15',
    e: 'andi-sinta'
  });

  qrEl.innerHTML = '';
  try {
    new QRCode(qrEl, {
      text: qrData,
      width: 200,
      height: 200,
      colorDark: '#4a0812',
      colorLight: '#fdf8f3',
      correctLevel: QRCode.CorrectLevel.H
    });
  } catch (err) {
    console.error('QR error:', err);
    qrEl.innerHTML = '<p style="font-size:0.72rem;color:#6b5a4a;text-align:center;padding:20px;">Gagal membuat QR.</p>';
  }
}

function generateQRToken(name) {
  let hash = 0;
  const str = name + '|2026-03-15|zana-invitation';
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  const positive = Math.abs(hash).toString(36).toUpperCase().padStart(8, '0').slice(0, 8);
  return 'ZNA-' + positive;
}

/* ============ ANNIVERSARY COUNTER ============ */
function initAnniversary() {
  const weddingDate = new Date('2026-03-15T09:00:00').getTime();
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

/* ============ INIT ON DOM READY ============ */
document.addEventListener('DOMContentLoaded', () => {
  initQRCheckin();
  initAnniversary();
});

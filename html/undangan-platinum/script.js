/* =====================================================
   ZANA PLATINUM — Script v2 (REBUILD)
   Preloader · Cover · Hero · Music · Nav · Countdown
   Love Spiral · Gallery Coverflow · Lightbox · Partikel
   ===================================================== */

/* ═══ PRELOADER → COVER ═══ */
(function () {
  const preVideo = document.getElementById('preVideo');
  const preloader = document.getElementById('preloader');
  const cover = document.getElementById('cover');

  function showCover() {
    /* 1. Munculin cover DULU (di belakang preloader, z-index lebih rendah) */
    cover.classList.add('show');
    /* 2. Mulai animasi background cover */
    startStarfield();
    startMelati();
    /* 3. Baru fade out preloader — cross-fade mulus */
    setTimeout(() => {
      preloader.classList.add('hide');
    }, 100);
  }
  let triggered = false;
  function trigger() {
    if (triggered) return;
    triggered = true;
    showCover();
  }
  if (preVideo) {
    preVideo.addEventListener('ended', trigger);
    preVideo.addEventListener('error', trigger);
    setTimeout(trigger, 6000);
    preVideo.play().catch(() => setTimeout(trigger, 300));
  } else {
    setTimeout(trigger, 800);
  }
})();

/* ═══ GUEST NAME FROM URL ═══ */
(function () {
  const params = new URLSearchParams(window.location.search);
  const tamu = params.get('to') || params.get('dear') || params.get('kepada');
  if (tamu) {
    const name = decodeURIComponent(tamu.replace(/\+/g, ' '));
    const els = document.querySelectorAll('#guestName, .guest-name-personalize');
    els.forEach(el => el.textContent = name);
  }
})();

/* ═══ OPEN INVITATION ═══ */
function openInvitation() {
  const cover = document.getElementById('cover');
  if (cover) cover.classList.add('slide-up');
  document.body.classList.add('invitation-open');
  document.body.style.overflow = 'auto';
  startMusic();
  setTimeout(() => {
    const hero = document.getElementById('hero');
    if (hero) hero.scrollIntoView({ behavior: 'smooth' });
  }, 400);
}

/* ═══ MUSIC ═══ */
let isPlaying = false;
const musicEl = document.getElementById('bg-music');
function startMusic() {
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
  }).catch(e => console.log('Autoplay blocked:', e));
}
function toggleMusic() {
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
}

/* ═══ STARFIELD ═══ */
function startStarfield() {
  const canvas = document.getElementById('starfield');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);
  const stars = [];
  for (let i = 0; i < 90; i++) {
    stars.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.3 + 0.3,
      vy: Math.random() * 0.12 + 0.03,
      vx: (Math.random() - 0.5) * 0.08,
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: Math.random() * 0.025 + 0.008,
      color: Math.random() > 0.7 ? '#c9a961' : (Math.random() > 0.6 ? '#e8b4a8' : '#ffffff')
    });
  }
  function animate() {
    ctx.fillStyle = 'rgba(5,2,5,0.18)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.y += s.vy; s.x += s.vx; s.pulse += s.pulseSpeed;
      if (s.y > canvas.height + 5) { s.y = -5; s.x = Math.random() * canvas.width; }
      if (s.x < -5) s.x = canvas.width + 5;
      if (s.x > canvas.width + 5) s.x = -5;
      const alpha = 0.35 + 0.5 * Math.sin(s.pulse);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.color;
      ctx.globalAlpha = alpha;
      ctx.shadowBlur = 6;
      ctx.shadowColor = s.color;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(animate);
  }
  animate();
}

/* ═══ MELATI FALLING (partikel gold) ═══ */
function startMelati() {
  const chars = ['✦', '◆', '✧', '❖'];
  setInterval(() => {
    const p = document.createElement('div');
    p.className = 'melati';
    p.textContent = chars[Math.floor(Math.random() * chars.length)];
    p.style.left = (Math.random() * 100) + 'vw';
    p.style.fontSize = (8 + Math.random() * 8) + 'px';
    p.style.animationDuration = (8 + Math.random() * 4) + 's';
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 13000);
  }, 900);
}

/* ═══ HERO GYRO PARALLAX ═══ */
(function () {
  const layers = document.querySelectorAll('.hero-layer');
  if (!layers.length) return;
  let targetX = 0, targetY = 0, currentX = 0, currentY = 0;
  const MAX = 20;
  function updateTarget(nx, ny) { targetX = nx * MAX; targetY = ny * MAX; }
  document.addEventListener('mousemove', (e) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    updateTarget(nx, ny);
  });
  if (window.DeviceOrientationEvent) {
    window.addEventListener('deviceorientation', (e) => {
      if (e.gamma == null || e.beta == null) return;
      const nx = Math.max(-1, Math.min(1, e.gamma / 45));
      const ny = Math.max(-1, Math.min(1, (e.beta - 45) / 45));
      updateTarget(nx, ny);
    }, true);
  }
  function animate() {
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;
    layers.forEach(layer => {
      const depth = parseFloat(layer.dataset.depth) || 1;
      layer.style.transform = `translate3d(${-currentX * depth}px, ${-currentY * depth}px, 0)`;
    });
    requestAnimationFrame(animate);
  }
  animate();
})();

/* ═══ SCROLL PROGRESS ═══ */
(function () {
  const bar = document.getElementById('scroll-progress-bar');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const h = document.documentElement;
    const scrolled = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
    bar.style.width = scrolled + '%';
  });
})();

/* ═══ SCROLL SPY (IntersectionObserver) ═══ */
(function () {
  const sections = document.querySelectorAll('section[id]');
  const dots = document.querySelectorAll('.side-dot');
  const bottomItems = document.querySelectorAll('.bn-item');
  if (!sections.length) return;

  function setActive(id) {
    dots.forEach(d => d.classList.toggle('active', d.dataset.section === id));
    bottomItems.forEach(d => d.classList.toggle('active', d.dataset.section === id));
  }

  /* IntersectionObserver — highlight section yang di tengah viewport */
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        setActive(entry.target.id);
      }
    });
  }, {
    rootMargin: '-40% 0px -55% 0px',
    threshold: 0
  });

  sections.forEach(sec => observer.observe(sec));

  /* Klik nav → scroll smooth */
  [...dots, ...bottomItems].forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActive(target.id);
      }
    });
  });
})();

/* ═══ REVEAL OBSERVER ═══ */
(function () {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('active');
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  document.querySelectorAll('section').forEach(s => obs.observe(s));
  document.querySelectorAll('.reveal-item').forEach(el => obs.observe(el));
})();

/* ═══ HERO SPARKLES ═══ */
(function () {
  const c = document.getElementById('hero-sparkles');
  if (!c) return;
  const emojis = ['✦', '◆', '✧', '❖'];
  for (let i = 0; i < 20; i++) {
    const s = document.createElement('span');
    s.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    s.style.left = Math.random() * 100 + '%';
    s.style.top = Math.random() * 100 + '%';
    s.style.animationDelay = Math.random() * 4 + 's';
    s.style.animationDuration = (3 + Math.random() * 2) + 's';
    s.style.fontSize = (10 + Math.random() * 12) + 'px';
    c.appendChild(s);
  }
})();

/* ═══ COUNTDOWN 3D CUBE ═══ */
(function () {
  const D = window.WEDDING_DATA || {};
  const target = new Date((D.wedding && D.wedding.dateISO) || '2027-06-20T09:00:00').getTime();
  if (isNaN(target)) return;
  const els = {
    d: document.getElementById('cd-days'),
    h: document.getElementById('cd-hours'),
    m: document.getElementById('cd-mins'),
    s: document.getElementById('cd-secs')
  };
  if (!els.d) return;
  function pad(n) { return String(n).padStart(2, '0'); }
  function setVal(el, val) {
    if (!el) return;
    const str = pad(val);
    if (el.textContent !== str) {
      el.classList.remove('tick');
      void el.offsetWidth;
      el.classList.add('tick');
      el.textContent = str;
    }
  }
  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) {
      setVal(els.d, 0); setVal(els.h, 0); setVal(els.m, 0); setVal(els.s, 0);
      return;
    }
    setVal(els.d, Math.floor(diff / 86400000));
    setVal(els.h, Math.floor((diff % 86400000) / 3600000));
    setVal(els.m, Math.floor((diff % 3600000) / 60000));
    setVal(els.s, Math.floor((diff % 60000) / 1000));
  }
  tick();
  setInterval(tick, 1000);
})();

/* ═══ PARTICLE BURST WAYANG (saat flip card) ═══ */
(function () {
  const cards = document.querySelectorAll('.flip-card');
  if (!cards.length) return;
  const CHARS = ['✦', '◆', '✧', '❖', '✶'];
  function burst(x, y) {
    for (let i = 0; i < 16; i++) {
      const p = document.createElement('div');
      p.className = 'wayang-burst';
      p.textContent = CHARS[Math.floor(Math.random() * CHARS.length)];
      p.style.cssText = `
        position: fixed;
        left: ${x}px;
        top: ${y}px;
        color: #c9a961;
        font-size: ${10 + Math.random() * 12}px;
        pointer-events: none;
        z-index: 9999;
        opacity: 1;
        filter: drop-shadow(0 0 8px rgba(201,169,97,0.9));
        transform: translate(-50%, -50%);
        transition: all ${0.8 + Math.random() * 0.6}s cubic-bezier(0.16, 1, 0.3, 1);
      `;
      document.body.appendChild(p);
      const angle = (Math.PI * 2 * i) / 16 + Math.random() * 0.4;
      const dist = 60 + Math.random() * 80;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      requestAnimationFrame(() => {
        p.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${Math.random() * 720 - 360}deg) scale(0.3)`;
        p.style.opacity = '0';
      });
      setTimeout(() => p.remove(), 1600);
    }
  }
  cards.forEach(card => {
    card.addEventListener('click', () => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      setTimeout(() => burst(cx, cy), 200);
    });
  });
})();

/* ═══ LOVE SPIRAL REVEAL ═══ */
(function () {
  const items = document.querySelectorAll('.love-item');
  if (!items.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('active'), i * 100);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -100px 0px' });
  items.forEach(el => obs.observe(el));
})();

/* ═══ GALLERY 3D COVERFLOW ═══ */
(function () {
  const stage = document.getElementById('gallery-coverflow');
  if (!stage) return;
  const D = window.WEDDING_DATA || {};
  const photos = (D.gallery && D.gallery.length) ? D.gallery : [];
  if (!photos.length) return;

  let currentIndex = 0;
  let items = [];
  let isAnimating = false;

  function buildDOM() {
    stage.innerHTML = photos.map((p, i) => `
      <figure class="cover-item" data-index="${i}">
        <img src="${p.src}" alt="" loading="lazy">
        <figcaption>${p.caption || ''}</figcaption>
      </figure>
    `).join('');
    items = Array.from(stage.querySelectorAll('.cover-item'));
    /* Event delegation di stage — lebih kuat dari per-item */
    if (!stage.dataset.clickBound) {
      stage.dataset.clickBound = '1';
      stage.addEventListener('click', (e) => {
        const el = e.target.closest('.cover-item');
        if (!el) return;
        const idx = parseInt(el.dataset.index, 10);
        if (isNaN(idx)) return;
        console.log('👆 Tap item:', idx, 'current:', currentIndex);
        if (idx === currentIndex) {
          if (typeof window.openLightbox === 'function') {
            console.log('✅ Trigger lightbox', idx);
            window.openLightbox(idx);
          }
        } else {
          currentIndex = idx;
          layout();
        }
      });
    }
  }

  function layout() {
    const freshItems = stage.querySelectorAll('.cover-item');
    console.log('🎨 layout() fresh, items:', freshItems.length, 'idx:', currentIndex);
    if (!freshItems.length) return;
    const total = freshItems.length;
    freshItems.forEach((el, i) => {
      let offset = i - currentIndex;
      if (offset > total / 2) offset -= total;
      if (offset < -total / 2) offset += total;
      const abs = Math.abs(offset);
      const sign = offset < 0 ? -1 : 1;
      const x = offset * 130;
      const scale = Math.max(0.55, 1 - abs * 0.18);
      const rotateY = sign * Math.min(60, abs * 22);
      const z = -abs * 180;
      const opacity = Math.max(0.3, 1 - abs * 0.22);
      el.setAttribute('style',
        'transform: translateX(' + x + 'px) translateZ(' + z + 'px) rotateY(' + rotateY + 'deg) scale(' + scale + ');' +
        'opacity: ' + opacity + ';' +
        'z-index: ' + (100 - abs) + ';' +
        'position: absolute;'
      );
      el.classList.toggle('center', offset === 0);
    });
    console.log('✅ layout() done');
  }

  function nav(dir) {
    if (isAnimating) return;
    isAnimating = true;
    currentIndex = (currentIndex + dir + items.length) % items.length;
    layout();
    setTimeout(() => { isAnimating = false; }, 400);
  }

  window.coverflowNav = nav;
  window.debugCoverflowLayout = layout;

  /* Swipe */
  let touchStartX = 0, touchStartY = 0, swiped = false;
  stage.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    swiped = false;
  }, { passive: true });
  stage.addEventListener('touchmove', e => {
    if (swiped) return;
    const dx = Math.abs(e.touches[0].clientX - touchStartX);
    const dy = Math.abs(e.touches[0].clientY - touchStartY);
    if (dx > 40 && dx > dy) swiped = true;
  }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (!swiped) return;
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (diff > 50) nav(-1);
    else if (diff < -50) nav(1);
    swiped = false;
  }, { passive: true });

  buildDOM();
  setTimeout(layout, 100);
  setTimeout(layout, 500);
  setTimeout(layout, 1500);
  setTimeout(layout, 3000);
  window.addEventListener('load', () => setTimeout(layout, 300));
})();

/* ═══ LIGHTBOX 3D ═══ */
(function () {
  const D = window.WEDDING_DATA || {};
  const photos = (D.gallery && D.gallery.length) ? D.gallery : [];
  if (!photos.length) return;

  let currentIndex = 0;
  const lb = document.getElementById('lightbox');
  const img = document.getElementById('lightbox-img');
  const counter = document.getElementById('lb-current');
  const total = document.getElementById('lb-total');
  const thumbs = document.getElementById('lb-thumbs');
  if (!lb || !img) return;

  if (total) total.textContent = photos.length;

  if (thumbs) {
    thumbs.innerHTML = photos.map((p, i) =>
      `<div class="lb-thumb" data-index="${i}"><img src="${p.src}" alt=""></div>`
    ).join('');
    thumbs.querySelectorAll('.lb-thumb').forEach(t => {
      t.addEventListener('click', () => {
        currentIndex = parseInt(t.dataset.index);
        update();
      });
    });
  }

  window.openLightbox = function (i) {
    currentIndex = (typeof i === 'number' && i >= 0) ? i : 0;
    update();
    lb.classList.add('active');
    document.body.style.overflow = 'hidden';
  };
  window.closeLightbox = function () {
    lb.classList.remove('active');
    img.classList.remove('zoomed');
    document.body.style.overflow = '';
  };
  window.nextImage = function () {
    currentIndex = (currentIndex + 1) % photos.length;
    update();
  };
  window.prevImage = function () {
    currentIndex = (currentIndex - 1 + photos.length) % photos.length;
    update();
  };
  window.downloadImage = function () {
    const p = photos[currentIndex];
    if (!p) return;
    const a = document.createElement('a');
    a.href = p.src;
    a.download = (p.caption || 'foto').replace(/\s+/g, '-').toLowerCase() + '.jpg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('📸 Foto diunduh');
  };
  window.shareImage = function () {
    const p = photos[currentIndex];
    if (!p) return;
    const fullUrl = window.location.origin + window.location.pathname.replace(/[^\/]*$/, '') + p.src;
    if (navigator.share) {
      navigator.share({ title: 'Momen Bahagia', text: 'Lihat momen kami 💎', url: fullUrl }).catch(() => {});
    } else {
      navigator.clipboard.writeText(fullUrl);
      showToast('Link disalin');
    }
  };

  function update() {
    const p = photos[currentIndex];
    if (!p) return;
    img.src = p.src;
    img.classList.remove('zoomed');
    if (counter) counter.textContent = currentIndex + 1;
    if (thumbs) thumbs.querySelectorAll('.lb-thumb').forEach((t, i) => {
      t.classList.toggle('active', i === currentIndex);
      if (i === currentIndex) t.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    });
  }

  img.addEventListener('click', () => img.classList.toggle('zoomed'));
  const bd = lb.querySelector('.lightbox-backdrop');
  if (bd) bd.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') nextImage();
    if (e.key === 'ArrowLeft') prevImage();
  });

  let tStart = 0;
  lb.addEventListener('touchstart', e => { tStart = e.changedTouches[0].screenX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    const diff = tStart - e.changedTouches[0].screenX;
    if (Math.abs(diff) < 60) return;
    if (diff > 0) nextImage();
    else prevImage();
  }, { passive: true });
})();

/* ═══ TOAST + COPY ═══ */
let toastTimer;
function showToast(msg) {
  const toast = document.getElementById('toast');
  const msgEl = document.getElementById('toast-msg');
  if (!toast || !msgEl) return;
  msgEl.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}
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
  }).catch(() => showToast('Gagal menyalin'));
}
function copyHashtag() {
  const el = document.getElementById('hashtag-text');
  if (!el) return;
  navigator.clipboard.writeText(el.textContent.trim()).then(() => {
    showToast('✨ Hashtag disalin');
  });
}
function saveToCalendar() {
  const D = window.WEDDING_DATA || {};
  const w = D.wedding || {};
  const v = D.venue || {};
  const date = new Date(w.dateISO || '2027-06-20T09:00:00');
  const start = date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const end = new Date(date.getTime() + 5 * 60 * 60 * 1000).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ZANA Platinum//ID',
    'BEGIN:VEVENT',
    'UID:' + Date.now() + '@zana-platinum',
    'DTSTAMP:' + start,
    'DTSTART:' + start,
    'DTEND:' + end,
    'SUMMARY:Pernikahan ' + (D.groom && D.groom.name) + ' & ' + (D.bride && D.bride.name),
    'LOCATION:' + (v.name || ''),
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'wedding.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('📅 Disimpan ke kalender');
}

/* ═══ CONSOLE SIGNATURE ═══ */
console.log(
  '%c👑 ZANA PLATINUM %c Adat Jawa ',
  'background:linear-gradient(135deg,#8b6f2a,#c9a961,#f4e4c1,#c9a961,#8b6f2a);color:#050205;font-family:Cinzel,serif;font-size:13px;font-weight:700;padding:8px 16px;border-radius:4px 0 0 4px;letter-spacing:3px;',
  'background:#050205;color:#c9a961;font-family:Cinzel,serif;font-size:13px;font-weight:700;padding:8px 16px;border-radius:0 4px 4px 0;letter-spacing:3px;border:1px solid #c9a961;'
);

/* ═══ RSVP + UCAPAN (Firebase + Fallback localStorage) ═══ */
(function () {
  const form = document.getElementById('guest-form');
  const listEl = document.getElementById('guest-list');
  if (!listEl) return;

  /* Storage: Firebase kalau ada, kalau engga localStorage */
  const USE_FIREBASE = typeof firebase !== 'undefined' && typeof db !== 'undefined';
  const STORAGE_KEY = 'zana_platinum_guests_' + ((window.WEDDING_DATA && window.WEDDING_DATA.slug) || 'platinum');

  function loadGuests() {
    if (USE_FIREBASE) {
      /* Firebase realtime */
      try {
        db.ref('guests_' + ((window.WEDDING_DATA && window.WEDDING_DATA.slug) || 'platinum')).on('value', (snap) => {
          const data = snap.val() || {};
          const guests = Object.values(data).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
          renderGuests(guests);
        }, (err) => {
          console.warn('Firebase error, fallback localStorage:', err);
          renderLocal();
        });
      } catch (e) {
        console.warn('Firebase init error, fallback:', e);
        renderLocal();
      }
    } else {
      renderLocal();
    }
  }

  function renderLocal() {
    const guests = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    renderGuests(guests.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)));
  }

  function renderGuests(guests) {
    /* Update stats */
    let hadir = 0, tidak = 0, ragu = 0;
    guests.forEach(g => {
      if (g.attendance === 'hadir') hadir++;
      else if (g.attendance === 'tidak-hadir') tidak++;
      else ragu++;
    });
    const statH = document.getElementById('stat-hadir');
    const statT = document.getElementById('stat-tidak');
    const statR = document.getElementById('stat-ragu');
    if (statH) statH.textContent = hadir;
    if (statT) statT.textContent = tidak;
    if (statR) statR.textContent = ragu;

    if (guests.length === 0) {
      listEl.innerHTML = '<div class="guest-loading"><i class="fas fa-gem"></i> Belum ada ucapan. Jadilah yang pertama!</div>';
      return;
    }

    listEl.innerHTML = guests.map(g => {
      const initial = (g.name || '?').charAt(0).toUpperCase();
      const badgeClass = g.attendance || '';
      const badgeLabel = { 'hadir': 'Hadir', 'tidak-hadir': 'Tidak Hadir', 'ragu': 'Ragu' }[g.attendance] || '';
      return `
        <div class="guest-item">
          <div class="guest-avatar">${escapeHtml(initial)}</div>
          <div class="guest-body">
            <div class="guest-header">
              <strong>${escapeHtml(g.name || 'Anonim')}</strong>
              <span class="guest-badge ${badgeClass}">${badgeLabel}</span>
            </div>
            <p class="guest-msg">${escapeHtml(g.message || '')}</p>
            <small class="guest-time">${timeAgo(g.timestamp)}</small>
          </div>
        </div>
      `;
    }).join('');
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, m => ({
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

  /* Submit handler */
  window.submitGuest = function (e) {
    e.preventDefault();
    const btn = document.getElementById('btn-submit-guest');
    const nameEl = document.getElementById('g-name');
    const msgEl = document.getElementById('g-message');
    const attEl = document.querySelector('input[name="attendance"]:checked');
    if (!nameEl || !msgEl || !attEl || !btn) return;

    const name = nameEl.value.trim();
    const message = msgEl.value.trim();
    const attendance = attEl.value;
    if (!name || !message) {
      showToast('⚠️ Nama & ucapan wajib diisi');
      return;
    }

    const data = { name, message, attendance, timestamp: Date.now() };

    btn.disabled = true;
    const originalHTML = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Mengirim...';

    const done = () => {
      showToast('💎 Terima kasih atas ucapan Anda');
      form.reset();
      const cc = document.getElementById('char-count');
      if (cc) cc.textContent = '0';
      btn.disabled = false;
      btn.innerHTML = originalHTML;
      burstConfetti();
    };

    /* Timeout fallback — kalau 3 detik gak resolve, save local aja */
    let resolved = false;
    const safetyTimeout = setTimeout(() => {
      if (resolved) return;
      resolved = true;
      console.warn('Firebase timeout, fallback localStorage');
      saveLocal(data);
      done();
    }, 3000);

    const finish = () => {
      if (resolved) return;
      resolved = true;
      clearTimeout(safetyTimeout);
      done();
    };

    if (USE_FIREBASE) {
      try {
        db.ref('guests_' + ((window.WEDDING_DATA && window.WEDDING_DATA.slug) || 'platinum')).push(data)
          .then(() => { finish(); })
          .catch(err => {
            console.warn('Firebase push error:', err);
            clearTimeout(safetyTimeout);
            saveLocal(data);
            finish();
          });
      } catch (e) {
        console.warn('Firebase exception:', e);
        clearTimeout(safetyTimeout);
        saveLocal(data);
        finish();
      }
    } else {
      clearTimeout(safetyTimeout);
      saveLocal(data);
      finish();
    }
  };

  function saveLocal(data) {
    const guests = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    guests.push(data);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(guests));
    renderLocal();
  }

  /* Char counter */
  const msgInput = document.getElementById('g-message');
  if (msgInput) {
    msgInput.addEventListener('input', () => {
      const c = document.getElementById('char-count');
      if (c) c.textContent = msgInput.value.length;
    });
  }

  /* Confetti effect */
  function burstConfetti() {
    const colors = ['#c9a961', '#f4e4c1', '#e8b4a8', '#8b6f2a'];
    for (let i = 0; i < 30; i++) {
      const p = document.createElement('div');
      const size = 6 + Math.random() * 6;
      p.style.cssText = `
        position: fixed;
        left: 50%; top: 50%;
        width: ${size}px; height: ${size}px;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        transform: translate(-50%, -50%) rotate(${Math.random() * 360}deg);
        pointer-events: none;
        z-index: 99999;
        box-shadow: 0 0 8px currentColor;
        transition: all ${1.2 + Math.random() * 0.8}s cubic-bezier(0.16, 1, 0.3, 1);
        opacity: 1;
        border-radius: 1px;
      `;
      document.body.appendChild(p);
      const angle = Math.random() * Math.PI * 2;
      const dist = 100 + Math.random() * 250;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 100;
      requestAnimationFrame(() => {
        p.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${Math.random() * 720}deg) scale(0.3)`;
        p.style.opacity = '0';
      });
      setTimeout(() => p.remove(), 2200);
    }
  }

  /* Init */
  loadGuests();
})();

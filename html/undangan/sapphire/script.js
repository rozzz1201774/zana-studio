/* ============================================================
   💎 ROYAL SAPPHIRE — Art Deco Script
   ============================================================ */
(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);

  /* ==================== SPARKLE CANVAS ==================== */
  function initSparkles() {
    const canvas = $('#sparkleCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let sparkles = [];
    let w, h;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const count = Math.min(60, Math.floor(w / 20));
      sparkles = [];
      for (let i = 0; i < count; i++) {
        sparkles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: 1 + Math.random() * 2,
          phase: Math.random() * Math.PI * 2,
          speed: 0.005 + Math.random() * 0.01,
          opacity: 0.3 + Math.random() * 0.5
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const s of sparkles) {
        s.phase += s.speed;
        const alpha = s.opacity * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = `rgba(212, 175, 120, ${alpha})`;
        ctx.fillRect(-s.size, -s.size, s.size * 2, s.size * 2);
        // Glow
        ctx.fillStyle = `rgba(212, 175, 120, ${alpha * 0.2})`;
        ctx.fillRect(-s.size * 2, -s.size * 2, s.size * 4, s.size * 4);
        ctx.restore();
      }
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    draw();
  }
  initSparkles();

  /* ==================== PRELOADER ==================== */
  window.addEventListener('load', () => {
    setTimeout(() => {
      $('#preloader')?.classList.add('done');
      startCoverAnimation();
    }, 2200);
  });

  /* ==================== COVER — SHINE SWEEP LETTER REVEAL ==================== */
  function splitToLetters(el) {
    const text = el.dataset.text || '';
    el.innerHTML = '';
    [...text].forEach((ch, i) => {
      const span = document.createElement('span');
      span.className = 'letter';
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      span.setAttribute('data-char', ch === ' ' ? '\u00A0' : ch);
      span.style.animationDelay = `${0.8 + i * 0.06}s`;
      el.appendChild(span);
    });
  }

  function startCoverAnimation() {
    $$('.name-part').forEach((el) => splitToLetters(el));
  }

  /* ==================== GUEST NAME ==================== */
  const params = new URLSearchParams(window.location.search);
  const guest = params.get('to') || params.get('kepada') || params.get('nama');
  if (guest) {
    const g = $('#guestName');
    if (g) g.textContent = decodeURIComponent(guest.replace(/\+/g, ' '));
  }

  /* ==================== OPEN ==================== */
  const openBtn = $('#openBtn');
  const cover = $('#cover');
  const iris = $('#iris');
  const main = $('#main');
  const musicBtn = $('#musicBtn');
  const sideDots = $('#sideDots');
  const bottomNav = $('#bottomNav');
  const audio = new Audio('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3');
  audio.loop = true;
  audio.volume = 0.3;

  function burstSparkles(x, y) {
    const count = 30;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const distance = 100 + Math.random() * 320;
      const p = document.createElement('div');
      p.className = 'sparkle';
      const size = 6 + Math.random() * 10;
      p.style.width = size + 'px';
      p.style.height = size + 'px';
      p.style.left = x + 'px';
      p.style.top = y + 'px';
      p.style.setProperty('--tx', Math.cos(angle) * distance + 'px');
      p.style.setProperty('--ty', Math.sin(angle) * distance + 'px');
      p.style.animationDelay = Math.random() * 0.15 + 's';
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 2200);
    }
  }

  openBtn?.addEventListener('click', () => {
    const rect = openBtn.getBoundingClientRect();
    burstSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2);

    openBtn.style.transform = 'scale(0.95)';
    setTimeout(() => openBtn.style.transform = '', 200);

    audio.play().then(() => musicBtn?.classList.add('playing')).catch(() => {});

    // Iris transition (circle expand from center)
    setTimeout(() => {
      iris?.classList.add('open');
      cover?.classList.add('hidden');
      document.body.classList.remove('locked');
    }, 300);

    setTimeout(() => {
      main?.classList.add('visible');
      musicBtn?.classList.add('visible');
      sideDots?.classList.add('visible');
      bottomNav?.classList.add('visible');
      triggerReveals();
    }, 900);

    setTimeout(() => { if (iris) iris.style.display = 'none'; }, 2200);
  });

  document.body.classList.add('locked');

  /* ==================== MUSIC ==================== */
  musicBtn?.addEventListener('click', () => {
    if (audio.paused) {
      audio.play().catch(() => {});
      musicBtn.classList.add('playing');
    } else {
      audio.pause();
      musicBtn.classList.remove('playing');
    }
  });

  /* ==================== BLUR REVEAL ==================== */
  const revealObserver = ('IntersectionObserver' in window)
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('show');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' })
    : null;

  function triggerReveals() {
    $$('.blur-reveal').forEach((el) => {
      if (revealObserver) revealObserver.observe(el);
      else el.classList.add('show');
    });
  }

  /* ==================== RIPPLE EFFECT ON TAP ==================== */
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.ripple-btn')) return;
    const btn = e.target.closest('.ripple-btn');
    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement('span');
    const size = Math.max(rect.width, rect.height) * 2;
    ripple.style.position = 'absolute';
    ripple.style.width = size + 'px';
    ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
    ripple.style.background = 'radial-gradient(circle, rgba(255,255,255,0.5), transparent 70%)';
    ripple.style.borderRadius = '50%';
    ripple.style.pointerEvents = 'none';
    ripple.style.transform = 'scale(0)';
    ripple.style.opacity = '1';
    ripple.style.transition = 'transform 0.7s ease, opacity 0.7s ease';
    ripple.style.zIndex = '0';
    btn.style.position = 'relative';
    btn.style.overflow = 'hidden';
    btn.appendChild(ripple);
    requestAnimationFrame(() => {
      ripple.style.transform = 'scale(1)';
      ripple.style.opacity = '0';
    });
    setTimeout(() => ripple.remove(), 800);
  });

  /* ==================== COUNTDOWN ==================== */
  const weddingDate = new Date('2027-02-20T08:00:00').getTime();

  function updateCountdown() {
    const diff = weddingDate - Date.now();
    if (diff < 0) {
      ['cdDays', 'cdHours', 'cdMins', 'cdSecs'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.textContent = '00';
      });
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);

    setNum('cdDays', days);
    setNum('cdHours', hours);
    setNum('cdMins', mins);
    setNum('cdSecs', secs);
  }

  function setNum(id, n) {
    const el = document.getElementById(id);
    if (!el) return;
    const val = String(n).padStart(2, '0');
    if (el.textContent !== val) {
      el.textContent = val;
      el.style.transform = 'rotate(-45deg) scale(1.15)';
      el.style.color = 'var(--champagne)';
      setTimeout(() => {
        el.style.transform = 'rotate(-45deg)';
        el.style.color = '';
      }, 250);
    }
  }

  // setInterval(updateCountdown, 1000); // DISABLED
  updateCountdown();

  /* ==================== RSVP ==================== */
  const form = $('#rsvpForm');
  const list = $('#rsvpList');
  const STORAGE = 'zana_sapphire_dimas_larissa';

  const DEFAULT_MSGS = [
    { name: 'Andi Wijaya', attendance: 'Hadir', message: 'Barakallahu lakuma wa baraka alaikuma. Selamat menempuh hidup baru, Dimas & Larissa! Semoga menjadi keluarga sakinah, mawaddah, warahmah.' },
    { name: 'Keluarga Hartono', attendance: 'Hadir', message: 'Masya Allah, akhirnya Dimas menikah juga. Selamat ya! Kami sekeluarga insya Allah hadir. Sampai jumpa di hari H.' },
    { name: 'Michelle Angelica', attendance: 'Hadir', message: 'Congrats ya Larissa sayang! Akhirnya kamu menemukan belahan jiwamu. Semoga bahagia selalu sampai kakek nenek. Love you!' },
    { name: 'Pak Hendro & Keluarga', attendance: 'Ragu-ragu', message: 'Selamat ya Dimas. Insya Allah kami hadir, tapi tunggu konfirmasi lagi ya karena ada acara keluarga.' },
    { name: 'Rendra Pratama', attendance: 'Tidak Hadir', message: 'Maaf banget Dimas, aku lagi di Melbourne. Doa terbaik dari jauh untuk kalian berdua. Semoga langgeng selalu. 💐' }
  ];

  function getMsgs() {
    try {
      const stored = localStorage.getItem(STORAGE);
      if (stored) return JSON.parse(stored);
      localStorage.setItem(STORAGE, JSON.stringify(DEFAULT_MSGS));
      return DEFAULT_MSGS;
    } catch { return DEFAULT_MSGS; }
  }
  function saveMsgs(arr) { localStorage.setItem(STORAGE, JSON.stringify(arr)); }
  function escHtml(s) {
    const d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }
  function renderMsgs() {
    if (!list) return;
    const msgs = getMsgs();
    list.innerHTML = msgs.map((m) => {
      const cls = m.attendance.toLowerCase().replace(/\s/g, '-');
      return `
        <div class="rsvp-item">
          <div class="rsvp-head">
            <span class="rsvp-name">${escHtml(m.name)}</span>
            <span class="rsvp-tag ${cls}">${escHtml(m.attendance)}</span>
          </div>
          ${m.message ? `<p class="rsvp-text">${escHtml(m.message)}</p>` : ''}
        </div>
      `;
    }).join('');
  }

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#rsvpName').value.trim();
    const attendance = $('#rsvpAttendance').value;
    const message = $('#rsvpMsg').value.trim();
    if (!name || !attendance) return;

    const msgs = getMsgs();
    msgs.unshift({ name, attendance, message, time: Date.now() });
    saveMsgs(msgs);
    renderMsgs();
    form.reset();

    const btn = form.querySelector('.submit-btn');
    const orig = btn.innerHTML;
    btn.classList.add('sent');
    btn.innerHTML = '<span>TERKIRIM!</span><i class="fa-solid fa-check"></i>';
    setTimeout(() => { btn.classList.remove('sent'); btn.innerHTML = orig; }, 2200);
  });

  renderMsgs();

  /* ==================== COPY REKENING ==================== */
  $$('.gift-deco-copy').forEach((btn) => {
    btn.addEventListener('click', () => {
      const el = document.getElementById(btn.dataset.target);
      if (!el) return;
      const text = el.textContent.trim();

      const done = () => {
        const orig = btn.innerHTML;
        btn.classList.add('copied');
        btn.innerHTML = '<i class="fa-solid fa-check"></i> TERSALIN';
        setTimeout(() => { btn.classList.remove('copied'); btn.innerHTML = orig; }, 2000);
      };

      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(done).catch(() => {});
      } else {
        const t = document.createElement('textarea');
        t.value = text;
        document.body.appendChild(t);
        t.select();
        try { document.execCommand('copy'); done(); } catch {}
        document.body.removeChild(t);
      }
    });
  });

  /* ==================== LIGHTBOX ==================== */
  const lb = $('#lightbox');
  const lbImg = $('#lbImg');
  const lbCount = $('#lbCount');
  const items = $$('.portrait-card');
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  let lbIndex = 0;

  function openLB(i) {
    if (!lb || !items[i]) return;
    lbIndex = i;
    const src = items[i].dataset.src || items[i].querySelector('img').src;
    lbImg.src = src;
    lbCount.textContent = `${ROMAN[i] || (i + 1)} / ${ROMAN[items.length - 1] || items.length}`;
    lb.classList.add('show');
    document.body.style.overflow = 'hidden';
  }
  function closeLB() {
    lb?.classList.remove('show');
    document.body.style.overflow = '';
  }
  function navLB(dir) {
    lbIndex = (lbIndex + dir + items.length) % items.length;
    const src = items[lbIndex].dataset.src || items[lbIndex].querySelector('img').src;
    lbImg.style.opacity = '0';
    setTimeout(() => {
      lbImg.src = src;
      lbImg.style.opacity = '1';
      lbCount.textContent = `${ROMAN[lbIndex] || (lbIndex + 1)} / ${ROMAN[items.length - 1] || items.length}`;
    }, 200);
  }

  items.forEach((el, i) => el.addEventListener('click', () => openLB(i)));

  $('#lbClose')?.addEventListener('click', closeLB);
  $('#lbPrev')?.addEventListener('click', () => navLB(-1));
  $('#lbNext')?.addEventListener('click', () => navLB(1));
  lb?.addEventListener('click', (e) => { if (e.target === lb) closeLB(); });

  document.addEventListener('keydown', (e) => {
    if (!lb?.classList.contains('show')) return;
    if (e.key === 'Escape') closeLB();
    if (e.key === 'ArrowLeft') navLB(-1);
    if (e.key === 'ArrowRight') navLB(1);
  });

  let touchStartX = 0;
  lb?.addEventListener('touchstart', (e) => touchStartX = e.touches[0].clientX, { passive: true });
  lb?.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) navLB(dx > 0 ? -1 : 1);
  }, { passive: true });

  /* ==================== PORTRAIT DRAG SCROLL ==================== */
  const portraitScroll = $('#portraitScroll');
  if (portraitScroll && window.matchMedia('(hover: hover)').matches) {
    let isDown = false;
    let startX, scrollLeft;
    portraitScroll.addEventListener('mousedown', (e) => {
      isDown = true;
      portraitScroll.style.cursor = 'grabbing';
      startX = e.pageX - portraitScroll.offsetLeft;
      scrollLeft = portraitScroll.scrollLeft;
    });
    portraitScroll.addEventListener('mouseleave', () => { isDown = false; portraitScroll.style.cursor = 'grab'; });
    portraitScroll.addEventListener('mouseup', () => { isDown = false; portraitScroll.style.cursor = 'grab'; });
    portraitScroll.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - portraitScroll.offsetLeft;
      const walk = (x - startX) * 1.5;
      portraitScroll.scrollLeft = scrollLeft - walk;
    });
  }

  /* ==================== SCROLL PROGRESS ==================== */
  const progress = $('#progress');
  window.addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? (window.scrollY / h) * 100 : 0;
    if (progress) progress.style.width = pct + '%';
  }, { passive: true });

  /* ==================== ACTIVE NAV ==================== */
  const sections = ['cover', 'couple', 'countdown', 'events', 'story', 'gallery', 'rsvp', 'gift'];
  const dots = $$('.side-dots .dot');
  const bnItems = $$('.bn-item');

  function updateActive() {
    let current = 'cover';
    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.4) current = id;
    });
    dots.forEach((d) => {
      const href = d.getAttribute('href')?.replace('#', '');
      d.classList.toggle('active', href === current);
    });
    bnItems.forEach((b) => {
      b.classList.toggle('active', b.dataset.nav === current);
    });
  }
  window.addEventListener('scroll', updateActive, { passive: true });
  updateActive();

  /* ==================== SMOOTH SCROLL ==================== */
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const y = target.getBoundingClientRect().top + window.scrollY - 20;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });

  /* ==================== SIGNATURE ==================== */
  console.log(
    '%c ✦ ZANA STUDIO %c Royal Sapphire — Dimas & Larissa ✦ ',
    'background: linear-gradient(135deg,#D4AF78,#A88854);color:#0A1628;padding:6px 12px;border-radius:6px 0 0 6px;font-weight:bold;letter-spacing:2px;',
    'background:#0A1628;color:#D4AF78;padding:6px 12px;border-radius:0 6px 6px 0;font-weight:bold;letter-spacing:2px;'
  );
  console.log('%c Crafted by Roma ✦ — Art Deco Edition', 'color:#6B7688;font-style:italic;letter-spacing:1px;');

})();

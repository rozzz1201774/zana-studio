/* ============================================================
   🌸 BLUSH ROMANCE — Script
   ============================================================ */
(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);

  /* ==================== PETAL CANVAS ==================== */
  function initPetals() {
    const canvas = $('#petalCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let petals = [];
    let w, h;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const count = Math.min(40, Math.floor(w / 25));
      petals = [];
      for (let i = 0; i < count; i++) {
        petals.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: 6 + Math.random() * 8,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.02,
          vx: (Math.random() - 0.5) * 0.4,
          vy: 0.3 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2,
          sway: 0.8 + Math.random() * 1.5,
          opacity: 0.35 + Math.random() * 0.4,
          hue: Math.random() > 0.5 ? '#E8A8B0' : '#F8D7DA'
        });
      }
    }

    function drawPetal(x, y, size, rot, opacity, hue) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = opacity;
      // Petal shape (rounded teardrop)
      ctx.fillStyle = hue;
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.bezierCurveTo(size * 0.9, -size * 0.6, size * 0.9, size * 0.6, 0, size);
      ctx.bezierCurveTo(-size * 0.9, size * 0.6, -size * 0.9, -size * 0.6, 0, -size);
      ctx.fill();
      // Center vein
      ctx.strokeStyle = 'rgba(212, 134, 143, 0.3)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.6);
      ctx.lineTo(0, size * 0.6);
      ctx.stroke();
      ctx.restore();
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const p of petals) {
        p.phase += 0.01;
        p.x += p.vx + Math.sin(p.phase) * p.sway * 0.2;
        p.y += p.vy;
        p.rot += p.rotSpeed;

        if (p.y > h + 30) {
          p.y = -30;
          p.x = Math.random() * w;
        }
        if (p.x < -30) p.x = w + 30;
        if (p.x > w + 30) p.x = -30;

        drawPetal(p.x, p.y, p.size, p.rot, p.opacity, p.hue);
      }
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    draw();
  }
  initPetals();

  /* ==================== PRELOADER ==================== */
  window.addEventListener('load', () => {
    setTimeout(() => {
      $('#preloader')?.classList.add('done');
      startCoverAnimation();
    }, 2400);
  });

  /* ==================== COVER LETTER GLOW REVEAL ==================== */
  function splitToLetters(el) {
    const text = el.dataset.text || '';
    el.innerHTML = '';
    [...text].forEach((ch, i) => {
      const span = document.createElement('span');
      span.className = 'letter';
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      span.style.animationDelay = `${0.8 + i * 0.07}s`;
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

  /* ==================== OPEN INVITATION ==================== */
  const openBtn = $('#openBtn');
  const cover = $('#cover');
  const mist = $('#mist');
  const main = $('#main');
  const musicBtn = $('#musicBtn');
  const sideDots = $('#sideDots');
  const bottomNav = $('#bottomNav');
  const audio = new Audio('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3');
  audio.loop = true;
  audio.volume = 0.32;

  function burstPetals(x, y) {
    const count = 35;
    const colors = ['#E8A8B0', '#F8D7DA', '#D4868F', '#E8C4A8', '#EFC9C3'];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const distance = 120 + Math.random() * 340;
      const p = document.createElement('div');
      p.className = 'btn-petal';
      p.style.left = x + 'px';
      p.style.top = y + 'px';
      p.style.setProperty('--tx', Math.cos(angle) * distance + 'px');
      p.style.setProperty('--ty', Math.sin(angle) * distance + 'px');
      p.style.animationDelay = Math.random() * 0.2 + 's';
      p.style.background = colors[Math.floor(Math.random() * colors.length)];
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 2200);
    }
  }

  openBtn?.addEventListener('click', () => {
    const rect = openBtn.getBoundingClientRect();
    burstPetals(rect.left + rect.width / 2, rect.top + rect.height / 2);

    openBtn.style.transform = 'scale(0.95)';
    setTimeout(() => openBtn.style.transform = '', 200);

    audio.play().then(() => musicBtn?.classList.add('playing')).catch(() => {});

    // Mist bloom transition
    setTimeout(() => mist?.classList.add('open'), 300);
    setTimeout(() => {
      cover?.classList.add('hidden');
      document.body.classList.remove('locked');
    }, 800);
    setTimeout(() => {
      main?.classList.add('visible');
      musicBtn?.classList.add('visible');
      sideDots?.classList.add('visible');
      bottomNav?.classList.add('visible');
      triggerReveals();
    }, 1400);
    setTimeout(() => {
      mist?.classList.add('fade');
    }, 1800);
    setTimeout(() => {
      if (mist) mist.style.display = 'none';
      // Draw SVG paths
      $$('.wreath-ring').forEach((el) => el.classList.add('drawn'));
      $$('.wreath-roses').forEach((el) => el.classList.add('drawn'));
      $$('.curve-line').forEach((el) => el.classList.add('drawn'));
    }, 2400);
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
            // Draw wreath inside if present
            entry.target.querySelectorAll?.('.wreath-ring, .wreath-roses').forEach((el) => el.classList.add('drawn'));
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -80px 0px' })
    : null;

  function triggerReveals() {
    $$('.blur-reveal').forEach((el) => {
      if (revealObserver) revealObserver.observe(el);
      else el.classList.add('show');
    });
    $$('.person-oval').forEach((el) => {
      if (revealObserver) revealObserver.observe(el);
    });
    // Draw the curve when story section visible
    const storySection = document.getElementById('story');
    if (storySection && revealObserver) {
      revealObserver.observe(storySection);
    }
  }

  /* ==================== COUNTDOWN ==================== */
  const weddingDate = new Date('2027-03-14T08:00:00').getTime();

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
      el.style.transform = 'scale(1.15)';
      el.style.color = 'var(--rose-deep)';
      setTimeout(() => {
        el.style.transform = '';
        el.style.color = '';
      }, 250);
    }
  }

  // setInterval(updateCountdown, 1000); // DISABLED
  updateCountdown();

  /* ==================== RSVP ==================== */
  const form = $('#rsvpForm');
  const list = $('#rsvpList');
  const STORAGE = 'zana_blush_arka_keisha';

  const DEFAULT_MSGS = [
    { name: 'Nadia & Reza', attendance: 'Hadir', message: 'Barakallahu lakuma wa baraka alaikuma. Selamat ya kalian berdua! Akhirnya Keisha menikah juga. See you di hari H ya!' },
    { name: 'Keluarga Wibowo', attendance: 'Hadir', message: 'Selamat ya Arka! Kami sekeluarga insya Allah hadir. Semoga menjadi keluarga sakinah mawaddah warahmah.' },
    { name: 'Amelia Putri', attendance: 'Hadir', message: 'Congrats ya Keisha sayang! Akhirnya kamu menemukan belahan jiwamu. Bahagia selalu ya, love you!' },
    { name: 'Bapak Sutrisno', attendance: 'Ragu-ragu', message: 'Selamat ya Arka. Insya Allah saya hadir, tapi tunggu konfirmasi lagi ya karena ada urusan mendadak.' },
    { name: 'Jessica Wijaya', attendance: 'Tidak Hadir', message: 'Maaf ya Keisha, aku lagi di Singapore. Doa terbaik dari jauh untuk kalian berdua. Bahagia selalu! 💐' }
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
    btn.innerHTML = '<span>Terkirim!</span><i class="fa-solid fa-check"></i>';
    setTimeout(() => { btn.classList.remove('sent'); btn.innerHTML = orig; }, 2200);
  });

  renderMsgs();

  /* ==================== COPY REKENING ==================== */
  $$('.env-copy').forEach((btn) => {
    btn.addEventListener('click', () => {
      const el = document.getElementById(btn.dataset.target);
      if (!el) return;
      const text = el.textContent.trim();

      const done = () => {
        const orig = btn.innerHTML;
        btn.classList.add('copied');
        btn.innerHTML = '<i class="fa-solid fa-check"></i> Tersalin';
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
  const items = $$('.m-item');
  let lbIndex = 0;

  function openLB(i) {
    if (!lb || !items[i]) return;
    lbIndex = i;
    const src = items[i].dataset.src || items[i].querySelector('img').src;
    lbImg.src = src;
    lbCount.textContent = `${i + 1} / ${items.length}`;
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
      lbCount.textContent = `${lbIndex + 1} / ${items.length}`;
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
    '%c ✦ ZANA STUDIO %c Blush Romance — Arka & Keisha ✦ ',
    'background: linear-gradient(135deg,#E8A8B0,#D4868F);color:#fff;padding:6px 12px;border-radius:6px 0 0 6px;font-weight:bold;letter-spacing:2px;',
    'background:#4A2C33;color:#F8D7DA;padding:6px 12px;border-radius:0 6px 6px 0;font-weight:bold;letter-spacing:2px;'
  );
  console.log('%c Crafted by Roma ✦ — Romantic Edition', 'color:#B89AA0;font-style:italic;letter-spacing:1px;');

})();

/* ============================================================
   🌿 BOTANICAL SAGE v2 — Editorial Script
   ============================================================ */
(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);

  /* ==================== FLOATING LEAVES ==================== */
  function initLeaves() {
    const canvas = $('#leafCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let leaves = [];
    let w, h;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const count = Math.min(35, Math.floor(w / 30));
      leaves = [];
      for (let i = 0; i < count; i++) {
        leaves.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: 5 + Math.random() * 8,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.015,
          vx: (Math.random() - 0.5) * 0.25,
          vy: 0.15 + Math.random() * 0.3,
          phase: Math.random() * Math.PI * 2,
          sway: 0.6 + Math.random() * 1.2,
          opacity: 0.25 + Math.random() * 0.35
        });
      }
    }

    function drawLeaf(x, y, size, rot, opacity) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = opacity;
      ctx.fillStyle = '#7C8B6F';
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.bezierCurveTo(size * 0.7, -size * 0.4, size * 0.7, size * 0.4, 0, size);
      ctx.bezierCurveTo(-size * 0.7, size * 0.4, -size * 0.7, -size * 0.4, 0, -size);
      ctx.fill();
      ctx.restore();
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const l of leaves) {
        l.phase += 0.008;
        l.x += l.vx + Math.sin(l.phase) * l.sway * 0.15;
        l.y += l.vy;
        l.rot += l.rotSpeed;
        if (l.y > h + 30) { l.y = -30; l.x = Math.random() * w; }
        if (l.x < -30) l.x = w + 30;
        if (l.x > w + 30) l.x = -30;
        drawLeaf(l.x, l.y, l.size, l.rot, l.opacity);
      }
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    draw();
  }
  initLeaves();

  /* ==================== PRELOADER ==================== */
  window.addEventListener('load', () => {
    setTimeout(() => {
      $('#preloader')?.classList.add('done');
      startCoverAnimation();
    }, 2200);
  });

  /* ==================== COVER — LETTER BLUR REVEAL ==================== */
  function splitToLetters(el) {
    const text = el.dataset.text || '';
    el.innerHTML = '';
    [...text].forEach((ch, i) => {
      const span = document.createElement('span');
      span.className = 'letter';
      span.textContent = ch === ' ' ? '\u00A0' : ch;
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
  const curtain = $('#curtain');
  const main = $('#main');
  const musicBtn = $('#musicBtn');
  const sideDots = $('#sideDots');
  const bottomNav = $('#bottomNav');
  const audio = new Audio('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3');
  audio.loop = true;
  audio.volume = 0.3;

  function burstPetals(x, y) {
    const count = 35;
    const colors = ['#7C8B6F', '#9DAA8E', '#C4CDB5', '#B8825A', '#D4A582'];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const distance = 120 + Math.random() * 340;
      const p = document.createElement('div');
      p.className = 'petal';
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

    setTimeout(() => curtain?.classList.add('open'), 300);
    setTimeout(() => {
      cover?.classList.add('hidden');
      document.body.classList.remove('locked');
    }, 500);
    setTimeout(() => {
      main?.classList.add('visible');
      musicBtn?.classList.add('visible');
      sideDots?.classList.add('visible');
      bottomNav?.classList.add('visible');
      triggerReveals();
      // Reveal arch photos
      setTimeout(() => $$('.arch-clip').forEach((el) => el.classList.add('revealed')), 400);
    }, 1200);
    setTimeout(() => { if (curtain) curtain.style.display = 'none'; }, 2400);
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

  /* ==================== BLUR REVEAL ON SCROLL ==================== */
  const revealObserver = ('IntersectionObserver' in window)
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('show');
            // Reveal arch photos if inside
            entry.target.querySelectorAll?.('.arch-clip').forEach((el) => el.classList.add('revealed'));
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
    // Observe person cards too
    $$('.person-card').forEach((el) => {
      if (revealObserver) revealObserver.observe(el);
    });
  }

  /* ==================== TILT ==================== */
  if (window.matchMedia('(hover: hover)').matches) {
    $$('[data-tilt]').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(1000px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  /* ==================== COUNTDOWN — WITH RING PROGRESS ==================== */
  const weddingDate = new Date('2026-12-12T09:00:00').getTime();
  const RING_CIRC = 327; // 2 * PI * 52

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

    // Update rings: days full circle = 365 days, hours = 24, mins = 60, secs = 60
    updateRing(0, days, 365);
    updateRing(1, hours, 24);
    updateRing(2, mins, 60);
    updateRing(3, secs, 60);
  }

  function updateRing(index, value, max) {
    const ring = document.querySelectorAll('.ring-box')[index]?.querySelector('.ring-progress');
    if (!ring) return;
    const pct = Math.min(value / max, 1);
    ring.style.strokeDashoffset = RING_CIRC * (1 - pct);
  }

  function setNum(id, n) {
    const el = document.getElementById(id);
    if (!el) return;
    const val = String(n).padStart(2, '0');
    if (el.textContent !== val) {
      el.textContent = val;
      el.style.transform = 'scale(1.15)';
      el.style.color = 'var(--terra)';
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
  const STORAGE = 'zana_botanical_v2_bayu_ayu';

  const DEFAULT_MSGS = [
    { name: 'Rina & Doni', attendance: 'Hadir', message: 'Barakallahu lakuma. Selamat menempuh hidup baru, Bayu & Ayu! Semoga menjadi keluarga sakinah, mawaddah, warahmah.' },
    { name: 'Fajar Nugroho', attendance: 'Hadir', message: 'Selamat ya bro Bayu! Akhirnya menyusul kami juga. Semoga langgeng sampai kakek nenek.' },
    { name: 'Mbak Sri Handayani', attendance: 'Hadir', message: 'Masya Allah, tabarakallah. Pasangan yang serasi. Semoga Allah memberkahi pernikahan kalian.' },
    { name: 'Adit & Keluarga', attendance: 'Ragu-ragu', message: 'Selamat ya. Insya Allah kami hadir, tapi tunggu konfirmasi lagi ya.' },
    { name: 'Sari Wulandari', attendance: 'Tidak Hadir', message: 'Maaf ya Ayu, aku di luar negeri. Doa terbaik dari jauh. 💐' }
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
  $$('.tile-copy').forEach((btn) => {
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
  const items = $$('.polaroid');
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

  /* ==================== POLAROID DRAG SCROLL ==================== */
  const polaroidScroll = $('#polaroidScroll');
  if (polaroidScroll && window.matchMedia('(hover: hover)').matches) {
    let isDown = false;
    let startX, scrollLeft;
    polaroidScroll.addEventListener('mousedown', (e) => {
      isDown = true;
      polaroidScroll.style.cursor = 'grabbing';
      startX = e.pageX - polaroidScroll.offsetLeft;
      scrollLeft = polaroidScroll.scrollLeft;
    });
    polaroidScroll.addEventListener('mouseleave', () => { isDown = false; polaroidScroll.style.cursor = 'grab'; });
    polaroidScroll.addEventListener('mouseup', () => { isDown = false; polaroidScroll.style.cursor = 'grab'; });
    polaroidScroll.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - polaroidScroll.offsetLeft;
      const walk = (x - startX) * 1.5;
      polaroidScroll.scrollLeft = scrollLeft - walk;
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
  const sections = ['cover', 'couple', 'countdown', 'story', 'gallery', 'rsvp', 'gift'];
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
    '%c ✦ ZANA STUDIO %c Botanical Sage v2 — Bayu & Ayu ✦ ',
    'background: linear-gradient(135deg,#7C8B6F,#5A6650);color:#FAF7F0;padding:6px 12px;border-radius:6px 0 0 6px;font-weight:bold;letter-spacing:2px;',
    'background:#FAF7F0;color:#5A6650;padding:6px 12px;border-radius:0 6px 6px 0;font-weight:bold;letter-spacing:2px;'
  );
  console.log('%c Crafted by Roma ✦ — Editorial Edition', 'color:#8F9785;font-style:italic;letter-spacing:1px;');

})();

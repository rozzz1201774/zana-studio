/* ============================================================
   🌙 CELESTIAL NIGHT — Script
   ============================================================ */
(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);

  /* ==================== STAR FIELD ==================== */
  function initStars() {
    const canvas = $('#starCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let stars = [];
    let shootingStars = [];
    let w, h;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const count = Math.min(150, Math.floor((w * h) / 12000));
      stars = [];
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.2 + 0.2,
          o: Math.random() * 0.6 + 0.2,
          twinkle: Math.random() * 0.02 + 0.005,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function spawnShootingStar() {
      shootingStars.push({
        x: Math.random() * w * 0.6,
        y: Math.random() * h * 0.4,
        vx: 4 + Math.random() * 3,
        vy: 2 + Math.random() * 2,
        life: 1
      });
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);

      for (const s of stars) {
        s.phase += s.twinkle;
        const alpha = s.o * (0.6 + 0.4 * Math.sin(s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(232, 195, 158, ${alpha})`;
        ctx.fill();

        if (s.r > 0.9) {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 3, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(232, 195, 158, ${alpha * 0.15})`;
          ctx.fill();
        }
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const ss = shootingStars[i];
        ss.x += ss.vx;
        ss.y += ss.vy;
        ss.life -= 0.012;

        if (ss.life <= 0) {
          shootingStars.splice(i, 1);
          continue;
        }

        const grad = ctx.createLinearGradient(
          ss.x, ss.y,
          ss.x - ss.vx * 20, ss.y - ss.vy * 20
        );
        grad.addColorStop(0, `rgba(244, 212, 168, ${ss.life})`);
        grad.addColorStop(1, 'rgba(244, 212, 168, 0)');

        ctx.beginPath();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        ctx.moveTo(ss.x, ss.y);
        ctx.lineTo(ss.x - ss.vx * 15, ss.y - ss.vy * 15);
        ctx.stroke();
      }

      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    setInterval(() => {
      if (Math.random() > 0.5) spawnShootingStar();
    }, 4000);
    draw();
  }
  initStars();

  /* ==================== PRELOADER ==================== */
  window.addEventListener('load', () => {
    setTimeout(() => {
      $('#preloader')?.classList.add('done');
      startCoverAnimation();
    }, 2200);
  });

  /* ==================== COVER LETTER REVEAL ==================== */
  function splitToLetters(el) {
    const text = el.dataset.text || '';
    el.innerHTML = '';
    [...text].forEach((ch, i) => {
      const span = document.createElement('span');
      span.className = 'letter';
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      span.style.animationDelay = `${0.8 + i * 0.05}s`;
      el.appendChild(span);
    });
  }

  function startCoverAnimation() {
    $$('.name-part').forEach((el) => {
      splitToLetters(el);
    });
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
  const curtain = $('#curtain');
  const main = $('#main');
  const musicBtn = $('#musicBtn');
  const sideDots = $('#sideDots');
  const bottomNav = $('#bottomNav');
  const audio = new Audio('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3');
  audio.loop = true;
  audio.volume = 0.35;

  function burstParticles(x, y) {
    const count = 40;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const distance = 150 + Math.random() * 300;
      const p = document.createElement('div');
      p.className = 'particle';
      p.style.left = x + 'px';
      p.style.top = y + 'px';
      p.style.setProperty('--tx', Math.cos(angle) * distance + 'px');
      p.style.setProperty('--ty', Math.sin(angle) * distance + 'px');
      p.style.animationDelay = Math.random() * 0.15 + 's';
      if (Math.random() > 0.6) {
        p.style.width = '4px';
        p.style.height = '4px';
      }
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 2000);
    }
  }

  openBtn?.addEventListener('click', () => {
    const rect = openBtn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    burstParticles(cx, cy);

    openBtn.style.transform = 'scale(0.95)';
    setTimeout(() => openBtn.style.transform = '', 200);

    audio.play().then(() => {
      musicBtn?.classList.add('playing');
    }).catch(() => {});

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
    }, 1200);
    setTimeout(() => {
      if (curtain) curtain.style.display = 'none';
    }, 2400);
  });

  document.body.classList.add('locked');

  /* ==================== MUSIC TOGGLE ==================== */
  musicBtn?.addEventListener('click', () => {
    if (audio.paused) {
      audio.play().catch(() => {});
      musicBtn.classList.add('playing');
    } else {
      audio.pause();
      musicBtn.classList.remove('playing');
    }
  });

  /* ==================== REVEAL ON SCROLL ==================== */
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
    $$('.reveal').forEach((el) => {
      if (revealObserver) revealObserver.observe(el);
      else el.classList.add('show');
    });
  }

  /* ==================== TILT ==================== */
  if (window.matchMedia('(hover: hover)').matches) {
    $$('[data-tilt]').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(1000px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  /* ==================== COUNTDOWN ==================== */
  const weddingDate = new Date('2026-11-15T09:00:00').getTime();

  function updateCountdown() {
    const now = Date.now();
    const diff = weddingDate - now;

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
      el.style.transform = 'scale(1.1)';
      el.style.color = 'var(--gold-bright)';
      setTimeout(() => {
        el.style.transform = '';
        el.style.color = '';
      }, 200);
    }
  }

  // setInterval(updateCountdown, 1000); // DISABLED
  updateCountdown();

  /* ==================== RSVP ==================== */
  const form = $('#rsvpForm');
  const list = $('#rsvpList');
  const STORAGE = 'zana_celestial_raka_nadia';

  const DEFAULT_MSGS = [
    { name: 'Ahmad Fauzi', attendance: 'Hadir', message: 'Barakallahu lakuma wa baraka alaikuma wa jamaa bainakuma fii khairin. Selamat menempuh hidup baru, Raka & Nadia!' },
    { name: 'Sinta & Bagas', attendance: 'Hadir', message: 'Akhirnyaaa! Selamat ya kalian berdua. Semoga menjadi keluarga sakinah, mawaddah, warahmah. See you di hari H!' },
    { name: 'Dimas Prasetyo', attendance: 'Ragu-ragu', message: 'Selamat ya bro Raka! Mudah-mudahan aku bisa hadir, kalo ada rezeki pasti datang.' },
    { name: 'Mbak Rina', attendance: 'Hadir', message: 'Masya Allah tabarakallah. Semoga pernikahannya langgeng sampai kakek nenek. Aamiin.' },
    { name: 'Rizky Ananda', attendance: 'Tidak Hadir', message: 'Maaf ya Nadia, aku lagi di luar kota. Doa terbaik dari jauh untuk kalian berdua. 💐' }
  ];

  function getMsgs() {
    try {
      const stored = localStorage.getItem(STORAGE);
      if (stored) return JSON.parse(stored);
      localStorage.setItem(STORAGE, JSON.stringify(DEFAULT_MSGS));
      return DEFAULT_MSGS;
    } catch {
      return DEFAULT_MSGS;
    }
  }

  function saveMsgs(arr) {
    localStorage.setItem(STORAGE, JSON.stringify(arr));
  }

  function escHtml(s) {
    const d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }

  function renderMsgs() {
    if (!list) return;
    const msgs = getMsgs();
    if (!msgs.length) {
      list.innerHTML = '';
      return;
    }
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
    setTimeout(() => {
      btn.classList.remove('sent');
      btn.innerHTML = orig;
    }, 2200);
  });

  renderMsgs();

  /* ==================== COPY REKENING ==================== */
  $$('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.target;
      const el = document.getElementById(targetId);
      if (!el) return;
      const text = el.textContent.trim();

      const done = () => {
        const orig = btn.innerHTML;
        btn.classList.add('copied');
        btn.innerHTML = '<i class="fa-solid fa-check"></i> Tersalin';
        setTimeout(() => {
          btn.classList.remove('copied');
          btn.innerHTML = orig;
        }, 2000);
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
  const items = $$('.g-item');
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

  items.forEach((el, i) => {
    el.addEventListener('click', () => openLB(i));
  });

  $('#lbClose')?.addEventListener('click', closeLB);
  $('#lbPrev')?.addEventListener('click', () => navLB(-1));
  $('#lbNext')?.addEventListener('click', () => navLB(1));
  lb?.addEventListener('click', (e) => {
    if (e.target === lb) closeLB();
  });

  document.addEventListener('keydown', (e) => {
    if (!lb?.classList.contains('show')) return;
    if (e.key === 'Escape') closeLB();
    if (e.key === 'ArrowLeft') navLB(-1);
    if (e.key === 'ArrowRight') navLB(1);
  });

  let touchStartX = 0;
  lb?.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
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
      const nav = b.dataset.nav;
      b.classList.toggle('active', nav === current);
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
    '%c ✦ ZANA STUDIO %c Celestial Night — Raka & Nadia ✦ ',
    'background: linear-gradient(135deg,#E8C39E,#B8987A);color:#0A0B16;padding:6px 12px;border-radius:6px 0 0 6px;font-weight:bold;letter-spacing:2px;',
    'background:#0A0B16;color:#E8C39E;padding:6px 12px;border-radius:0 6px 6px 0;font-weight:bold;letter-spacing:2px;'
  );
  console.log('%c Crafted by Roma ✦', 'color:#6B6E85;font-style:italic;letter-spacing:1px;');

})();

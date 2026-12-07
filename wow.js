/* ============================================================
   🌟 WOW LAYER — Tier S
   ============================================================ */

(function () {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. SCROLL JOURNEY */
  function initScrollJourney() {
    const sections = document.querySelectorAll('section[id]');
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const sec = entry.target;
        if (entry.isIntersecting) {
          sec.classList.add('seen');
          const kids = sec.querySelectorAll('.reveal');
          kids.forEach((el, i) => {
            setTimeout(() => el.classList.add('show'), i * 90);
          });
        }
      });
    }, { threshold: 0.15 });
    sections.forEach(s => obs.observe(s));
  }

  /* 2. PROJECT MOCKUPS */
  function buildMockup(idx) {
    const frames = {
      url: ['zanainvite.id', 'toolbox.dev', 'shop.zana.id', 'business.zana.dev', 'Linux.zana.dev'],
      body: [
        `<div class="mk-wedding"><span class="heart"></span><span class="heart"></span><span class="heart"></span><span class="heart"></span><span class="heart"></span><div class="countdown">∞<small>FOREVER</small></div></div>`,
        `<div class="mk-network"><span class="line"></span><span class="line"></span><span class="line"></span><span class="line"></span><span class="node"></span><span class="node"></span><span class="node"></span><span class="node"></span><span class="node"></span><span class="node"></span></div>`,
        `<div class="mk-shop"><div class="item"></div><div class="item"></div><div class="item"></div><div class="item"></div><div class="item"></div><div class="item"></div><div class="item"></div><div class="item"></div></div>`,
        `<div class="mk-landing"><div class="title">YOUR BRAND</div><div class="bar"></div><div class="btn-mini">GET STARTED</div></div>`,
        `<div class="mk-terminal"><span class="tline">$ ./auto.sh</span><span class="tline">[OK] backup</span><span class="tline">[OK] rename</span><span class="tline">[OK] cleanup</span><span class="tline">[OK] sync</span><span class="tline">> done ✔</span></div>`
      ]
    };
    const i = idx % frames.body.length;
    return `
      <div class="mockup-frame">
        <div class="mockup-bar">
          <span></span><span></span><span></span>
          <span class="url">${frames.url[i]}</span>
        </div>
        <div class="mockup-screen">${frames.body[i]}</div>
      </div>`;
  }
  function initProjectMockups() {
    document.querySelectorAll('.project-card .thumb').forEach((thumb, i) => {
      thumb.innerHTML = buildMockup(i);
    });
  }

  /* 3. SPLIT-FLAP */
  function initSplitFlap() {
    const nums = document.querySelectorAll('.section-num');
    nums.forEach(el => {
      const raw = el.textContent.trim();
      if (!/^\d+$/.test(raw)) return;
      el.setAttribute('aria-label', raw);
      el.textContent = '';
      raw.split('').forEach(d => {
        const box = document.createElement('span');
        box.className = 'digit-box';
        box.textContent = d;
        el.appendChild(box);
      });
    });
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('animate');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.4 });
    document.querySelectorAll('.section-num').forEach(el => obs.observe(el));
  }

  /* 4. LIVE TERMINAL */
  const TERMINAL_SEQ = [
    { cls: 'cmd', text: '$ whoami', speed: 70 },
    { cls: 'out', text: 'Muhammad Roma — 21 — ID', speed: 25 },
    { cls: 'cmd', text: '$ cat stack.txt', speed: 70 },
    { cls: 'out', text: 'HTML · CSS · JS · Node · Python', speed: 25 },
    { cls: 'cmd', text: '$ cat focus.txt', speed: 70 },
    { cls: 'out', text: 'Web · Tools · Automation · Security', speed: 25 },
    { cls: 'cmd', text: '$ cat status.txt', speed: 70 },
    { cls: 'out', text: 'Open for work', speed: 25 },
    { cls: 'cmd', text: '$', speed: 80 }
  ];

  function typeSequence(container) {
    container.innerHTML = '';
    let lineIdx = 0;
    function typeLine() {
      if (lineIdx >= TERMINAL_SEQ.length) return;
      const item = TERMINAL_SEQ[lineIdx];
      const p = document.createElement('span');
      p.className = 'type-line ' + item.cls;
      const textEl = document.createElement('span');
      textEl.className = 'type-text';
      const cursor = document.createElement('span');
      cursor.className = 'type-cursor';
      cursor.textContent = '▊';
      p.appendChild(textEl);
      p.appendChild(cursor);
      container.appendChild(p);

      let charIdx = 0;
      const raw = item.text;
      const interval = setInterval(() => {
        textEl.textContent = raw.slice(0, ++charIdx);
        if (charIdx >= raw.length) {
          clearInterval(interval);
          p.classList.add('typed-done');
          if (lineIdx < TERMINAL_SEQ.length - 1) cursor.remove();
          lineIdx++;
          setTimeout(typeLine, lineIdx === TERMINAL_SEQ.length - 1 ? 500 : 350);
        }
      }, item.speed);
    }
    typeLine();
  }

  function initLiveTerminal() {
    const body = document.querySelector('#about .terminal-body');
    if (!body) return;
    let played = false;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !played) {
          played = true;
          typeSequence(body);
          obs.disconnect();
        }
      });
    }, { threshold: 0.4 });
    obs.observe(body);
  }

  /* 5. GAME BAR — FUNGSIONAL */
  function buildGamebar() {
    const bar = document.createElement('div');
    bar.className = 'gamebar';
    bar.innerHTML = `
      <div class="gb-group">
        <div class="gb-item hp" id="gbHp" title="Klik buat detail battery">
          <i class="fa-solid fa-heart"></i>
          <span>HP</span>
          <div class="gb-bar"><span id="gbHpFill"></span></div>
          <span id="gbHpPct" style="min-width:26px;text-align:right;">--%</span>
        </div>
        <div class="gb-item xp" id="gbXp" title="Klik buat detail progress">
          <i class="fa-solid fa-bolt"></i>
          <span>XP</span>
          <div class="gb-bar"><span id="gbXpFill"></span></div>
          <span id="gbXpPct" style="min-width:26px;text-align:right;">0%</span>
        </div>
      </div>
      <div class="gb-group">
        <div class="gb-item lv"><i class="fa-solid fa-star"></i><span>LV.21</span></div>
        <div class="gb-item coord"><i class="fa-solid fa-location-dot"></i><span>ID</span></div>
        <div class="gb-item"><i class="fa-solid fa-clock"></i><span id="gbTime">--:--</span></div>
      </div>
    `;
    bar.style.pointerEvents = 'auto';
    document.body.appendChild(bar);

    const hpFill = bar.querySelector('#gbHpFill');
    const hpPct  = bar.querySelector('#gbHpPct');
    const xpFill = bar.querySelector('#gbXpFill');
    const xpPct  = bar.querySelector('#gbXpPct');
    const hpItem = bar.querySelector('#gbHp');
    const xpItem = bar.querySelector('#gbXp');

    /* BATTERY = HP */
    let batteryObj = null;
    let batterySupported = false;

    function applyBattery(b) {
      batterySupported = true;
      batteryObj = b;
      const pct = Math.round(b.level * 100);
      hpFill.style.width = pct + '%';
      hpPct.textContent = pct + '%';

      let grad;
      if (pct > 50) grad = 'linear-gradient(90deg, #00ff88, #00ffe0)';
      else if (pct > 20) grad = 'linear-gradient(90deg, #ffb020, #ffcc00)';
      else grad = 'linear-gradient(90deg, #ff3860, #ff2d95)';
      hpFill.style.background = grad;
      hpFill.style.boxShadow = '0 0 10px ' + (pct > 50 ? '#00ff88' : pct > 20 ? '#ffb020' : '#ff3860');

      if (pct <= 20 && !b.charging) {
        hpItem.style.animation = 'hpBlink 1s ease-in-out infinite';
      } else {
        hpItem.style.animation = '';
      }

      const heartIcon = hpItem.querySelector('i');
      if (b.charging) {
        heartIcon.className = 'fa-solid fa-bolt';
        heartIcon.style.color = '#00ff88';
      } else {
        heartIcon.className = 'fa-solid fa-heart';
        heartIcon.style.color = '';
      }
    }

    if (navigator.getBattery) {
      navigator.getBattery().then(b => {
        applyBattery(b);
        b.addEventListener('levelchange', () => applyBattery(b));
        b.addEventListener('chargingchange', () => applyBattery(b));
        b.addEventListener('chargingtimechange', () => applyBattery(b));
        b.addEventListener('dischargingtimechange', () => applyBattery(b));
      }).catch(() => {
        hpFill.style.width = '92%';
        hpPct.textContent = '92%';
      });
    } else {
      hpFill.style.width = '92%';
      hpPct.textContent = '92%';
      batterySupported = false;
    }

    /* SCROLL = XP */
    let maxXPReached = false;
    function updateXP() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = Math.max(0, Math.min(100, Math.round((scrollTop / docHeight) * 100)));
      xpFill.style.width = pct + '%';
      xpPct.textContent = pct + '%';

      if (pct >= 100 && !maxXPReached) {
        maxXPReached = true;
        xpFill.style.boxShadow = '0 0 20px #00ff88, 0 0 40px rgba(0,255,136,0.6)';
        if (window.unlock) {
          window.unlock('maxlevel', 'MAX LEVEL', 'XP penuh! Kamu sudah scroll sampai bawah 🚀', 'fa-bolt');
        }
      }
    }
    window.addEventListener('scroll', updateXP, { passive: true });
    window.addEventListener('resize', updateXP, { passive: true });
    updateXP();

    /* KLIK HP */
    hpItem.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!batterySupported) {
        showToastSafe('BATTERY INFO', 'Browser ini gak support Battery API 🔋', 'fa-battery-half');
        return;
      }
      const b = batteryObj;
      const pct = Math.round(b.level * 100);
      const status = b.charging ? '⚡ Charging' : '🔋 Discharging';
      let extra = '';
      if (b.charging && b.chargingTime && isFinite(b.chargingTime)) {
        const min = Math.round(b.chargingTime / 60);
        extra = ` · full ${min} menit lagi`;
      } else if (!b.charging && b.dischargingTime && isFinite(b.dischargingTime)) {
        const min = Math.round(b.dischargingTime / 60);
        extra = ` · sisa ~${min} menit`;
      }
      showToastSafe('BATTERY ' + pct + '%', status + extra, 'fa-battery-half');
    });

    /* KLIK XP */
    xpItem.addEventListener('click', (e) => {
      e.stopPropagation();
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = Math.max(0, Math.min(100, Math.round((scrollTop / docHeight) * 100)));
      const secs = document.querySelectorAll('section[id]').length;
      showToastSafe('EXPLORATION ' + pct + '%', `Kamu sudah lihat ${pct}% dari ${secs} section 📜`, 'fa-compass');
    });

    /* JAM */
    const timeEl = bar.querySelector('#gbTime');
    function tick() {
      const d = new Date();
      timeEl.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    }
    tick();
    setInterval(tick, 1000);

    /* SEMBUNYIKAN SAAT PRELOADER */
    const pre = document.getElementById('preloader');
    if (pre) {
      bar.style.transform = 'translateY(100%)';
      const preObs = setInterval(() => {
        if (pre.classList.contains('hide')) {
          bar.style.transform = '';
          clearInterval(preObs);
        }
      }, 200);
    }

    /* SEMBUNYIKAN SAAT TERMINAL/PALETTE */
    document.addEventListener('keydown', (e) => {
      if (e.key === '`' || e.key === '~' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        setTimeout(() => {
          const any = document.querySelector('.term-overlay.show, .cmd-overlay.show');
          bar.classList.toggle('hidden', !!any);
        }, 50);
      }
    });
  }

  /* Helper toast */
  function showToastSafe(title, sub, icon) {
    if (typeof window.showToast === 'function') {
      window.showToast(title, sub, icon);
      return;
    }
    let stack = document.querySelector('.toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'toast-stack';
      document.body.appendChild(stack);
    }
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<i class="fa-solid ${icon}"></i><div><span class="t-title">${title}</span><span class="t-sub">${sub}</span></div>`;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }

  /* INIT */
  function init() {
    if (reduce) {
      document.querySelectorAll('.reveal').forEach(el => el.classList.add('show'));
      return;
    }

    (function lockScroll() {
      const pre = document.getElementById('preloader');
      if (!pre) return;
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      const check = setInterval(() => {
        if (pre.classList.contains('hide')) {
          clearInterval(check);
          setTimeout(() => {
            document.documentElement.style.overflow = '';
            document.body.style.overflow = '';
          }, 1000);
        }
      }, 200);
    })();

    initScrollJourney();
    initProjectMockups();
    initSplitFlap();
    initLiveTerminal();
    buildGamebar();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

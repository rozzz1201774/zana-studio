/* ============================================================
   ⚡ CYBER TERMINAL 2077 — ULTRA SCRIPT
   ============================================================ */

/* ---------- SOUND ---------- */
let actx = null;
let soundOn = localStorage.getItem('cyber-sound') === 'on';

function initAudio() {
  if (actx) return;
  try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch {}
}
function beep(freq = 800, dur = 0.05, type = 'square', vol = 0.03) {
  if (!soundOn || !actx) return;
  const o = actx.createOscillator();
  const g = actx.createGain();
  o.type = type; o.frequency.value = freq; g.gain.value = vol;
  o.connect(g); g.connect(actx.destination);
  o.start();
  g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
  o.stop(actx.currentTime + dur);
}
function sfxHover() { beep(1400, 0.03, 'sine', 0.015); }
function sfxClick() { beep(600, 0.06, 'square', 0.03); }
function sfxOk()    { beep(880, 0.08, 'sine', 0.03); setTimeout(() => beep(1320, 0.1, 'sine', 0.03), 60); }

/* ---------- TOAST ---------- */
function ensureToastStack() {
  let stack = document.querySelector('.toast-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.className = 'toast-stack';
    document.body.appendChild(stack);
  }
  return stack;
}

function showToast(title, sub, icon = 'fa-trophy') {
  const stack = ensureToastStack();
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<i class="fa-solid ${icon}"></i><div><span class="t-title">${title}</span><span class="t-sub">${sub}</span></div>`;
  stack.appendChild(el);
  sfxOk();
  setTimeout(() => el.remove(), 4000);
}

const achievements = new Set();
function unlock(id, title, sub, icon) {
  if (achievements.has(id)) return;
  achievements.add(id);
  showToast(title, sub, icon);
}

window.unlock = unlock;
window.showToast = showToast;

/* ---------- HUD ---------- */
function buildHUD() {
  const hud = document.createElement('div');
  hud.className = 'hud';
  hud.innerHTML = `
    <div class="hud-row"><span id="hudTime">--:--:--</span></div>
    <div class="hud-row fps"><span>SYS.FPS</span><span id="hudFps">60</span></div>
    <div class="hud-row coords"><span>X:<span id="hudX">0</span> Y:<span id="hudY">0</span></span></div>
  `;
  document.body.appendChild(hud);

  setInterval(() => {
    const d = new Date();
    document.getElementById('hudTime').textContent =
      String(d.getHours()).padStart(2,'0') + ':' +
      String(d.getMinutes()).padStart(2,'0') + ':' +
      String(d.getSeconds()).padStart(2,'0');
  }, 1000);

  let frames = 0, lastCheck = performance.now();
  function tickFps(now) {
    frames++;
    if (now - lastCheck >= 1000) {
      document.getElementById('hudFps').textContent = frames;
      frames = 0; lastCheck = now;
    }
    requestAnimationFrame(tickFps);
  }
  requestAnimationFrame(tickFps);

  document.addEventListener('mousemove', e => {
    const x = document.getElementById('hudX');
    const y = document.getElementById('hudY');
    if (x) x.textContent = e.clientX;
    if (y) y.textContent = e.clientY;
  }, { passive: true });
}

/* ---------- SOUND BUTTON ---------- */
function buildSoundButton() {
  const actions = document.querySelector('.nav-actions');
  if (!actions) return;
  const btn = document.createElement('button');
  btn.className = 'icon-btn sound-btn' + (soundOn ? ' on' : '');
  btn.title = 'Sound';
  btn.innerHTML = soundOn
    ? '<i class="fa-solid fa-volume-high"></i>'
    : '<i class="fa-solid fa-volume-xmark"></i>';
  btn.addEventListener('click', () => {
    initAudio();
    if (actx && actx.state === 'suspended') actx.resume();
    soundOn = !soundOn;
    localStorage.setItem('cyber-sound', soundOn ? 'on' : 'off');
    btn.classList.toggle('on', soundOn);
    btn.innerHTML = soundOn
      ? '<i class="fa-solid fa-volume-high"></i>'
      : '<i class="fa-solid fa-volume-xmark"></i>';
    if (soundOn) sfxOk();
  });
  actions.insertBefore(btn, actions.firstChild);
}

/* ---------- COMMAND PALETTE ---------- */
const COMMANDS = [
  { id:'home',    label:'Go to Home',     icon:'fa-house',         hint:'goto home',    run: () => scrollTo('#home') },
  { id:'about',   label:'Go to About',    icon:'fa-user',          hint:'goto about',   run: () => scrollTo('#about') },
  { id:'skills',  label:'Go to Skills',   icon:'fa-microchip',     hint:'goto skills',  run: () => scrollTo('#skills') },
  { id:'projects',label:'Go to Projects', icon:'fa-diagram-project',hint:'goto projects',run: () => scrollTo('#projects') },
  { id:'contact', label:'Go to Contact',  icon:'fa-paper-plane',   hint:'goto contact', run: () => scrollTo('#contact') },
  { id:'dark',    label:'Theme: Dark',    icon:'fa-moon',          hint:'theme dark',   run: () => setTheme('dark') },
  { id:'light',   label:'Theme: Light',   icon:'fa-sun',           hint:'theme light',  run: () => setTheme('light') },
  { id:'terminal',label:'Open Terminal',  icon:'fa-terminal',      hint:'terminal',     run: () => openTerminal() },
  { id:'sound',   label:'Toggle Sound',   icon:'fa-volume-high',   hint:'sound',        run: () => document.querySelector('.sound-btn')?.click() },
  { id:'top',     label:'Back to Top',    icon:'fa-arrow-up',      hint:'top',          run: () => window.scrollTo({top:0,behavior:'smooth'}) },
  { id:'login',   label:'Login Page',     icon:'fa-fingerprint',   hint:'login',        run: () => window.location.href = 'login.html' },
  { id:'sudo',    label:'sudo hire-me',   icon:'fa-briefcase',     hint:'sudo hire-me', run: () => showToast('Nice try 😏', 'Contact: romazamzama@gmail.com', 'fa-briefcase') },
  { id:'matrix',  label:'Matrix Boost',   icon:'fa-code',          hint:'matrix',       run: () => { document.getElementById('matrix').style.opacity = '0.6'; showToast('Matrix Boost', 'Ambient mode aktif', 'fa-code'); } }
];

function buildCommandPalette() {
  const overlay = document.createElement('div');
  overlay.className = 'cmd-overlay';
  overlay.innerHTML = `
    <div class="cmd-box">
      <div class="cmd-input-wrap">
        <i class="fa-solid fa-terminal"></i>
        <input class="cmd-input" placeholder="Type a command... (coba: goto projects)" />
      </div>
      <div class="cmd-list"></div>
      <div class="cmd-footer">↑↓ navigate · ⏎ run · ESC close</div>
    </div>`;
  document.body.appendChild(overlay);

  const input = overlay.querySelector('.cmd-input');
  const list  = overlay.querySelector('.cmd-list');
  let filtered = COMMANDS.slice();
  let idx = 0;

  function render() {
    list.innerHTML = filtered.map((c, i) => `
      <div class="cmd-item${i === idx ? ' active' : ''}" data-id="${c.id}">
        <i class="fa-solid ${c.icon}"></i>
        <span>${c.label}</span>
        <small>${c.hint}</small>
      </div>`).join('');
  }
  function filter(q) {
    q = q.toLowerCase().trim();
    filtered = !q ? COMMANDS.slice() : COMMANDS.filter(c =>
      c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
    idx = 0; render();
  }
  function run(c) {
    if (!c) return;
    sfxClick();
    overlay.classList.remove('show');
    c.run();
  }

  input.addEventListener('input', e => filter(e.target.value));
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); idx = (idx+1) % filtered.length; render(); sfxHover(); }
    if (e.key === 'ArrowUp')   { e.preventDefault(); idx = (idx-1+filtered.length) % filtered.length; render(); sfxHover(); }
    if (e.key === 'Enter')     { e.preventDefault(); run(filtered[idx]); }
    if (e.key === 'Escape')    { overlay.classList.remove('show'); }
  });
  list.addEventListener('click', e => {
    const item = e.target.closest('.cmd-item');
    if (!item) return;
    run(COMMANDS.find(c => c.id === item.dataset.id));
  });
  overlay.addEventListener('click', e => {
    if (e.target === overlay) overlay.classList.remove('show');
  });

  return {
    open() {
      overlay.classList.add('show');
      input.value = ''; filter('');
      setTimeout(() => input.focus(), 50);
      sfxClick();
    },
    toggle() {
      if (overlay.classList.contains('show')) overlay.classList.remove('show');
      else this.open();
    }
  };
}

/* ---------- TERMINAL ---------- */
function openTerminal() {
  let overlay = document.querySelector('.term-overlay');
  if (overlay) {
    overlay.classList.add('show');
    overlay.querySelector('.term-input').focus();
    return;
  }
  overlay = document.createElement('div');
  overlay.className = 'term-overlay show';
  overlay.innerHTML = `
    <div class="term-box">
      <div class="term-head">
        <span class="t-dot r"></span>
        <span class="t-dot y"></span>
        <span class="t-dot g"></span>
        <span>roma@cyber:~$ — Type 'help' to see commands</span>
      </div>
      <div class="term-output"></div>
      <div class="term-input-line">
        <span class="term-prompt">roma@cyber:~$</span>
        <input class="term-input" autocomplete="off" spellcheck="false" />
      </div>
    </div>`;
  document.body.appendChild(overlay);

  const out = overlay.querySelector('.term-output');
  const inp = overlay.querySelector('.term-input');

  function print(text, cls = '') {
    const line = document.createElement('div');
    line.className = 'term-line ' + cls;
    line.textContent = text;
    out.appendChild(line);
    out.scrollTop = out.scrollHeight;
  }

  print('Welcome to CYBER TERMINAL v2.0', 'ok');
  print("Ketik 'help' buat lihat command.", 'dim');
  print('');

  const API = {
    help: () => {
      print('Available commands:', 'ok');
      print('  help            - tampilkan bantuan');
      print('  whoami          - info user');
      print('  ls              - list sections');
      print('  cat <file>      - baca file');
      print('  goto <section>  - scroll ke section');
      print('  theme <dark|light>');
      print('  matrix          - boost matrix');
      print('  socials         - list social');
      print('  sudo hire-me    - 😏');
      print('  clear           - bersihkan layar');
      print('  exit            - tutup');
    },
    whoami: () => {
      print('Muhammad Roma — 21 — Indonesia', 'ok');
      print('Web Developer · Tools Maker · Security Enthusiast');
    },
    ls: () => { print('home/  about/  skills/  projects/  contact/', 'ok'); },
    cat: (arg) => {
      const files = {
        'about.txt': 'Muhammad Roma — 21 — ID\nWeb dev & tools maker dari Indonesia.',
        'stack.txt': 'HTML · CSS · JS · Node · Python · Go · Git · Linux',
        'focus.txt': 'Web · Tools · Automation · Security',
        'status.txt': 'Open for work ✅'
      };
      if (!arg) { print('Usage: cat <file>', 'err'); return; }
      if (files[arg]) print(files[arg], 'ok');
      else print(`cat: ${arg}: File not found`, 'err');
    },
    goto: (arg) => {
      const map = { home:'#home', about:'#about', skills:'#skills', env:'#skills', projects:'#projects', contact:'#contact' };
      if (!arg || !map[arg.toLowerCase()]) { print('Usage: goto <home|about|skills|projects|contact>', 'err'); return; }
      scrollTo(map[arg.toLowerCase()]);
      print(`Navigating to ${arg}...`, 'ok');
      setTimeout(() => overlay.classList.remove('show'), 500);
    },
    theme: (arg) => {
      if (arg === 'dark' || arg === 'light') { setTheme(arg); print(`Theme set to ${arg}`, 'ok'); }
      else print('Usage: theme <dark|light>', 'err');
    },
    matrix: () => {
      const m = document.getElementById('matrix');
      if (m) { m.style.opacity = '0.65'; print('Matrix boost activated 🟢', 'ok'); }
    },
    socials: () => {
      print('WhatsApp: wa.me/6283893897346');
      print('Instagram: instagram.com/syfz.zama._');
      print('TikTok: tiktok.com/@syfz.zama._');
      print('Email: romazamzama@gmail.com');
    },
    sudo: (arg) => {
      if (arg === 'hire-me' || arg === 'hire') {
        print('Nice try 😏 — tapi beneran open kok.', 'ok');
        print('Email: romazamzama@gmail.com', 'ok');
      } else print('sudo: command not found. Coba: sudo hire-me', 'err');
    },
    clear: () => { out.innerHTML = ''; },
    exit: () => { overlay.classList.remove('show'); }
  };

  inp.addEventListener('keydown', e => {
    if (e.key === 'Escape') { overlay.classList.remove('show'); return; }
    if (e.key !== 'Enter') return;
    const raw = inp.value.trim();
    if (!raw) return;
    print('roma@cyber:~$ ' + raw, 'cmd');
    inp.value = '';
    sfxClick();
    const parts = raw.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');
    if (API[cmd]) API[cmd](arg);
    else print(`bash: ${cmd}: command not found. Ketik 'help'.`, 'err');
  });

  setTimeout(() => inp.focus(), 50);
  sfxOk();
}

/* ---------- HELPERS ---------- */
function scrollTo(sel) {
  const t = document.querySelector(sel);
  if (!t) return;
  window.scrollTo({ top: t.offsetTop - 70, behavior: 'smooth' });
}
function setTheme(mode) {
  const body = document.body;
  const btn = document.getElementById('themeToggle');
  if (mode === 'light') {
    body.classList.remove('dark'); body.classList.add('light');
    if (btn) btn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    localStorage.setItem('cyber-theme', 'light');
  } else {
    body.classList.remove('light'); body.classList.add('dark');
    if (btn) btn.innerHTML = '<i class="fa-solid fa-moon"></i>';
    localStorage.setItem('cyber-theme', 'dark');
  }
}

/* ---------- KONAMI ---------- */
function initKonami() {
  const seq = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  let pos = 0;
  document.addEventListener('keydown', e => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === seq[pos]) {
      pos++;
      if (pos === seq.length) { pos = 0; triggerKonami(); }
    } else pos = 0;
  });
}
function triggerKonami() {
  const flash = document.createElement('div');
  flash.className = 'konami-flash';
  document.body.appendChild(flash);
  document.body.classList.add('konami-mode');
  sfxOk();
  unlock('konami', 'KONAMI MASTER', 'Kamu menemukan easter egg 🎮', 'fa-gamepad');
  setTimeout(() => {
    document.body.classList.remove('konami-mode');
    flash.remove();
  }, 5000);
}

/* ---------- BOOT RANDOM ---------- */
function randomizeBoot() {
  const body = document.querySelector('.hacker-body');
  if (!body) return;
  const variants = [
    [
      { type:'cmd', text:'./init.sh' },
      { type:'ok', text:'booting kernel...' },
      { type:'cmd', text:'nc -zv 127.0.0.1 443' },
      { type:'ok', text:'connected' },
      { type:'cmd', text:'load --profile' },
      { type:'ok', text:'data loaded' },
      { type:'cmd', text:'decrypt -v' },
      { type:'ok', text:'1024 records' }
    ],
    [
      { type:'cmd', text:'sudo scan --ports' },
      { type:'ok', text:'22 / 80 / 443 open' },
      { type:'cmd', text:'mount /dev/cyber' },
      { type:'ok', text:'mounted' },
      { type:'cmd', text:'auth --biometric' },
      { type:'ok', text:'verify passed' },
      { type:'cmd', text:'fetch --assets' },
      { type:'ok', text:'cached' }
    ],
    [
      { type:'cmd', text:'git clone roma/portfolio' },
      { type:'ok', text:'cloning...' },
      { type:'cmd', text:'npm install' },
      { type:'ok', text:'412 packages' },
      { type:'cmd', text:'build --prod' },
      { type:'ok', text:'compiled' },
      { type:'cmd', text:'deploy --edge' },
      { type:'ok', text:'online' }
    ]
  ];
  const v = variants[Math.floor(Math.random() * variants.length)];
  const lines = body.querySelectorAll('.hacker-line');
  lines.forEach((line, i) => {
    if (i >= v.length) return;
    const item = v[i];
    if (item.type === 'cmd') {
      line.innerHTML = '$ <span class="hacker-cmd">' + item.text + '</span>';
    } else {
      line.innerHTML = '<span class="hacker-ok">[OK]</span> ' + item.text;
    }
  });
}

/* ---------- MAIN ---------- */
document.addEventListener('DOMContentLoaded', () => {

  randomizeBoot();

  document.querySelectorAll('.hacker-line').forEach(line => {
    const delay = parseInt(line.dataset.delay) || 500;
    setTimeout(() => line.style.animationPlayState = 'running', delay);
  });

  const plCanvas = document.getElementById('matrixPreloader');
  if (plCanvas) {
    const ctx = plCanvas.getContext('2d');
    const resize = () => {
      plCanvas.width = window.innerWidth;
      plCanvas.height = window.innerHeight;
    };
    resize();
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/\\{}[]|*&^%$#@!';
    const fontSize = 13;
    let columns = Math.floor(plCanvas.width / fontSize);
    let drops = Array(columns).fill(1);
    window.addEventListener('resize', () => {
      resize();
      columns = Math.floor(plCanvas.width / fontSize);
      drops = Array(columns).fill(1);
    });
    const drawPL = () => {
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, 0, plCanvas.width, plCanvas.height);
      ctx.fillStyle = '#00ff64';
      ctx.font = fontSize + 'px monospace';
      for (let i = 0; i < drops.length; i++) {
        const c = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(c, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > plCanvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
    };
    const plInterval = setInterval(drawPL, 60);
    setTimeout(() => clearInterval(plInterval), 5200);
  }

  setTimeout(() => {
    const logo = document.querySelector('.hacker-logo');
    if (logo) logo.classList.add('reveal');
  }, 4500);

  setTimeout(() => {
    const preloader = document.getElementById('preloader');
    if (preloader) preloader.classList.add('hide');
    unlock('boot', 'BOOT COMPLETE', 'Terminal siap diakses', 'fa-power-off');
  }, 5200);

  setTimeout(() => {
    document.body.classList.add('shake');
    setTimeout(() => document.body.classList.remove('shake'), 500);
  }, 7000);

  buildHUD();
  buildSoundButton();
  const palette = buildCommandPalette();
  window.__cmd = palette;

  document.addEventListener('keydown', e => {
    const meta = e.ctrlKey || e.metaKey;
    if (meta && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      palette.toggle();
    }
    if (e.key === '`' || e.key === '~') {
      const active = document.activeElement;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) return;
      e.preventDefault();
      const term = document.querySelector('.term-overlay');
      if (term && term.classList.contains('show')) term.classList.remove('show');
      else openTerminal();
    }
  });

  initKonami();

  window.addEventListener('scroll', () => {
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 100) {
      unlock('explore', 'EXPLORER', 'Kamu sudah scroll sampai bawah', 'fa-compass');
    }
  }, { passive: true });

  let devOpen = false;
  setInterval(() => {
    const w = window.outerWidth - window.innerWidth > 160;
    const h = window.outerHeight - window.innerHeight > 160;
    if ((w || h) && !devOpen) {
      devOpen = true;
      unlock('hacker', 'HACKER', 'Kamu buka DevTools 🔍', 'fa-terminal');
    }
  }, 2000);

  const hour = new Date().getHours();
  if (hour >= 0 && hour < 5) {
    setTimeout(() => unlock('owl', 'NIGHT OWL', 'Ngoding jam segini? Respect 🦉', 'fa-moon'), 6000);
  }

  document.querySelectorAll('.btn, .icon-btn, .slider-btn, .socials a').forEach(el => {
    el.addEventListener('mouseenter', sfxHover);
    el.addEventListener('click', sfxClick);
  });

  /* Cursor */
  const cDot = document.getElementById('cDot');
  const cRing = document.getElementById('cRing');
  let mx = 0, my = 0, rx = 0, ry = 0;
  if (window.matchMedia('(hover: hover)').matches && cDot && cRing) {
    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      cDot.style.left = mx + 'px';
      cDot.style.top  = my + 'px';
    });
    const loop = () => {
      rx += (mx - rx) * 0.15;
      ry += (my - ry) * 0.15;
      cRing.style.left = rx + 'px';
      cRing.style.top  = ry + 'px';
      requestAnimationFrame(loop);
    };
    loop();
    document.querySelectorAll('a, button, .icon-btn, input, textarea, .project-card, .skill-card, .skill-card svg, .skill-card i, .stat, .info-card, .cinfo').forEach(el => {
      el.addEventListener('mouseenter', () => cRing.classList.add('hover'));
      el.addEventListener('mouseleave', () => cRing.classList.remove('hover'));
    });
  }

  /* Matrix */
  const canvas = document.getElementById('matrix');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let animationId, lastTime = 0;
    const FPS = 30;
    const FRAME_TIME = 1000 / FPS;

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    }
    resizeCanvas();

    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>{}[]/*-+=!@#$%^&';
    const fontSize = window.innerWidth < 480 ? 12 : 14;
    let columns = Math.floor(window.innerWidth / fontSize);
    let drops = Array(columns).fill(1);

    window.addEventListener('resize', () => {
      resizeCanvas();
      columns = Math.floor(window.innerWidth / fontSize);
      drops = Array(columns).fill(1);
    });

    function drawMatrix(timestamp) {
      if (timestamp - lastTime >= FRAME_TIME) {
        lastTime = timestamp;
        ctx.fillStyle = 'rgba(3,5,11,0.08)';
        ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
        ctx.fillStyle = '#00fff0';
        ctx.font = fontSize + 'px monospace';
        for (let i = 0; i < drops.length; i++) {
          const txt = chars[Math.floor(Math.random() * chars.length)];
          ctx.fillText(txt, i * fontSize, drops[i] * fontSize);
          if (drops[i] * fontSize > window.innerHeight && Math.random() > 0.975) drops[i] = 0;
          drops[i]++;
        }
      }
      animationId = requestAnimationFrame(drawMatrix);
    }
    animationId = requestAnimationFrame(drawMatrix);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(animationId);
      else animationId = requestAnimationFrame(drawMatrix);
    });
  }

  /* Theme */
  const themeToggle = document.getElementById('themeToggle');
  const body = document.body;
  const saved = localStorage.getItem('cyber-theme');
  if (saved === 'light') {
    body.classList.remove('dark'); body.classList.add('light');
    if (themeToggle) themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
  }
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      if (body.classList.contains('light')) setTheme('dark');
      else setTheme('light');
    });
  }

  /* Navbar — GLOBAL POINTERDOWN */
  const navbar = document.getElementById('navbar');
  const menuBtn = document.getElementById('menuBtn');
  const navMenu = document.getElementById('navMenu');

  function closeMenu() {
    if (navMenu) navMenu.classList.remove('open');
    if (menuBtn) menuBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
  }

  function doNavScroll(href) {
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    const y = target.getBoundingClientRect().top + window.scrollY - 70;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }

  document.addEventListener('pointerdown', function (e) {
    const btn = e.target.closest('#menuBtn');
    const link = e.target.closest('#navMenu a');

    if (btn) {
      e.preventDefault();
      e.stopPropagation();
      if (navMenu) navMenu.classList.toggle('open');
      if (menuBtn && navMenu) {
        menuBtn.innerHTML = navMenu.classList.contains('open')
          ? '<i class="fa-solid fa-xmark"></i>'
          : '<i class="fa-solid fa-bars"></i>';
      }
      return;
    }

    if (link) {
      e.preventDefault();
      e.stopPropagation();
      const href = link.getAttribute('href');
      closeMenu();
      setTimeout(() => doNavScroll(href), 150);
    }
  }, { capture: true });

  window.addEventListener('scroll', () => {
    if (navbar) {
      if (window.scrollY > 50) navbar.classList.add('scrolled');
      else navbar.classList.remove('scrolled');
    }
    const sections = document.querySelectorAll('section[id]');
    const scrollY = window.scrollY + 100;
    sections.forEach(sec => {
      const top = sec.offsetTop;
      const bottom = top + sec.offsetHeight;
      const id = sec.getAttribute('id');
      const link = document.querySelector(`#navMenu a[href="#${id}"]`);
      if (link) {
        if (scrollY >= top && scrollY < bottom) link.classList.add('active');
        else link.classList.remove('active');
      }
    });
  });

  /* Typing */
  const typedEl = document.getElementById('typed');
  const words = ['WEB DEVELOPER', 'SECURITY ENTHUSIAST', 'LINUX USER', 'BUILDING TOOLS', 'OPEN PROJECT'];
  let wi = 0, ci = 0, deleting = false;
  function typeLoop() {
    if (!typedEl) return;
    const word = words[wi];
    typedEl.textContent = word.substring(0, ci);
    if (!deleting && ci < word.length) { ci++; setTimeout(typeLoop, 90); }
    else if (!deleting && ci === word.length) { deleting = true; setTimeout(typeLoop, 1500); }
    else if (deleting && ci > 0) { ci--; setTimeout(typeLoop, 40); }
    else { deleting = false; wi = (wi + 1) % words.length; setTimeout(typeLoop, 400); }
  }
  typeLoop();

  /* Reveal */
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('show');
        if (e.target.classList.contains('stats')) animateStats();
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

  function animateStats() {
    document.querySelectorAll('.stat h3[data-count]').forEach(el => {
      if (el.dataset.done) return;
      el.dataset.done = '1';
      const target = +el.dataset.count;
      let cur = 0;
      const step = Math.max(1, Math.ceil(target / 60));
      const t = setInterval(() => {
        cur += step;
        if (cur >= target) { cur = target; clearInterval(t); }
        el.textContent = cur;
      }, 25);
    });
  }

  /* Skill bars */
  const barObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const fill = e.target;
        setTimeout(() => { fill.style.width = fill.dataset.w + '%'; }, 200);
        barObs.unobserve(fill);
      }
    });
  }, { threshold: 0.3 });
  document.querySelectorAll('.bar-fill').forEach(el => barObs.observe(el));

  /* Slider */
  const slider = document.getElementById('slider');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const dotsWrap = document.getElementById('sliderDots');
  let slideIdx = 0;

  function getVisible() {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 992) return 2;
    return 3;
  }
  function maxIdx() {
    if (!slider) return 0;
    return Math.max(0, slider.querySelectorAll('.project-card').length - getVisible());
  }
  function buildDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    for (let i = 0; i <= maxIdx(); i++) {
      const b = document.createElement('button');
      b.addEventListener('click', () => { slideIdx = i; updateSlider(); });
      dotsWrap.appendChild(b);
    }
  }
  function updateSlider() {
    if (!slider || !dotsWrap) return;
    if (slideIdx < 0) slideIdx = 0;
    if (slideIdx > maxIdx()) slideIdx = maxIdx();
    const card = slider.querySelector('.project-card');
    if (!card) return;
    const cardW = card.offsetWidth + 20;
    slider.style.transform = `translateX(-${slideIdx * cardW}px)`;
    dotsWrap.querySelectorAll('button').forEach((b, i) => {
      b.classList.toggle('active', i === slideIdx);
    });
  }
  if (prevBtn) prevBtn.addEventListener('click', () => { slideIdx--; updateSlider(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { slideIdx++; updateSlider(); });

  if (slider) {
    let startX = 0, moving = false;
    slider.addEventListener('touchstart', e => { startX = e.touches[0].clientX; moving = true; }, { passive: true });
    slider.addEventListener('touchmove', e => {
      if (!moving) return;
      const dx = e.touches[0].clientX - startX;
      if (Math.abs(dx) > 50) {
        if (dx < 0) slideIdx++; else slideIdx--;
        updateSlider();
        moving = false;
      }
    }, { passive: true });
    slider.addEventListener('touchend', () => moving = false);

    let auto = setInterval(() => {
      slideIdx++;
      if (slideIdx > maxIdx()) slideIdx = 0;
      updateSlider();
    }, 5000);
    slider.addEventListener('mouseenter', () => clearInterval(auto));
    slider.addEventListener('mouseleave', () => {
      auto = setInterval(() => {
        slideIdx++;
        if (slideIdx > maxIdx()) slideIdx = 0;
        updateSlider();
      }, 5000);
    });
  }

  window.addEventListener('resize', () => { buildDots(); updateSlider(); });
  buildDots();
  updateSlider();

  /* Back top */
  const backTop = document.getElementById('backTop');
  window.addEventListener('scroll', () => {
    if (backTop) {
      if (window.scrollY > 500) backTop.classList.add('show');
      else backTop.classList.remove('show');
    }
  });
  if (backTop) {
    backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* Form — Kirim ke Web3Forms + Dashboard */
/* Form — Kirim ke Formspree + Dashboard */
async function handleSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('button[type="submit"]') || form.querySelector('button');
  const orig = btn.innerHTML;

  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> MENGIRIM...';
  if (typeof sfxClick === 'function') sfxClick();

  const formData = new FormData(form);
  const payload = Object.fromEntries(formData);

  let okCount = 0;
  let lastErr = null;

  // 1. Kirim ke Formspree (email)
  try {
    const r1 = await fetch('https://formspree.io/f/xqparanr', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    if (r1.ok) {
      okCount++;
    } else {
      const d = await r1.json().catch(() => ({}));
      lastErr = d.error || d.message || 'Formspree error';
    }
  } catch (err) {
    lastErr = err.message;
  }

  // 2. Kirim ke dashboard API (SQLite)
  try {
    const r2 = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: payload.name || '',
        email: payload.email || '',
        subject: payload.subject || payload._subject || 'Pesan Baru',
        message: payload.message || ''
      })
    });
    if (r2.ok) okCount++;
  } catch (err) {
    lastErr = err.message;
  }

  // Hasil
  if (okCount > 0) {
    btn.innerHTML = '<i class="fa-solid fa-check"></i> TERKIRIM!';
    if (typeof sfxOk === 'function') sfxOk();
    if (typeof unlock === 'function') {
      unlock('contact', 'SIGNAL SENT', 'Pesan berhasil terkirim', 'fa-paper-plane');
    }
    form.reset();
    setTimeout(() => {
      btn.innerHTML = orig;
      btn.disabled = false;
    }, 2500);
  } else {
    btn.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> GAGAL';
    if (typeof showToast === 'function') {
      showToast('GAGAL KIRIM', lastErr || 'Coba lagi nanti', 'fa-triangle-exclamation');
    }
    setTimeout(() => {
      btn.innerHTML = orig;
      btn.disabled = false;
    }, 2500);
  }
}

window.handleSubmit = handleSubmit;

  /* Scroll progress */
  const scrollProgress = document.getElementById('scrollProgress');
  if (scrollProgress) {
    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = (scrollTop / docHeight) * 100;
      scrollProgress.style.width = pct + '%';
    }, { passive: true });
  }

  /* 3D tilt */
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.project-card, .skill-card, .stat, .info-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(1000px) rotateX(${y * -8}deg) rotateY(${x * 8}deg) translateY(-6px) scale(1.02)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  /* Magnetic buttons */
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('mousemove', e => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px) translateY(-4px) scale(1.03)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
  }

  /* Stagger */
  document.querySelectorAll('.skills-cards .skill-card, .stats .stat, .info-grid .info-card').forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = `opacity .6s cubic-bezier(.16,1,.3,1) ${i * 0.08}s, transform .6s cubic-bezier(.16,1,.3,1) ${i * 0.08}s`;
  });
  const staggerObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        staggerObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.skills-cards .skill-card, .stats .stat, .info-grid .info-card').forEach(el => {
    staggerObserver.observe(el);
  });

  if ('vibrate' in navigator) {
    document.querySelectorAll('.btn, .icon-btn, .slider-btn, .socials a').forEach(el => {
      el.addEventListener('touchstart', () => navigator.vibrate(10), { passive: true });
    });
  }
});

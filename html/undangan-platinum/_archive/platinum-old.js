/* =====================================================
   ZANA PLATINUM — Cosmic Garden Logic
   Starfield + Particles + Carousel + Voice + QR + RSVP
   ===================================================== */

(function () {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return document.querySelectorAll(s); };

  /* ═══════════════════════════════════════════════
     1. STARFIELD CANVAS
     ═══════════════════════════════════════════════ */
  function initStarfield() {
    var canvas = document.getElementById('starfield');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var stars = [];
    var w, h;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    for (var i = 0; i < 200; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.5 + 0.3,
        a: Math.random(),
        speed: Math.random() * 0.02 + 0.005,
        dir: Math.random() > 0.5 ? 1 : -1
      });
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      stars.forEach(function (s) {
        s.a += s.speed * s.dir;
        if (s.a > 1) { s.a = 1; s.dir = -1; }
        if (s.a < 0.1) { s.a = 0.1; s.dir = 1; }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + s.a + ')';
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ═══════════════════════════════════════════════
     2. FLOATING PARTICLES
     ═══════════════════════════════════════════════ */
  function initParticles() {
    var canvas = document.getElementById('particles');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var particles = [];
    var w, h;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    var colors = ['#e8b4a8', '#f4e4c1', '#d4af37', '#6b4a7a'];

    for (var i = 0; i < 30; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2 + 1,
        vx: (Math.random() - 0.5) * 0.3,
        vy: -Math.random() * 0.4 - 0.1,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.5 + 0.3,
        pulse: Math.random() * Math.PI * 2
      });
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      particles.forEach(function (p) {
        p.x += p.vx;
        p.y += p.vy;
        p.pulse += 0.03;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        var a = p.alpha * (0.5 + 0.5 * Math.sin(p.pulse));
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ═══════════════════════════════════════════════
     3. PRELOADER
     ═══════════════════════════════════════════════ */
  function initPreloader() {
    var bar = document.getElementById('preloaderBar');
    var preloader = document.getElementById('preloader');
    if (!bar || !preloader) return;

    document.body.style.overflow = 'hidden';
    var progress = 0;
    var interval = setInterval(function () {
      progress += Math.random() * 12 + 4;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(function () {
          preloader.classList.add('hide');
          document.body.style.overflow = '';
        }, 500);
      }
      bar.style.width = progress + '%';
    }, 130);
  }

  /* ═══════════════════════════════════════════════
     4. ENVELOPE
     ═══════════════════════════════════════════════ */
  window.openEnvelope = function () {
    var wrap = document.getElementById('envelopeWrap');
    if (!wrap || wrap.classList.contains('opened')) return;
    if (navigator.vibrate) navigator.vibrate([30, 60, 80, 60, 30]);
    wrap.classList.add('opened');
    setTimeout(function () { toast('💫 Amplop terbuka'); }, 1800);
  };

  window.openInvitation = function () {
    var cover = document.getElementById('cover');
    if (!cover) return;
    cover.classList.add('slide-up');
    document.body.style.overflow = '';
    document.body.classList.add('invitation-open');

    var music = document.getElementById('bgMusic');
    if (music) {
      music.volume = 0;
      music.play().then(function () {
        var vinyl = document.getElementById('musicVinyl');
        if (vinyl) vinyl.classList.add('playing');
        var vol = 0;
        var fade = setInterval(function () {
          vol += 0.04;
          if (vol >= 0.7) { vol = 0.7; clearInterval(fade); }
          music.volume = vol;
        }, 100);
      }).catch(function () {});
    }

    setTimeout(function () {
      var hero = document.getElementById('hero');
      if (hero) hero.scrollIntoView({ behavior: 'smooth' });
    }, 400);
  };

  /* ═══════════════════════════════════════════════
     5. MUSIC TOGGLE
     ═══════════════════════════════════════════════ */
  window.toggleMusic = function () {
    var music = document.getElementById('bgMusic');
    var vinyl = document.getElementById('musicVinyl');
    if (!music) return;
    if (music.paused) {
      music.play();
      if (vinyl) vinyl.classList.add('playing');
    } else {
      music.pause();
      if (vinyl) vinyl.classList.remove('playing');
    }
  };

  /* ═══════════════════════════════════════════════
     6. COUNTDOWN
     ═══════════════════════════════════════════════ */
  function initCountdown() {
    var D = window.WEDDING_DATA;
    if (!D || !D.wedding || !D.wedding.dateISO) return;
    var target = new Date(D.wedding.dateISO).getTime();
    if (isNaN(target)) return;

    function pad(n) { return String(n).padStart(2, '0'); }

    function tick() {
      var diff = target - Date.now();
      var dEl = document.getElementById('cdDays');
      var hEl = document.getElementById('cdHours');
      var mEl = document.getElementById('cdMinutes');
      var sEl = document.getElementById('cdSeconds');
      if (!dEl) return;
      if (diff <= 0) {
        dEl.textContent = '00'; hEl.textContent = '00';
        mEl.textContent = '00'; sEl.textContent = '00';
        return;
      }
      dEl.textContent = pad(Math.floor(diff / 86400000));
      hEl.textContent = pad(Math.floor((diff % 86400000) / 3600000));
      mEl.textContent = pad(Math.floor((diff % 3600000) / 60000));
      sEl.textContent = pad(Math.floor((diff % 60000) / 1000));
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ═══════════════════════════════════════════════
     7. 3D CAROUSEL GALLERY
     ═══════════════════════════════════════════════ */
  function initCarousel() {
    var carousel = document.getElementById('carousel3d');
    if (!carousel) return;
    var items = carousel.querySelectorAll('.carousel-item');
    if (!items.length) return;

    var total = items.length;
    var angleStep = 360 / total;
    var radius = 300;
    var currentAngle = 0;
    var startX = 0;
    var isDragging = false;
    var dragStart = 0;

    items.forEach(function (item, i) {
      var angle = i * angleStep;
      item.style.transform = 'rotateY(' + angle + 'deg) translateZ(' + radius + 'px)';
    });

    function updateActive() {
      var activeIdx = Math.round(-currentAngle / angleStep) % total;
      if (activeIdx < 0) activeIdx += total;
      items.forEach(function (item, i) {
        item.classList.toggle('active', i === activeIdx);
      });
      var dots = document.querySelectorAll('.carousel-dot');
      dots.forEach(function (dot, i) {
        dot.classList.toggle('active', i === activeIdx);
      });
    }

    function rotateTo(angle) {
      currentAngle = angle;
      carousel.style.transform = 'translate(-50%, -50%) rotateY(' + currentAngle + 'deg)';
      updateActive();
    }

    carousel.addEventListener('mousedown', function (e) {
      isDragging = true;
      startX = e.clientX;
      dragStart = currentAngle;
    });
    window.addEventListener('mousemove', function (e) {
      if (!isDragging) return;
      var dx = e.clientX - startX;
      rotateTo(dragStart + dx * 0.5);
    });
    window.addEventListener('mouseup', function () { isDragging = false; });

    carousel.addEventListener('touchstart', function (e) {
      isDragging = true;
      startX = e.touches[0].clientX;
      dragStart = currentAngle;
    }, { passive: true });
    carousel.addEventListener('touchmove', function (e) {
      if (!isDragging) return;
      var dx = e.touches[0].clientX - startX;
      rotateTo(dragStart + dx * 0.5);
    }, { passive: true });
    carousel.addEventListener('touchend', function () { isDragging = false; });

    // Build dots
    var dotsWrap = document.getElementById('carouselDots');
    if (dotsWrap) {
      dotsWrap.innerHTML = '';
      for (var i = 0; i < total; i++) {
        var dot = document.createElement('button');
        dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
        dot.dataset.index = i;
        dot.onclick = function () {
          var idx = parseInt(this.dataset.index);
          rotateTo(-idx * angleStep);
        };
        dotsWrap.appendChild(dot);
      }
    }

    // Auto rotate
    setInterval(function () {
      if (isDragging) return;
      rotateTo(currentAngle - angleStep);
    }, 5000);

    updateActive();
  }

  /* ═══════════════════════════════════════════════
     8. SCROLL REVEAL
     ═══════════════════════════════════════════════ */
  function initReveal() {
    if (!('IntersectionObserver' in window)) return;
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('active');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    $$('.reveal-cosmic').forEach(function (el) { obs.observe(el); });
  }

  /* ═══════════════════════════════════════════════
     9. SCROLL PROGRESS
     ═══════════════════════════════════════════════ */
  function initScrollProgress() {
    var bar = document.getElementById('scrollBar');
    if (!bar) return;
    window.addEventListener('scroll', function () {
      var h = document.documentElement;
      var scrolled = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
      bar.style.width = scrolled + '%';
    }, { passive: true });
  }

  /* ═══════════════════════════════════════════════
     10. VOICE NOTE
     ═══════════════════════════════════════════════ */
  window.toggleVoice = function () {
    var audio = document.getElementById('voiceAudio');
    var btn = document.getElementById('voiceBtn');
    var icon = document.getElementById('voiceIcon');
    var status = document.getElementById('voiceStatus');
    if (!audio) return;

    var D = window.WEDDING_DATA;
    if (D && D.voiceNote && !audio.src) audio.src = D.voiceNote;
    if (!audio.src) {
      toast('💫 Voice note belum tersedia');
      return;
    }

    if (audio.paused) {
      audio.play();
      btn.classList.add('playing');
      icon.className = 'fas fa-pause';
      status.textContent = 'Memutar...';
    } else {
      audio.pause();
      btn.classList.remove('playing');
      icon.className = 'fas fa-play';
      status.textContent = 'Tap untuk memutar';
    }
  };

  /* ═══════════════════════════════════════════════
     11. QR CODE
     ═══════════════════════════════════════════════ */
  function initQR() {
    var qrEl = document.getElementById('qrcode');
    if (!qrEl || typeof QRCode === 'undefined') return;

    var params = new URLSearchParams(window.location.search);
    var tamu = params.get('to') || params.get('dear') || params.get('kepada');
    var guestName = tamu ? decodeURIComponent(tamu.replace(/\+/g, ' ')) : 'Tamu Undangan';

    var qrName = document.getElementById('qrGuestName');
    if (qrName) qrName.textContent = guestName;

    var D = window.WEDDING_DATA || {};
    var token = 'PLT-' + Math.abs(guestName.split('').reduce(function (a, c) { return ((a << 5) - a) + c.charCodeAt(0) | 0; }, 0)).toString(36).toUpperCase().padStart(6, '0');
    var data = JSON.stringify({ n: guestName, t: token, d: D.wedding ? D.wedding.dateShort : '' });

    qrEl.innerHTML = '';
    try {
      new QRCode(qrEl, {
        text: data, width: 200, height: 200,
        colorDark: '#0a0a1f', colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.H
      });
    } catch (e) { console.warn('QR error:', e); }
  }

  /* ═══════════════════════════════════════════════
     12. RSVP + FIREBASE
     ═══════════════════════════════════════════════ */
  window.submitRSVP = function (e) {
    e.preventDefault();
    var name = document.getElementById('rsvpName').value.trim();
    var hadir = document.querySelector('input[name="hadir"]:checked');
    var guests = document.getElementById('rsvpGuests').value;
    var message = document.getElementById('rsvpMessage').value.trim();

    if (!name || !hadir || !message) return;

    if (typeof db === 'undefined') {
      toast('❌ Firebase belum terhubung');
      return;
    }

    db.ref('guests').push({
      name: name,
      attendance: hadir.value,
      guests: guests,
      message: message,
      timestamp: Date.now()
    }).then(function () {
      toast('💫 Terima kasih atas ucapan Anda');
      e.target.reset();
    }).catch(function (err) {
      toast('❌ Gagal kirim: ' + err.message);
    });
  };

  function loadGuestList() {
    if (typeof db === 'undefined') return;
    var listEl = document.getElementById('guestList');
    if (!listEl) return;

    db.ref('guests').on('value', function (snapshot) {
      var data = snapshot.val() || {};
      var guests = Object.values(data).sort(function (a, b) { return b.timestamp - a.timestamp; });

      var hadir = 0, tidak = 0, totalTamu = 0;
      guests.forEach(function (g) {
        if (g.attendance === 'hadir') {
          hadir++;
          totalTamu += parseInt(g.guests || 1);
        }
        else if (g.attendance === 'tidak') tidak++;
      });

      var sHadir = document.getElementById('statHadir');
      var sTidak = document.getElementById('statTidak');
      var sTamu = document.getElementById('statTamu');
      if (sHadir) sHadir.textContent = hadir;
      if (sTidak) sTidak.textContent = tidak;
      if (sTamu) sTamu.textContent = totalTamu;

      if (!guests.length) {
        listEl.innerHTML = '<p style="text-align: center; color: var(--text-mute); font-style: italic; font-size: 0.85rem;">Belum ada ucapan. Jadilah yang pertama!</p>';
        return;
      }

      listEl.innerHTML = guests.slice(0, 20).map(function (g) {
        var initial = (g.name || '?').charAt(0).toUpperCase();
        var attLabel = g.attendance === 'hadir' ? '✓ Hadir' : g.attendance === 'tidak' ? '✗ Tidak' : '~ Ragu';
        var attColor = g.attendance === 'hadir' ? 'var(--rose-gold)' : g.attendance === 'tidak' ? 'var(--text-mute)' : 'var(--gold)';
        return '<div style="display: flex; gap: 12px; padding: 14px; background: rgba(5,5,15,0.5); border: 1px solid var(--border); border-radius: var(--r-sm);">'
          + '<div style="width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, var(--rose-gold), var(--gold)); display: flex; align-items: center; justify-content: center; color: var(--bg-deep); font-weight: 700; flex-shrink: 0;">' + initial + '</div>'
          + '<div style="flex: 1; min-width: 0;">'
          +   '<div style="display: flex; justify-content: space-between; gap: 8px; margin-bottom: 4px;">'
          +     '<strong style="color: var(--champagne); font-size: 0.9rem;">' + escapeHtml(g.name) + '</strong>'
          +     '<span style="font-size: 0.6rem; color: ' + attColor + '; letter-spacing: 1px;">' + attLabel + '</span>'
          +   '</div>'
          +   '<p style="font-size: 0.82rem; color: var(--text-dim); line-height: 1.5;">' + escapeHtml(g.message) + '</p>'
          + '</div>'
          + '</div>';
      }).join('');
    });
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  /* ═══════════════════════════════════════════════
     13. GUEST NAME FROM URL
     ═══════════════════════════════════════════════ */
  function initGuestName() {
    var params = new URLSearchParams(window.location.search);
    var tamu = params.get('to') || params.get('dear') || params.get('kepada');
    if (tamu) {
      var name = decodeURIComponent(tamu.replace(/\+/g, ' '));
      var el = document.getElementById('coverGuest');
      if (el) el.textContent = name;
    }
  }

  /* ═══════════════════════════════════════════════
     14. COPY + SHARE
     ═══════════════════════════════════════════════ */
  window.copyRekening = function (text, btn) {
    navigator.clipboard.writeText(text).then(function () {
      var original = btn.innerHTML;
      btn.innerHTML = '<i class="fas fa-check"></i> Tersalin';
      toast('💫 Nomor disalin');
      setTimeout(function () { btn.innerHTML = original; }, 2000);
    });
  };

  window.shareWhatsApp = function () {
    var url = window.location.href;
    var text = 'Assalamualaikum, kami mengundang Anda ke pernikahan kami.\n\n' + url;
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
  };

  window.copyLink = function () {
    navigator.clipboard.writeText(window.location.href).then(function () {
      toast('🔗 Link disalin');
    });
  };

  window.shareNative = function () {
    if (navigator.share) {
      navigator.share({
        title: 'Cosmic Wedding',
        text: 'Undangan Pernikahan Kami',
        url: window.location.href
      });
    } else {
      window.copyLink();
    }
  };

  /* ═══════════════════════════════════════════════
     15. TOAST
     ═══════════════════════════════════════════════ */
  var toastTimer;
  window.toast = function (msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2800);
  };

  /* ═══════════════════════════════════════════════
     16. SAVE TO CALENDAR
     ═══════════════════════════════════════════════ */
  window.saveToCalendar = function () {
    var D = window.WEDDING_DATA || {};
    var date = D.wedding && D.wedding.dateISO ? new Date(D.wedding.dateISO) : new Date();
    var start = date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    var ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ZANA Platinum//ID',
      'BEGIN:VEVENT', 'UID:' + Date.now() + '@zana-platinum',
      'DTSTAMP:' + start, 'DTSTART:' + start,
      'SUMMARY:Pernikahan ' + ((D.groom && D.groom.name) || '') + ' & ' + ((D.bride && D.bride.name) || ''),
      'LOCATION:' + ((D.venue && D.venue.name) || ''),
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    var blob = new Blob([ics], { type: 'text/calendar' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'wedding.ics'; a.click();
    URL.revokeObjectURL(url);
    toast('📅 Disimpan ke kalender');
  };

  /* ═══════════════════════════════════════════════
     17. PARALLAX HERO
     ═══════════════════════════════════════════════ */
  function initParallax() {
    var bg = document.querySelector('.hero-bg-img');
    if (!bg) return;
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      if (y < window.innerHeight) {
        bg.style.transform = 'translateY(' + (y * 0.3) + 'px) scale(1.1)';
      }
    }, { passive: true });
  }

  /* ═══════════════════════════════════════════════
     18. BOTTOM NAV ACTIVE
     ═══════════════════════════════════════════════ */
  function initNavActive() {
    if (!('IntersectionObserver' in window)) return;
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var id = e.target.id;
          $$('.bn-item-cosmic').forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { threshold: 0.3, rootMargin: '-100px 0px -50% 0px' });
    $$('section[id]').forEach(function (s) { obs.observe(s); });
  }

  /* ═══════════════════════════════════════════════
     INIT
     ═══════════════════════════════════════════════ */
  function init() {
    try {
      initStarfield();
      initParticles();
      initPreloader();
      initGuestName();
      initCountdown();
      initCarousel();
      initReveal();
      initScrollProgress();
      initQR();
      loadGuestList();
      initParallax();
      initNavActive();
      console.log('%c✨ ZANA PLATINUM v1.0 aktif', 'background:linear-gradient(135deg,#e8b4a8,#f4e4c1);color:#05050f;font-weight:bold;padding:6px 14px;border-radius:6px;font-family:monospace;');
    } catch (e) {
      console.error('❌ Platinum error:', e);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();

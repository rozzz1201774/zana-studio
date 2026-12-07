/* ============================================================
   🎨 ZANA STUDIO v2.1 — Logic
   ============================================================ */

(function () {
  'use strict';

  const $ = function (sel) { return document.querySelector(sel); };
  const $$ = function (sel) { return document.querySelectorAll(sel); };

  /* NAVBAR SCROLL */
  const nav = $('#nav');
  function onScroll() {
    if (!nav) return;
    if (window.scrollY > 40) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* MOBILE MENU */
  const menuBtn = $('#menuBtn');
  const menu = $('#menu');
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function (e) {
      e.preventDefault();
      menu.classList.toggle('open');
      menuBtn.classList.toggle('open');
    });
    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        menu.classList.remove('open');
        menuBtn.classList.remove('open');
      });
    });
    document.addEventListener('click', function (e) {
      if (!menu.contains(e.target) && !menuBtn.contains(e.target)) {
        menu.classList.remove('open');
        menuBtn.classList.remove('open');
      }
    });
  }

  /* SMOOTH SCROLL */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const y = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });

  /* CURSOR GLOW */
  const glow = $('#cursorGlow');
  if (glow && window.matchMedia('(hover: hover)').matches) {
    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let gx = mx, gy = my;
    document.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
    }, { passive: true });
    function animateGlow() {
      gx += (mx - gx) * 0.08;
      gy += (my - gy) * 0.08;
      glow.style.left = gx + 'px';
      glow.style.top = gy + 'px';
      requestAnimationFrame(animateGlow);
    }
    animateGlow();
  } else if (glow) {
    glow.style.display = 'none';
  }

  /* COUNTER — Hero Meta + Harga */
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count') || el.getAttribute('data-price'), 10);
    if (!target || isNaN(target)) return;
    const duration = 1600;
    const start = performance.now();
    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased);
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    }
    requestAnimationFrame(tick);
  }

  /* REVEAL ON SCROLL */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('show');
          obs.unobserve(entry.target);
          const counterEl = entry.target.querySelector('[data-count]');
          if (counterEl) animateCounter(counterEl);
          const priceEl = entry.target.querySelector('[data-price]');
          if (priceEl) animateCounter(priceEl);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    reveals.forEach(function (el) { obs.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('show'); });
    $$('[data-count], [data-price]').forEach(animateCounter);
  }

  /* PHONE PARALLAX (mobile) */
  const phoneWrap = $('#phoneWrap');
  if (phoneWrap && window.matchMedia('(max-width: 768px)').matches) {
    window.addEventListener('scroll', function () {
      const scrolled = window.scrollY;
      if (scrolled > window.innerHeight) return;
      phoneWrap.style.transform = 'translateY(' + (scrolled * -0.08) + 'px)';
    }, { passive: true });
  }

  /* PHONE TILT (desktop) */
  if (phoneWrap && window.matchMedia('(hover: hover)').matches) {
    const phone = phoneWrap.querySelector('.phone');
    phoneWrap.addEventListener('mousemove', function (e) {
      if (!phone) return;
      const rect = phoneWrap.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      phone.style.transform =
        'perspective(1200px) ' +
        'rotateY(' + (x * 12) + 'deg) ' +
        'rotateX(' + (-y * 12) + 'deg) ' +
        'translateY(' + (y * -8) + 'px)';
    });
    phoneWrap.addEventListener('mouseleave', function () {
      if (phone) phone.style.transform = '';
    });
  }

  /* NAV ACTIVE LINK */
  const sections = $$('section[id]');
  const navLinks = $$('.menu a');
  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    const navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach(function (link) {
            link.classList.toggle('active', link.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { threshold: 0.3, rootMargin: '-100px 0px -60% 0px' });
    sections.forEach(function (sec) { navObs.observe(sec); });
  }

  /* COPY REKENING DEMO */
  const rekCopy = document.querySelector('.rek-copy');
  if (rekCopy) {
    rekCopy.addEventListener('click', function (e) {
      e.stopPropagation();
      rekCopy.style.color = 'var(--coral)';
      setTimeout(function () { rekCopy.style.color = ''; }, 800);
    });
  }

  /* CARD SPOTLIGHT */
  if (window.matchMedia('(hover: hover)').matches) {
    $$('.card, .showcard, .price-card, .step').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--mx', x + '%');
        card.style.setProperty('--my', y + '%');
      });
    });
  }

  /* CONSOLE SIGNATURE */
  console.log('%c ZANA STUDIO %c v2.1 ',
    'background: linear-gradient(135deg, #8b1e3f, #5a0f28); color: #fff; padding: 6px 12px; border-radius: 6px 0 0 6px; font-weight: bold; font-family: monospace; font-size: 13px;',
    'background: #0a0a0f; color: #c9a26a; padding: 6px 12px; border-radius: 0 6px 6px 0; font-weight: bold; font-family: monospace; font-size: 13px;');
  console.log('%c Designed & built by Roma', 'color: #a0a0b0; font-style: italic;');

})();

/* SHOWCASE SLIDER */
document.querySelectorAll('.sc-nav-btn').forEach(function (btn) {
  btn.addEventListener('click', function () {
    const slider = document.getElementById('slider-' + btn.dataset.slider);
    if (!slider) return;
    const card = slider.querySelector('.showcard');
    if (!card) return;
    const scrollAmount = card.offsetWidth + 20;
    slider.scrollBy({ left: parseInt(btn.dataset.dir, 10) * scrollAmount, behavior: 'smooth' });
  });
});

document.querySelectorAll('.showcase-slider').forEach(function (slider) {
  const name = slider.id.replace('slider-', '');
  const prev = document.querySelector('.sc-nav-btn[data-slider="' + name + '"][data-dir="-1"]');
  const next = document.querySelector('.sc-nav-btn[data-slider="' + name + '"][data-dir="1"]');
  function update() {
    if (!prev || !next) return;
    const max = slider.scrollWidth - slider.clientWidth;
    prev.disabled = slider.scrollLeft <= 5;
    next.disabled = slider.scrollLeft >= max - 5;
  }
  slider.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  setTimeout(update, 100);
});

/* ============================================================
   TIER MODAL
   ============================================================ */
const TIER_DATA = {
  platinum: {
    tier: 'Platinum',
    title: 'Paket Signature',
    price: 'Rp 135rb',
    priceOld: 'Rp 300rb',
    desc: 'Signature tertinggi ZANA. Berbagai tema adat eksklusif (Jawa, Sunda, Minang, dll) dengan efek 3D, video preloader + audio etnik, ornamen daerah. Fitur eksklusif yang gak ada di Premium.',
    note: '<i class="fa-solid fa-crown"></i> <b>PROMO 55% OFF</b> dari Rp 300rb jadi Rp 135rb. <b>Fitur eksklusif</b>: video preloader + audio etnik, efek 3D card, rundown naratif, musik tradisional. Termasuk <b>hosting 1 Tahun</b>, <b>12x revisi</b>, dan pilihan dari berbagai tema adat.',
    demos: [
      { name: 'Adat Jawa Kraton', desc: 'Prasasti, lontar, gong, wayang. Video preloader + gending Jawa.', url: '/undangan-adat-jawa/' },
      { name: 'Adat Sunda', desc: 'Nuansa Parahyangan + kebaya Sunda. Segera hadir.', url: '#' },
      { name: 'Adat Minang', desc: 'Rumah gadang + songket. Segera hadir.', url: '#' }
    ],
    features: [
      { t: 'Semua fitur <b>Premium</b>', ok: true },
      { t: '<b>Video preloader sakral</b> + audio etnik', ok: true },
      { t: '<b>Efek 3D card</b> (parallax + float + tilt)', ok: true },
      { t: '<b>Scroll reveal dramatis</b> + partikel adat', ok: true },
      { t: '<b>Rundown naratif</b> (prasasti/lontar/serat)', ok: true },
      { t: '<b>Kisah cinta</b> dengan visual adat', ok: true },
      { t: '<b>Arch card ukir</b> + ornamen daerah', ok: true },
      { t: '<b>Musik etnik</b> (gending/sasando/kecapi)', ok: true },
      { t: '<b>QR Check-In tamu</b> (eksklusif Platinum)', ok: true },
      { t: '<b>Live Streaming</b> + Wedding Hashtag', ok: true },
      { t: '<b>12x revisi</b> (minor/major)', ok: true },
      { t: '<b>Hosting 1 Tahun</b>', ok: true },
      { t: 'Pilih dari <b>berbagai tema adat</b> eksklusif', ok: true },
    ]
  },
  premium: {
    tier: 'Premium',
    title: 'Paket Eksklusif',
    price: 'Rp 115rb',
    priceOld: 'Rp 250rb',
    desc: 'Paket mewah untuk undangan berkesan. 8x revisi, hosting 6 bulan. Cocok untuk pasangan yang ingin undangan elegan.',
    note: '<i class="fa-solid fa-fire"></i> <b>PROMO 54% OFF</b> dari Rp 250rb jadi Rp 115rb. Termasuk 8x revisi, <b>hosting 6 bulan</b>, dan backup aset.',
    demos: [
      { name: 'Eternal Luxury', desc: 'Platinum + champagne gold. Amplop 3D flip, flip card, live streaming.', url: '/undangan-eternal-luxury/' },
      { name: 'Royal Maroon', desc: 'Burgundy + gold. Wax seal, QR check-in, partikel emas.', url: '/undangan-royal-maroon/' },
      { name: 'Sakura Blossom', desc: 'Blush pink + floral Jepang. Bunga mekar, petal rain.', url: '/undangan-sakura-blossom/' },
      { name: 'Aurora Night', desc: 'Navy + neon cyan. Aurora curtain, starfield, digital clock.', url: '/undangan-aurora-night/' }
    ],
    features: [
      { t: 'Cover personal (nama tamu otomatis)', ok: true },
      { t: 'Quote / Bismillah pembuka', ok: true },
      { t: 'Info mempelai + kedua orang tua', ok: true },
      { t: 'Akad + Resepsi + Peta Google Maps', ok: true },
      { t: 'Simpan ke Kalender (Google/Apple)', ok: true },
      { t: 'Countdown hari-H real-time', ok: true },
      { t: 'Love Story Timeline', ok: true },
      { t: 'Galeri Foto (max <b>12 foto</b>) + Lightbox zoom', ok: true },
      { t: 'RSVP Online + Ucapan & Doa', ok: true },
      { t: 'Kado Digital (rekening + alamat kirim)', ok: true },
      { t: 'Doa untuk Mempelai (arab + latin)', ok: true },
      { t: 'Adab Menghadiri Walimah', ok: true },
      { t: 'Musik Latar (auto-play)', ok: true },
      { t: 'Bottom Navigation', ok: true },
      { t: '<b>8x revisi</b> (minor/major)', ok: true },
      { t: '<b>Hosting 6 bulan</b>', ok: true },
      { t: 'Backup aset (HTML/CSS/JS)', ok: true }
    ]
  },
  elegan: {
    tier: 'Elegan',
    title: 'Paket Favorit',
    price: 'Rp 90rb',
    desc: 'Fitur lengkap untuk undangan yang berkesan. Pilih 1 dari 4 tema eksklusif yang udah siap pakai.',
    note: '<i class="fa-solid fa-gem"></i> <b>4x revisi</b>. <b>Hosting 3 bulan</b>. Bebas pilih 1 dari 4 tema di bawah.',
    demos: [
      { name: 'Celestial Night', desc: 'Malam berbintang + gold. Mewah, dramatis, sinematik.', url: '/undangan/celestial/' },
      { name: 'Botanical Sage', desc: 'Natural, tenang, earthy. Editorial magazine style.', url: '/undangan/botanical/' },
      { name: 'Royal Sapphire', desc: 'Navy + silver. Art Deco klasik, formal.', url: '/undangan/sapphire/' },
      { name: 'Blush Romance', desc: 'Blush pink + rose gold. Feminin, dreamy.', url: '/undangan/blush/' }
    ],
    features: [
      { t: 'Cover personal (nama tamu otomatis)', ok: true },
      { t: 'Quote / Bismillah pembuka', ok: true },
      { t: 'Info mempelai + kedua orang tua', ok: true },
      { t: 'Akad + Resepsi + Peta Google Maps', ok: true },
      { t: 'Countdown hari-H real-time', ok: true },
      { t: 'Love Story Timeline', ok: true },
      { t: 'Galeri Foto (max <b>6 foto</b>)', ok: true },
      { t: 'RSVP Online + Ucapan & Doa', ok: true },
      { t: 'Kado Digital', ok: true },
      { t: 'Musik Latar', ok: true },
      { t: 'Bottom Navigation', ok: true },
      { t: '<b>4x revisi</b>', ok: true },
      { t: '<b>Hosting 3 bulan</b>', ok: true },
      { t: 'Pilih dari 4 tema eksklusif', ok: true },
      { t: 'Doa & Adab Walimah', ok: false }
    ]
  },
  minimalis: {
    tier: 'Minimalis',
    title: 'Paket Ringkas',
    price: 'Rp 50rb',
    desc: 'Simpel, clean, modern. Semua yang dibutuhkan tanpa yang gak perlu.',
    note: '<i class="fa-solid fa-circle"></i> Fokus ke fungsi inti. <b>2x revisi</b>. <b>Hosting 1 bulan</b>.',
    features: [
      { t: 'Cover personal (nama tamu)', ok: true },
      { t: 'Quote pembuka', ok: true },
      { t: 'Info mempelai + orang tua', ok: true },
      { t: 'Akad + Resepsi + Peta Lokasi', ok: true },
      { t: 'Countdown hari-H', ok: true },
      { t: 'Galeri Foto (max <b>5 foto</b>)', ok: true },
      { t: 'RSVP Online + Ucapan', ok: true },
      { t: 'Musik Latar', ok: true },
      { t: '<b>2x revisi</b>', ok: true },
      { t: '<b>Hosting 1 bulan</b>', ok: true },
      { t: 'Kado Digital', ok: false },
      { t: 'Love Story Timeline', ok: false },
      { t: 'Doa & Adab Walimah', ok: false },
      { t: 'Bottom Navigation', ok: false }
    ]
  }
};

const tierModal = document.getElementById('tierModal');
const tmTier = document.getElementById('tmTier');
const tmTitle = document.getElementById('tmTitle');
const tmPrice = document.getElementById('tmPrice');
const tmDesc = document.getElementById('tmDesc');
const tmList = document.getElementById('tmList');
const tmNote = document.getElementById('tmNote');
const tmWa = document.getElementById('tmWa');
const tmClose = document.getElementById('tmClose');
const tmBackdrop = document.getElementById('tmBackdrop');

function openTierModal(tierKey) {
  const data = TIER_DATA[tierKey];
  if (!data || !tierModal) return;
  const oldDemos = document.querySelector('.tier-demos-wrap');
  if (oldDemos) oldDemos.remove();

  tmTier.className = 'tier-modal-tier ' + tierKey;
  tmTier.innerHTML = '<i class="fa-solid fa-crown"></i> ' + data.tier;
  tmTitle.textContent = data.title;
  tmPrice.textContent = data.price;
  tmDesc.textContent = data.desc;
  tmNote.innerHTML = data.note;

  tmList.innerHTML = data.features.map(function (f) {
    var icon = f.ok ? '<i class="fa-solid fa-check"></i>' : '<i class="fa-solid fa-xmark"></i>';
    var cls = f.ok ? '' : ' class="no"';
    return '<li' + cls + '>' + icon + '<span>' + f.t + '</span></li>';
  }).join('');

  if (data.demos && data.demos.length) {
    var demosHtml = document.createElement('div');
    demosHtml.className = 'tier-demos-wrap';
    demosHtml.innerHTML =
      '<div class="tier-modal-sub" style="margin-top: 12px;">' +
        '<i class="fa-solid fa-eye"></i><span>Preview Tema</span>' +
      '</div>' +
      '<div class="tier-demos">' +
        data.demos.map(function (d) {
          return '<a href="' + d.url + '" target="_blank" rel="noopener noreferrer" class="tier-demo-item">' +
            '<div class="tier-demo-info"><b>' + d.name + '</b><span>' + d.desc + '</span></div>' +
            '<i class="fa-solid fa-arrow-up-right-from-square"></i>' +
          '</a>';
        }).join('') +
      '</div>';
    tmList.insertAdjacentElement('afterend', demosHtml);
  }

  var waMsg = encodeURIComponent('Halo ZANA STUDIO, saya tertarik dengan paket *' + data.tier + '* (' + data.price + '). Bisa info lebih lanjut?');
  tmWa.href = 'https://wa.me/6283893897346?text=' + waMsg;

  tierModal.classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closeTierModal() {
  if (!tierModal) return;
  tierModal.classList.remove('show');
  document.body.style.overflow = '';
}

document.querySelectorAll('.showcase-detail-btn').forEach(function (btn) {
  btn.addEventListener('click', function (e) {
    e.preventDefault();
    openTierModal(btn.dataset.tier);
  });
});

document.querySelectorAll('.price-card .price-btn[data-tier]').forEach(function (btn) {
  btn.addEventListener('click', function (e) {
    e.preventDefault();
    openTierModal(btn.dataset.tier);
  });
});

if (tmClose) tmClose.addEventListener('click', closeTierModal);
if (tmBackdrop) tmBackdrop.addEventListener('click', closeTierModal);
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeTierModal(); });


/* PROMO TIMER */
(function initPromoTimer() {
  var promoDays = document.getElementById('promo-days');
  if (!promoDays) return;
  var promoEnd = new Date('February 8, 2027 23:59:59').getTime();
  function updatePromoTimer() {
    var now = Date.now();
    var diff = promoEnd - now;
    if (diff <= 0) { promoDays.innerText = '0'; return; }
    promoDays.innerText = Math.floor(diff / 86400000);
  }
  updatePromoTimer();
  setInterval(updatePromoTimer, 3600000);
})();

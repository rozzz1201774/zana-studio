document.addEventListener('DOMContentLoaded', () => {
    document.body.classList.add('locked');
    const params = new URLSearchParams(window.location.search);
    const tamu = params.get('to');
    if (tamu) {
        const name = decodeURIComponent(tamu.replace(/\+/g, ' '));
        const coverGuest = document.getElementById('cover-guest-name');
        if (coverGuest) coverGuest.innerText = name;
    }
    const msgInput = document.getElementById('g-message');
    if (msgInput) { msgInput.addEventListener('input', () => { const c = document.getElementById('char-count'); if (c) c.innerText = msgInput.value.length; }); }
    initScrollObserver(); initScrollSpy(); initScrollProgress(); initGallery(); initAcaraCarousel(); initGalleryCarouselDots();
});
window.addEventListener('load', () => {
    const bar = document.getElementById('preloader-progress'); const preloader = document.getElementById('preloader'); if (!bar || !preloader) return;
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 12 + 4;
        if (progress >= 100) { progress = 100; clearInterval(interval); setTimeout(() => { preloader.classList.add('hide'); document.body.style.overflow = ''; }, 500); }
        bar.style.width = progress + '%';
    }, 130);
});
function openInvitation() {
    const cover = document.getElementById('welcome-cover'); if (!cover) return;
    cover.classList.add('slide-up'); document.body.style.overflow = ''; document.body.classList.add('invitation-open');
    setTimeout(() => { const hero = document.getElementById('hero'); if (hero) hero.scrollIntoView({ behavior: 'smooth' }); }, 400);
}
function initScrollObserver() { const observer = new IntersectionObserver((entries) => { entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('active'); } }); }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }); document.querySelectorAll('.reveal-on-scroll, section').forEach(el => { observer.observe(el); }); }
function initScrollSpy() { const sections = document.querySelectorAll('section[id], div[id="hero"]'); const sideDots = document.querySelectorAll('.side-dot'); const bottomItems = document.querySelectorAll('.bn-item'); if (!sections.length) return; window.addEventListener('scroll', () => { let current = ''; const scrollY = window.scrollY + 250; sections.forEach(sec => { if (scrollY >= sec.offsetTop && scrollY < sec.offsetTop + sec.offsetHeight) { current = sec.id; } }); sideDots.forEach(dot => { dot.classList.toggle('active', dot.dataset.section === current); }); bottomItems.forEach(item => { item.classList.toggle('active', item.getAttribute('href') === '#' + current); }); }); [...sideDots, ...bottomItems].forEach(link => { link.addEventListener('click', e => { const href = link.getAttribute('href'); if (!href || !href.startsWith('#')) return; e.preventDefault(); const target = document.querySelector(href); if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); }); }
function initScrollProgress() { const bar = document.getElementById('scroll-progress-bar'); if (!bar) return; window.addEventListener('scroll', () => { const h = document.documentElement; const scrolled = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100; bar.style.width = scrolled + '%'; }); }
function initAcaraCarousel() { const track = document.getElementById('acara-track'); const dots = document.querySelectorAll('#acara-dots .carousel-dot'); if (!track || !dots.length) return; track.addEventListener('scroll', () => { const scrollLeft = track.scrollLeft; const cardWidth = track.children[0].offsetWidth + 20; const index = Math.round(scrollLeft / cardWidth); dots.forEach((d, i) => { d.classList.toggle('active', i === index); }); }); dots.forEach(dot => { dot.addEventListener('click', () => { const index = parseInt(dot.dataset.index); const cardWidth = track.children[0].offsetWidth + 20; track.scrollTo({ left: index * cardWidth, behavior: 'smooth' }); }); }); }
function initGallery() { const slides = document.querySelectorAll('#gallery-track .gal-slide'); if (!slides.length) return; galleryImages = []; slides.forEach((slide, index) => { const img = slide.querySelector('img'); if (!img) return; galleryImages.push({ src: img.getAttribute('src'), alt: img.getAttribute('alt') || 'Foto ' + (index + 1) }); slide.addEventListener('click', () => openLightbox(index)); }); const thumbsContainer = document.getElementById('lb-thumbs'); if (thumbsContainer) { thumbsContainer.innerHTML = galleryImages.map((img, i) => '<div class="lb-thumb" data-index="' + i + '" onclick="goToImage(' + i + ')"><img src="' + img.src + '" alt="' + img.alt + '"></div>').join(''); } const totalEl = document.getElementById('lb-total'); if (totalEl) totalEl.innerText = galleryImages.length; }
function initGalleryCarouselDots() { const track = document.getElementById('gallery-track'); const dotsContainer = document.getElementById('gallery-dots'); if (!track || !dotsContainer) return; const slides = track.querySelectorAll('.gal-slide'); if (!slides.length) return; dotsContainer.innerHTML = Array.from(slides).map((_, i) => '<span class="carousel-dot' + (i === 0 ? ' active' : '') + '" data-index="' + i + '"></span>').join(''); const dots = dotsContainer.querySelectorAll('.carousel-dot'); track.addEventListener('scroll', () => { const scrollLeft = track.scrollLeft; const slideWidth = slides[0].offsetWidth + 20; const index = Math.round(scrollLeft / slideWidth); dots.forEach((d, i) => { d.classList.toggle('active', i === index); }); }); dots.forEach(dot => { dot.addEventListener('click', () => { const index = parseInt(dot.dataset.index); const slideWidth = slides[0].offsetWidth + 20; track.scrollTo({ left: index * slideWidth, behavior: 'smooth' }); }); }); }
function openLightbox(index) { const lb = document.getElementById('lightbox'); if (!lb) return; currentIndex = index; updateLightboxImage(); lb.classList.add('active'); document.body.style.overflow = 'hidden'; }
function closeLightbox() { const lb = document.getElementById('lightbox'); if (!lb) return; lb.classList.remove('active'); document.body.style.overflow = ''; const img = document.getElementById('lightbox-img'); if (img) img.classList.remove('zoomed'); }

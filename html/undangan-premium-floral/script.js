document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const guest = params.get('to');
    if (guest) {
        const name = decodeURIComponent(guest.replace(/\+/g, ' '));
        const el = document.getElementById('cover-guest-name');
        if (el) el.textContent = name;
    }

    const container = document.getElementById('particles');
    const createParticle = () => {
        const p = document.createElement('div');
        p.classList.add('particle');
        const size = Math.random() * 6 + 2;
        p.style.width = size + 'px';
        p.style.height = size + 'px';
        p.style.left = Math.random() * 100 + 'vw';
        p.style.animationDuration = Math.random() * 5 + 5 + 's';
        p.style.animationDelay = Math.random() * 5 + 's';
        container.appendChild(p);
        setTimeout(() => p.remove(), 10000);
    };
    setInterval(createParticle, 300);

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('active');
        });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    const targetDate = new Date('December 12, 2024 08:00:00').getTime();
    setInterval(() => {
        const distance = targetDate - new Date().getTime();
        if (distance < 0) return;
        document.getElementById('days').innerText = Math.floor(distance / (1000 * 60 * 60 * 24)).toString().padStart(2, '0');
        document.getElementById('hours').innerText = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)).toString().padStart(2, '0');
        document.getElementById('minutes').innerText = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)).toString().padStart(2, '0');
        document.getElementById('seconds').innerText = Math.floor((distance % (1000 * 60)) / 1000).toString().padStart(2, '0');
    }, 1000);
});

window.addEventListener('load', () => {
    setTimeout(() => {
        const preloader = document.getElementById('preloader');
        if (preloader) preloader.classList.add('hide');
    }, 2000);
});

window.openInvitation = function() {
    const cover = document.getElementById('cover');
    const main = document.getElementById('main-content');
    if (cover) cover.classList.add('hidden');
    if (main) main.classList.add('show');
    document.body.style.overflow = 'auto';
    window.scrollTo(0, 0);
};

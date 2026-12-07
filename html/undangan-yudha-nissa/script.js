document.addEventListener('DOMContentLoaded', () => {
    // 1. Nama Tamu
    const params = new URLSearchParams(window.location.search);
    const guest = params.get('to');
    if (guest) {
        const el = document.getElementById('cover-guest-name');
        if (el) el.textContent = decodeURIComponent(guest.replace(/\+/g, ' '));
    }

    // 2. Countdown
    const targetDate = new Date('December 12, 2024 08:00:00').getTime();
    setInterval(() => {
        const distance = targetDate - new Date().getTime();
        if (distance < 0) return;
        document.getElementById('days').innerText = Math.floor(distance / (1000 * 60 * 60 * 24)).toString().padStart(2, '0');
        document.getElementById('hours').innerText = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)).toString().padStart(2, '0');
        document.getElementById('minutes').innerText = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)).toString().padStart(2, '0');
        document.getElementById('seconds').innerText = Math.floor((distance % (1000 * 60)) / 1000).toString().padStart(2, '0');
    }, 1000);

    // 3. Reveal Scroll
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('active');
        });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    // 4. Efek 3D Tilt di Cover
    const coverContent = document.querySelector('.cover-content');
    document.addEventListener('touchmove', (e) => {
        if (!coverContent) return;
        const touch = e.touches[0];
        const x = (window.innerWidth / 2 - touch.clientX) / 30;
        const y = (window.innerHeight / 2 - touch.clientY) / 30;
        coverContent.style.transform = `perspective(1000px) rotateX(${-y}deg) rotateY(${x}deg) scale(1.02)`;
    }, { passive: true });

    document.addEventListener('touchend', () => {
        if (coverContent) coverContent.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale(1)`;
    });
});

// 5. Buka Undangan
window.openInvitation = function() {
    const cover = document.getElementById('cover-section');
    const main = document.getElementById('main-content');
    if (cover) cover.classList.add('hidden');
    if (main) main.classList.add('show');
    document.body.classList.remove('locked');
    setTimeout(() => {
        const hero = document.querySelector('.hero-section');
        if (hero) hero.scrollIntoView({ behavior: 'smooth' });
    }, 400);
};

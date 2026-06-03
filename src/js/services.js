document.addEventListener('DOMContentLoaded', () => {
    // --- Intersection Observer for Reveals ---
    const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');

                // Specific logic for stats
                if (entry.target.classList.contains('services-stats')) {
                    animateStats();
                }

                // Specific logic for process line
                if (entry.target.classList.contains('service-process')) {
                    const line = entry.target.querySelector('.process-line-progress');
                    if (line) line.style.width = '100%';
                }
            }
        });
    }, observerOptions);

    // Observe elements
    const elementsToObserve = [
        document.querySelector('.services-hero'),
        document.querySelector('.detail-hero'),
        document.querySelector('.services-stats'),
        document.querySelector('.service-process'),
        document.querySelector('.services-cta'),
        ...document.querySelectorAll('.timeline-block'),
        ...document.querySelectorAll('.service-glass-card'),
        ...document.querySelectorAll('.process-step')
    ];

    elementsToObserve.forEach(el => {
        if (el) revealObserver.observe(el);
    });

    // --- Detail Hero Interactions (Cursor & Parallax) ---
    const detailHero = document.querySelector('.detail-hero');
    if (detailHero) {
        const bgImg = detailHero.querySelector('.detail-hero-bg img');
        const cursorGrad = detailHero.querySelector('.mouse-cursor-gradient');

        detailHero.addEventListener('mousemove', (e) => {
            const rect = detailHero.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            if (cursorGrad) {
                cursorGrad.style.left = `${x}px`;
                cursorGrad.style.top = `${y}px`;
            }

            if (bgImg) {
                const moveX = (x / rect.width - 0.5) * 40;
                const moveY = (y / rect.height - 0.5) * 40;
                bgImg.style.transform = `scale(1.15) translate(${moveX}px, ${moveY}px)`;
            }
        });

        // Activation delay for initial reveal
        setTimeout(() => detailHero.classList.add('active'), 100);
    }

    // --- Stats Animation (Reused from About) ---
    function animateStats() {
        const stats = document.querySelectorAll('.stat-item h2');
        stats.forEach(stat => {
            if (stat.classList.contains('counted')) return;
            stat.classList.add('counted');

            const targetStr = stat.getAttribute('data-count');
            const target = parseInt(targetStr);
            let current = 0;
            const duration = 2000;
            const increment = target / (duration / 16);

            const updateCount = () => {
                current += increment;
                if (current < target) {
                    stat.innerText = Math.floor(current) + (targetStr.includes('+') ? '+' : (targetStr.includes('M') ? 'M+' : ''));
                    requestAnimationFrame(updateCount);
                } else {
                    stat.innerText = targetStr;
                }
            };
            updateCount();
        });
    }

    // --- Parallax (Scroll) ---
    window.addEventListener('scroll', () => {
        const scroll = window.scrollY;

        // Parallax for regular hero bg
        const heroBg = document.getElementById('heroBgImg');
        if (heroBg) {
            heroBg.style.transform = `scale(1.1) translateY(${scroll * 0.3}px)`;
        }

        // Parallax for detail hero bg (if applicable on scroll)
        const detailBg = document.querySelector('.detail-hero-bg img');
        if (detailBg && detailHero && !detailHero.matches(':hover')) {
            detailBg.style.transform = `scale(1.1) translateY(${scroll * 0.2}px)`;
        }
    });
});

document.addEventListener('DOMContentLoaded', () => {
    // --- Scroll Animations ---
    const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    };

    const luxuryObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');

                // Trigger specific logic based on section
                if (entry.target.classList.contains('luxury-stats')) {
                    animateStats();
                }

                if (entry.target.classList.contains('luxury-timeline')) {
                    animateTimelineLine();
                }

                if (entry.target.classList.contains('brand-story')) {
                    entry.target.querySelector('.story-content').classList.add('active');
                }
            }
        });
    }, observerOptions);

    // Observe specific luxury elements
    const luxuryElements = [
        document.querySelector('.about-hero'),
        document.querySelector('.about-website'),
        document.querySelector('.mission-vision'),
        document.querySelector('.luxury-timeline'),
        document.querySelector('.team-showcase-new'),
        document.querySelector('.core-values'),
        document.querySelector('.luxury-stats'),
        ...document.querySelectorAll('.timeline-item-new'),
        ...document.querySelectorAll('.glass-card'),
        ...document.querySelectorAll('.team-card-premium'),
        ...document.querySelectorAll('.value-card'),
        ...document.querySelectorAll('.web-feature-card')
    ];

    luxuryElements.forEach(el => {
        if (el) luxuryObserver.observe(el);
    });



    // --- Stats Counter Logic ---
    function animateStats() {
        const stats = document.querySelectorAll('.stat-item h2');
        stats.forEach(stat => {
            if (stat.classList.contains('counted')) return;
            stat.classList.add('counted');

            const target = parseInt(stat.getAttribute('data-count'));
            let current = 0;
            const duration = 2000;
            const increment = target / (duration / 16);

            const updateCount = () => {
                current += increment;
                if (current < target) {
                    stat.innerText = Math.floor(current) + (stat.innerText.includes('+') ? '+' : (stat.innerText.includes('M') ? 'M+' : ''));
                    requestAnimationFrame(updateCount);
                } else {
                    stat.innerText = target + (stat.innerText.includes('+') ? '+' : (stat.innerText.includes('M') ? 'M+' : ''));
                }
            };
            updateCount();
        });
    }

    // --- Timeline Line Animation ---
    function animateTimelineLine() {
        const line = document.querySelector('.timeline-line');
        if (line) {
            line.style.height = '100%';
            line.style.transition = 'height 2.5s cubic-bezier(0.19, 1, 0.22, 1)';
        }
    }

    // --- Parallax ---
    window.addEventListener('scroll', () => {
        const scroll = window.pageYOffset;

        // Parallax for story visual
        const parallaxImg = document.querySelector('.parallax-img');
        if (parallaxImg) {
            parallaxImg.style.transform = `translateY(${scroll * 0.1 - 50}px)`;
        }
    });
});


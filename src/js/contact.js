/**
 * ELARA Innovative Contact Experience JS
 * "The Concierge Interface"
 */

document.addEventListener('DOMContentLoaded', () => {



    /* --- 2. KINETIC SCROLL REVEALS --- */
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');

                // Special handling for info cubes sequence
                if (entry.target.classList.contains('info-wall')) {
                    const cubes = entry.target.querySelectorAll('.info-cube');
                    cubes.forEach((cube, index) => {
                        setTimeout(() => cube.classList.add('active'), index * 150);
                    });
                }
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal-up, .contact-hero-premium, .contact-hero-global').forEach(el => revealObserver.observe(el));

    /* --- 3. PERSPECTIVE MOUSE MOVEMENT (INFO WALL) --- */
    const infoWall = document.querySelector('.info-wall');
    if (infoWall) {
        window.addEventListener('mousemove', (e) => {
            const x = (e.clientX / window.innerWidth - 0.5) * 20;
            const y = (e.clientY / window.innerHeight - 0.5) * 20;

            infoWall.style.transform = `rotateY(${x}deg) rotateX(${-y}deg)`;
        });
    }

    /* --- 4. DIALOGUE FORM LOGIC --- */
    const form = document.getElementById('innovativeContactForm');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = form.querySelector('.liquid-btn');
            const originalHTML = btn.innerHTML;

            // Visual feedback loop
            btn.style.width = btn.offsetWidth + 'px'; // Lock width
            btn.innerHTML = '<span>Processing...</span>';
            btn.style.pointerEvents = 'none';

            setTimeout(() => {
                const wrap = document.querySelector('.concierge-form-wrap');
                wrap.style.opacity = '0';
                wrap.style.transform = 'translateY(-20px)';

                setTimeout(() => {
                    wrap.innerHTML = `
                        <div class="success-dialogue reveal-up active" style="text-align: center; padding: 4rem 0;">
                            <div class="success-icon-wrap" style="margin-bottom: 2rem;">
                                <i class="ri-check-line" style="font-size: 5rem; color: var(--accent-gold); border: 1px solid var(--accent-gold); border-radius: 50%; padding: 1.5rem;"></i>
                            </div>
                            <h2 class="heading-md">Inquiry Received</h2>
                            <p class="premium-text" style="opacity: 0.6; margin-top: 1rem;">The ELARA concierge team has been notified. Expect a personalized response within the next cycle.</p>
                            <button onclick="location.reload()" class="btn btn-primary" style="margin-top: 3rem; background: var(--text-brown); color: white; border: none;">Begin New Inquiry</button>
                        </div>
                    `;
                    wrap.style.opacity = '1';
                    wrap.style.transform = 'translateY(0)';
                }, 600);
            }, 2000);
        });
    }

    /* --- 5. INTERACTIVE MAP FILTERING --- */
    // Map coloring is handled via CSS grayscale filter + inversion for a luxury monotone look.

});

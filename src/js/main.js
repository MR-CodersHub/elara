/**
 * ELARA Main JS
 * Scroll Reveals, Tilt, Page Transitions, Store Wiring
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ─── 1. HEADER SCROLL ─────────────────────── */
    const header = document.querySelector('.header');
    if (header) {
        const checkScroll = () => {
            header.classList.toggle('scrolled', window.scrollY > 50);
        };
        window.addEventListener('scroll', checkScroll);
        checkScroll(); // Check immediately on load
    }

    /* ─── 1.1 MOBILE MENU TOGGLE ───────────────── */
    const navActions = document.querySelector('.nav-actions');
    const navLinks = document.querySelector('.nav-links');
    if (navActions && navLinks && !document.querySelector('.mobile-menu-toggle')) {
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'mobile-menu-toggle';
        toggleBtn.setAttribute('aria-label', 'Toggle Navigation Menu');
        toggleBtn.innerHTML = '<i class="ri-menu-line"></i>';
        
        navActions.appendChild(toggleBtn);
        
        toggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            navLinks.classList.toggle('mobile-active');
            const icon = toggleBtn.querySelector('i');
            if (navLinks.classList.contains('mobile-active')) {
                icon.className = 'ri-close-line';
            } else {
                icon.className = 'ri-menu-line';
            }
        });

        // Close menu on clicking links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('mobile-active');
                toggleBtn.querySelector('i').className = 'ri-menu-line';
            });
        });

        // Close menu on clicking outside
        document.addEventListener('click', (e) => {
            if (!navLinks.contains(e.target) && !toggleBtn.contains(e.target) && navLinks.classList.contains('mobile-active')) {
                navLinks.classList.remove('mobile-active');
                toggleBtn.querySelector('i').className = 'ri-menu-line';
            }
        });
    }

    /* ─── 2. SCROLL REVEAL ──────────────────────── */
    const scrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                scrollObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll(
        '.reveal, .hero-content, .category-card, .product-card, .service-item, .glass-panel'
    ).forEach(el => {
        el.classList.add('reveal-on-scroll');
        scrollObserver.observe(el);
    });

    /* ─── 3. MAGNETIC BUTTONS ───────────────────── */
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const r = btn.getBoundingClientRect();
            btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) / 6}px, ${(e.clientY - r.top - r.height / 2) / 6}px)`;
        });
        btn.addEventListener('mouseleave', () => btn.style.transform = '');
    });

    /* ─── 4. 3D TILT ────────────────────────────── */
    document.querySelectorAll('.product-card, .hero-visual').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const r = card.getBoundingClientRect();
            const x = ((e.clientX - r.left) / r.width - 0.5) * 12;
            const y = ((e.clientY - r.top) / r.height - 0.5) * -12;
            card.style.transform = `perspective(900px) rotateX(${y}deg) rotateY(${x}deg) translateY(-4px)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(900px) rotateX(0) rotateY(0) translateY(0)';
        });
    });

    /* ─── 5. E-COMMERCE EVENT DELEGATION ────────── */
    window.updateAllCards = function () {
        document.querySelectorAll('.product-card[data-id]').forEach(updateCardState);
    };

    function updateCardState(card) {
        const productId = card.dataset.id;
        const item = window.Store.cart.find(i => i.id === productId);
        const info = card.querySelector('.product-info');
        if (!info) return;

        let existingStepper = info.querySelector('.card-qty-stepper');
        let existingBtn = info.querySelector('.add-cart');

        if (item) {
            if (existingBtn) existingBtn.style.display = 'none';
            if (!existingStepper) {
                existingStepper = document.createElement('div');
                existingStepper.className = 'card-qty-stepper';
                info.appendChild(existingStepper);
            }
            existingStepper.innerHTML = `
                <button class="qty-btn dec" title="Decrease"><i class="ri-subtract-line"></i></button>
                <span class="qty-count">${item.quantity}</span>
                <button class="qty-btn inc" title="Increase"><i class="ri-add-line"></i></button>
            `;
        } else {
            if (existingStepper) existingStepper.remove();
            if (existingBtn) existingBtn.style.display = 'block';
        }
    }

    // Initialize Card States
    window.updateAllCards();

    document.addEventListener('click', (e) => {
        const card = e.target.closest('.product-card[data-id]');
        if (!card) return;

        const product = {
            id: card.dataset.id,
            name: card.dataset.name,
            price: parseFloat(card.dataset.price),
            image: card.dataset.image
        };

        // --- Add to Cart (Initial) ---
        if (e.target.closest('.add-cart') || e.target.closest('.add-to-cart-icon')) {
            window.Store.addToCart(product);
            window.updateAllCards();

            // Pulse animation for header bag
            const cartContainer = document.querySelector('.cart-icon-container');
            if (cartContainer) {
                cartContainer.classList.add('cart-icon-pulse');
                setTimeout(() => cartContainer.classList.remove('cart-icon-pulse'), 500);
            }
            return;
        }

        // --- Quantity Stepper Logic ---
        if (e.target.closest('.qty-btn')) {
            const btn = e.target.closest('.qty-btn');
            const isInc = btn.classList.contains('inc');
            const currentItem = window.Store.cart.find(i => i.id === product.id);

            if (isInc) {
                window.Store.addToCart(product);
            } else if (currentItem) {
                if (currentItem.quantity > 1) {
                    window.Store.updateQuantity(product.id, -1);
                } else {
                    window.Store.removeFromCart(product.id);
                }
            }
            window.updateAllCards();
            return;
        }

        // --- Wishlist Toggle ---
        if (e.target.closest('.wishlist-btn')) {
            const btn = e.target.closest('.wishlist-btn');
            const icon = btn.querySelector('i');
            const added = window.Store.toggleWishlist(product);
            icon.className = added ? 'ri-heart-fill' : 'ri-heart-line';
            icon.style.color = added ? '#e74c3c' : '';
        }
    });

    /* ─── 6. INIT WISHLIST ICON STATES ──────────── */
    document.querySelectorAll('.product-card[data-id]').forEach(card => {
        if (window.Store && window.Store.isInWishlist(card.dataset.id)) {
            const icon = card.querySelector('.wishlist-btn i');
            if (icon) {
                icon.className = 'ri-heart-fill';
                icon.style.color = '#e74c3c';
            }
        }
    });

    /* ─── 7. QUICK VIEW MODAL ───────────────────── */
    const modalOverlay = document.createElement('div');
    modalOverlay.className = 'modal-overlay';
    modalOverlay.innerHTML = `
        <div class="modal-content">
            <button class="modal-close"><i class="ri-close-line"></i></button>
            <div class="modal-img-container">
                <img src="" class="modal-img" alt="Product Preview">
            </div>
            <div class="modal-details">
                <span class="text-gold" style="text-transform:uppercase;font-size:0.85rem;letter-spacing:3px;">New Arrival</span>
                <h2 class="heading-lg modal-title" style="margin:0.8rem 0 0.4rem;"></h2>
                <p class="product-price modal-price" style="font-size:1.5rem;margin-bottom:1.5rem;"></p>
                <p style="opacity:0.7;margin-bottom:2rem;line-height:1.8;">Experience the essence of luxury with this meticulously crafted piece, designed to elevate your everyday style.</p>
                
                <div class="modal-qty-selector">
                    <span>Quantity</span>
                    <button class="modal-dec"><i class="ri-subtract-line"></i></button>
                    <span class="modal-qty-val">1</span>
                    <button class="modal-inc"><i class="ri-add-line"></i></button>
                </div>

                <button class="btn btn-primary modal-add-cart" style="width:100%;">Add to Bag</button>
            </div>
        </div>`;
    document.body.appendChild(modalOverlay);

    let modalQty = 1;
    const updateModalQty = (val) => {
        modalQty = Math.max(1, modalQty + val);
        modalOverlay.querySelector('.modal-qty-val').textContent = modalQty;
    };

    modalOverlay.querySelector('.modal-dec').onclick = () => updateModalQty(-1);
    modalOverlay.querySelector('.modal-inc').onclick = () => updateModalQty(1);

    const closeModal = () => {
        modalOverlay.classList.remove('active');
        setTimeout(() => modalOverlay.style.visibility = 'hidden', 300);
    };

    modalOverlay.querySelector('.modal-close').addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', e => { if (e.target === modalOverlay) closeModal(); });

    document.addEventListener('click', e => {
        if (e.target.closest('.quick-view-btn')) {
            const card = e.target.closest('.product-card');
            if (!card) return;

            modalQty = 1;
            modalOverlay.querySelector('.modal-qty-val').textContent = modalQty;
            modalOverlay.querySelector('.modal-img').src = card.querySelector('img').src;
            modalOverlay.querySelector('.modal-title').textContent = card.querySelector('h3').textContent;
            modalOverlay.querySelector('.modal-price').textContent = card.querySelector('.product-price').textContent;

            // Wire modal add-to-cart
            modalOverlay.querySelector('.modal-add-cart').onclick = () => {
                window.Store.addToCart({
                    id: card.dataset.id,
                    name: card.dataset.name,
                    price: parseFloat(card.dataset.price),
                    image: card.dataset.image,
                    quantity: modalQty
                });

                // Update card stepper if present on the page
                const sameCard = document.querySelector(`.product-card[data-id="${card.dataset.id}"]`);
                if (sameCard) updateCardState(sameCard);

                closeModal();
            };

            modalOverlay.style.visibility = 'visible';
            requestAnimationFrame(() => requestAnimationFrame(() => modalOverlay.classList.add('active')));
        }
    });

    /* ─── 8. PAGE TRANSITION ────────────────────── */
    const overlay = document.createElement('div');
    overlay.className = 'page-transition';
    document.body.appendChild(overlay);

    document.addEventListener('click', e => {
        const link = e.target.closest('a[href]');
        if (!link) return;
        const url = link.href;
        if (link.hostname !== window.location.hostname) return;
        if (url.includes('#') || link.target) return;
        if (url.startsWith('javascript:')) return;

        e.preventDefault();
        overlay.classList.add('active');
        setTimeout(() => window.location.href = url, 550);
    });

    /* ─── 9. PARALLAX ───────────────────────────── */
    const parallaxImgs = document.querySelectorAll('.parallax-img');
    if (parallaxImgs.length) {
        window.addEventListener('scroll', () => {
            parallaxImgs.forEach(img => {
                img.style.transform = `translateY(${window.scrollY * (img.dataset.speed || 0.3)}px)`;
            });
        });
    }

    /* ─── 10. NUMBER COUNTER ─────────────────────── */
    const countObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const target = parseInt(el.getAttribute('data-target') || 0);
            const step = target / (2000 / 16);
            let current = 0;
            const tick = () => {
                current = Math.min(current + step, target);
                el.textContent = Math.ceil(current);
                if (current < target) requestAnimationFrame(tick);
            };
            tick();
            countObserver.unobserve(el);
        });
    }, { threshold: 0.5 });

    document.querySelectorAll('.stat-number[data-target]').forEach(el => countObserver.observe(el));

    /* ─── 11. TESTIMONIAL SLIDER ─────────────────── */
    const slider = document.querySelector('.testimonial-carousel');
    if (slider) {
        setInterval(() => {
            if (slider.scrollLeft + slider.clientWidth >= slider.scrollWidth) {
                slider.scrollTo({ left: 0, behavior: 'smooth' });
            } else {
                slider.scrollBy({ left: 400, behavior: 'smooth' });
            }
        }, 4000);
    }

    /* ─── 12. BACK TO TOP & FOOTER LOGIC ──────────────── */
    const backToTop = document.getElementById('backToTop');
    if (backToTop) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 500) {
                backToTop.classList.add('active');
            } else {
                backToTop.classList.remove('active');
            }
        });

        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Magnetic footer social buttons
    document.querySelectorAll('.social-circle-btn').forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const r = btn.getBoundingClientRect();
            btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) / 3}px, ${(e.clientY - r.top - r.height / 2) / 3}px) scale(1.1)`;
        });
        btn.addEventListener('mouseleave', () => btn.style.transform = '');
    });
});

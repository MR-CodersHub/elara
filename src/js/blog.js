/**
 * ELARA Journal / Blog JS
 * Comprehensive Filtering, Search, Slider, Newsletter
 */

document.addEventListener('DOMContentLoaded', () => {

    /* --- 1. HERO PARALLAX (Removed per request) --- */



    /* --- 3. UNIVERSAL FILTER & SEARCH LOGIC --- */
    const filterTabs = document.querySelectorAll('.cat-tab');
    const blogSearch = document.getElementById('blogSearch');
    const allArticles = document.querySelectorAll('.premium-blog-card, .featured-large-card, .mini-article-card');
    const featuredSection = document.querySelector('.featured-magazine-section');

    let activeFilter = 'all';
    let searchQuery = '';

    function performFiltering() {
        allArticles.forEach(card => {
            const category = card.dataset.category || 'all';
            const title = card.querySelector('h2, h3')?.textContent.toLowerCase() || '';
            const desc = card.querySelector('p')?.textContent.toLowerCase() || '';

            const matchesFilter = activeFilter === 'all' || category === activeFilter;
            const matchesSearch = title.includes(searchQuery) || desc.includes(searchQuery);

            if (matchesFilter && matchesSearch) {
                card.style.display = 'block';
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, 10);
            } else {
                card.style.display = 'none';
                card.style.opacity = '0';
            }
        });

        if (featuredSection) {
            const visibleFeatured = featuredSection.querySelectorAll('[data-category][style*="display: block"]');
            featuredSection.style.display = visibleFeatured.length > 0 ? 'block' : 'none';
        }
    }

    if (filterTabs.length) {
        filterTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                filterTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                activeFilter = tab.dataset.filter;
                performFiltering();
            });
        });
    }

    if (blogSearch) {
        blogSearch.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase();
            performFiltering();
        });
    }

    /* --- 4. TRENDING SLIDER --- */
    const trendingWrapper = document.getElementById('trendingWrapper');
    const prevBtn = document.getElementById('prevSlide');
    const nextBtn = document.getElementById('nextSlide');

    if (trendingWrapper && prevBtn && nextBtn) {
        const scrollAmount = 400;

        nextBtn.addEventListener('click', () => {
            trendingWrapper.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        });

        prevBtn.addEventListener('click', () => {
            trendingWrapper.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
        });

        const checkScroll = () => {
            prevBtn.style.opacity = trendingWrapper.scrollLeft <= 0 ? '0.3' : '1';
            nextBtn.style.opacity = trendingWrapper.scrollLeft + trendingWrapper.clientWidth >= trendingWrapper.scrollWidth - 5 ? '0.3' : '1';
        };

        trendingWrapper.addEventListener('scroll', checkScroll);
        window.addEventListener('resize', checkScroll);
        checkScroll();
    }

    /* --- 5. NEWSLETTER FUNCTIONALITY --- */
    const subscribeForm = document.querySelector('.subscribe-form');
    if (subscribeForm) {
        subscribeForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = subscribeForm.querySelector('input');
            const btn = subscribeForm.querySelector('button');

            if (input.value) {
                btn.disabled = true;
                btn.textContent = 'Processing...';

                setTimeout(() => {
                    const newsletterBox = document.querySelector('.newsletter-box');
                    newsletterBox.innerHTML = `
                        <div class="success-message reveal active" style="padding: 2rem;">
                            <i class="ri-checkbox-circle-line" style="font-size: 3.5rem; color: var(--accent-gold);"></i>
                            <h2 style="margin-top: 1rem; font-size: 2.2rem;">You're on the list!</h2>
                            <p class="premium-text" style="opacity: 0.8; margin-top: 0.5rem;">Thank you for joining. The next edit arrives soon.</p>
                        </div>
                    `;
                }, 1500);
            }
        });
    }

    /* --- 6. REVEAL ANIMATIONS --- */
    const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                revealObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
});

/**
 * ELARA Shop Engine
 * Product Rendering, Filtering, Search, and Modals
 */

document.addEventListener('DOMContentLoaded', () => {

    const products = [
        { id: 'p1', name: 'Timeless Watch', price: 299.00, category: 'Watches', image: '../assets/img/watchs.jfif' },
        { id: 'p2', name: 'Classic Bag', price: 399.00, category: 'Accessories', image: '../assets/img/bags.jfif' },
        { id: 'p3', name: 'Midnight Essence', price: 120.00, category: 'Skin Care', image: '../assets/img/perfume.jfif' },
        { id: 'p4', name: 'Radiance Serum', price: 85.00, category: 'Skin Care', image: '../assets/img/skin.jfif' },
        { id: 'p5', name: 'Golden Cuff', price: 450.00, category: 'Jewelry', image: '../assets/img/golden cuff.jpg' },
        { id: 'p6', name: 'Pearl Drops', price: 280.00, category: 'Jewelry', image: '../assets/img/peral ear drop.jpg' },
        { id: 'p7', name: 'Ceramic Vase', price: 95.00, category: 'Accessories', image: '../assets/img/ceramic vase.jpg' },
        { id: 'p8', name: 'Diamond Ring', price: 1200.00, category: 'Jewelry', image: '../assets/img/jewl.jfif' },
        { id: 'p9', name: 'Santal Candle', price: 55.00, category: 'Accessories', image: '../assets/img/candel.jpg' },
        { id: 'p10', name: 'Velvet Bag', price: 1500.00, category: 'Accessories', image: '../assets/img/velvet bag.jpg' },
        { id: 'p11', name: 'Emerald Pendant', price: 850.00, category: 'Jewelry', image: '../assets/img/celestial pendant.jpg' },
        { id: 'p12', name: 'Lunar Chrono', price: 550.00, category: 'Watches', image: '../assets/img/watc.jfif' }
    ];

    let filteredProducts = [...products];
    const grid = document.getElementById('shop-products');
    const searchInput = document.getElementById('shop-search');
    const categoryFilter = document.getElementById('category-filter');
    const sortFilter = document.getElementById('sort-filter');
    const emptyState = document.getElementById('shop-empty-state');
    const loadMoreBtn = document.getElementById('load-more-btn');

    // Intersection Observer for card reveal
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    function renderShopProducts() {
        if (!grid) return;

        if (filteredProducts.length === 0) {
            grid.innerHTML = '';
            emptyState.style.display = 'block';
            if (loadMoreBtn) loadMoreBtn.parentElement.style.display = 'none';
            return;
        }

        emptyState.style.display = 'none';
        if (loadMoreBtn) loadMoreBtn.parentElement.style.display = 'block';

        grid.innerHTML = filteredProducts.map((p, index) => {
            const isWishlisted = window.Store.isInWishlist(p.id);
            return `
            <div class="shop-card" data-id="${p.id}" style="transition-delay: ${index % 4 * 0.1}s">
                <div class="shop-card-visual">
                    <img src="${p.image}" alt="${p.name}" loading="lazy">
                    <div class="shop-card-overlay">
                        <button class="shop-action-btn quick-view-btn" title="Quick View">
                            <i class="ri-eye-line"></i>
                        </button>
                    </div>
                </div>
                <div class="shop-card-info">
                    <div class="shop-card-header">
                        <div class="shop-card-title-wrap">
                            <span class="shop-card-cat">${p.category}</span>
                            <h3 class="shop-card-name">${p.name}</h3>
                        </div>
                        <button class="shop-action-btn wishlist-btn ${isWishlisted ? 'active' : ''}" title="Add to Wishlist">
                            <i class="${isWishlisted ? 'ri-heart-fill' : 'ri-heart-line'}"></i>
                        </button>
                    </div>
                    <div class="shop-card-footer">
                        <span class="shop-card-price">$${p.price.toFixed(2)}</span>
                        <button class="add-to-cart-btn btn btn-primary">
                            Add to Bag
                        </button>
                    </div>
                </div>
            </div>
            `;
        }).join('');

        // Re-observe new cards
        document.querySelectorAll('.shop-card').forEach(card => revealObserver.observe(card));
    }

    /* ─── Filtering Logic ────────────────────────── */
    function applyFilters() {
        const query = searchInput.value.toLowerCase();
        const cat = categoryFilter.value;
        const sort = sortFilter.value;

        filteredProducts = products.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(query);
            const matchesCat = cat === 'all' || p.category === cat;
            return matchesSearch && matchesCat;
        });

        // Sorting
        if (sort === 'price-low') filteredProducts.sort((a, b) => a.price - b.price);
        else if (sort === 'price-high') filteredProducts.sort((a, b) => b.price - a.price);
        else if (sort === 'popular') filteredProducts.sort(() => Math.random() - 0.5); // Mock popular

        renderShopProducts();
    }

    if (searchInput) searchInput.addEventListener('input', applyFilters);
    if (categoryFilter) categoryFilter.addEventListener('change', applyFilters);
    if (sortFilter) sortFilter.addEventListener('change', applyFilters);
    if (document.getElementById('clear-filters')) {
        document.getElementById('clear-filters').addEventListener('click', () => {
            searchInput.value = '';
            categoryFilter.value = 'all';
            sortFilter.value = 'newest';
            applyFilters();
        });
    }

    /* ─── Event Delegation (Modal, Cart, Wishlist) ─ */
    const modal = document.getElementById('quick-view-modal');
    if (grid) {
        grid.addEventListener('click', (e) => {
            const card = e.target.closest('.shop-card');
            if (!card) return;
            const id = card.dataset.id;
            const product = products.find(p => p.id === id);

            // Add to Cart
            if (e.target.closest('.add-to-cart-btn')) {
                window.Store.addToCart(product);
                return;
            }

            // Wishlist
            if (e.target.closest('.wishlist-btn')) {
                const btn = e.target.closest('.wishlist-btn');
                const added = window.Store.toggleWishlist(product);
                const icon = btn.querySelector('i');
                icon.className = added ? 'ri-heart-fill' : 'ri-heart-line';
                btn.classList.toggle('active', added);
                return;
            }

            // Quick View
            if (e.target.closest('.quick-view-btn')) {
                openQuickView(product);
                return;
            }
        });
    }

    function openQuickView(p) {
        if (!modal) return;
        document.getElementById('modal-img').src = p.image;
        document.getElementById('modal-title').textContent = p.name;
        document.getElementById('modal-price').textContent = `$${p.price.toFixed(2)}`;
        document.getElementById('modal-cat').textContent = p.category;

        const addBtn = document.getElementById('modal-add-btn');
        addBtn.onclick = () => {
            window.Store.addToCart(p);
            closeModal();
        };

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (modal) {
        modal.querySelector('.modal-close-btn').addEventListener('click', closeModal);
        modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    }

    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
            loadMoreBtn.classList.add('loading');
            loadMoreBtn.innerHTML = '<i class="ri-loader-4-line ri-spin"></i> <span>Searching Archives...</span>';

            setTimeout(() => {
                // Simulate loading more products (duplicating for demo)
                const more = products.slice(0, 4).map(p => ({ ...p, id: p.id + '_extra' }));
                filteredProducts = [...filteredProducts, ...more];
                renderShopProducts();

                loadMoreBtn.classList.remove('loading');
                loadMoreBtn.innerHTML = '<span>Load More Pieces</span> <i class="ri-more-line"></i>';
                loadMoreBtn.parentElement.style.display = 'none'; // Only load once for demo
            }, 800);
        });
    }

    /* ─── Global UI Logic ───────────────────────── */
    const header = document.querySelector('.header');
    const backToTop = document.getElementById('backToTop');

    window.addEventListener('scroll', () => {
        if (header) header.classList.toggle('scrolled', window.scrollY > 50);
        if (backToTop) {
            if (window.scrollY > 500) backToTop.classList.add('active');
            else backToTop.classList.remove('active');
        }
    });

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ─── Mobile Menu Toggle ────────────────────── */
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

    // Initial Sync & Render
    if (window.Store) window.Store.syncUI();
    renderShopProducts();
});

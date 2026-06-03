/**
 * ELARA Store Engine v2
 * Self-contained — works without a bundler
 * Exposes `window.Store` globally
 */

(function () {

    const Store = {
        cart: JSON.parse(localStorage.getItem('elara_cart')) || [],
        wishlist: JSON.parse(localStorage.getItem('elara_wishlist')) || [],

        /* ─── CART ─────────────────────────────── */

        addToCart(product) {
            const existing = this.cart.find(i => i.id === product.id);
            if (existing) {
                existing.quantity += (product.quantity || 1);
            } else {
                this.cart.push({ ...product, quantity: product.quantity || 1 });
            }
            this.save();
            this.syncUI();
            this.notify(`<i class="ri-shopping-bag-line"></i> <span><strong>${product.name}</strong> added to bag</span>`);
        },

        removeFromCart(productId) {
            this.cart = this.cart.filter(i => i.id !== productId);
            this.save();
            this.syncUI();
            this.notify(`<i class="ri-delete-bin-line"></i> <span>Item removed from bag</span>`);
        },

        updateQuantity(productId, delta) {
            const product = this.cart.find(i => i.id === productId);
            if (product) {
                product.quantity += delta;
                if (product.quantity < 1) product.quantity = 1;
                this.save();
                this.syncUI();
            }
        },

        clearCart() {
            this.cart = [];
            this.save();
            this.syncUI();
        },

        /* ─── WISHLIST ──────────────────────────── */

        toggleWishlist(product) {
            const index = this.wishlist.findIndex(i => i.id === product.id);
            if (index > -1) {
                this.wishlist.splice(index, 1);
                this.notify(`<i class="ri-heart-line"></i> <span>Removed from wishlist</span>`);
            } else {
                this.wishlist.push(product);
                this.notify(`<i class="ri-heart-fill" style="color:#e74c3c"></i> <span><strong>${product.name}</strong> saved to wishlist</span>`);
            }
            this.save();
            this.syncUI();
            return index === -1; // true = added
        },

        isInWishlist(productId) {
            return this.wishlist.some(i => i.id === productId);
        },

        moveToCart(productId) {
            const product = this.wishlist.find(i => i.id === productId);
            if (product) {
                this.addToCart(product);
                this.wishlist = this.wishlist.filter(i => i.id !== productId);
                this.save();
                this.syncUI();
            }
        },

        removeFromWishlist(productId) {
            this.wishlist = this.wishlist.filter(i => i.id !== productId);
            this.save();
            this.syncUI();
        },

        /* ─── CORE ──────────────────────────────── */

        save() {
            localStorage.setItem('elara_cart', JSON.stringify(this.cart));
            localStorage.setItem('elara_wishlist', JSON.stringify(this.wishlist));
        },

        syncUI() {
            // Cart Badges
            const cartTotal = this.cart.reduce((sum, i) => sum + i.quantity, 0);
            document.querySelectorAll('.cart-badge').forEach(badge => {
                badge.textContent = cartTotal;
                badge.classList.add('badge-pulse');
                setTimeout(() => badge.classList.remove('badge-pulse'), 300);
            });

            // Wishlist Badges
            document.querySelectorAll('.wishlist-badge').forEach(badge => {
                badge.textContent = this.wishlist.length;
                badge.classList.add('badge-pulse');
                setTimeout(() => badge.classList.remove('badge-pulse'), 300);
            });

            // Trigger page-specific renders if present
            if (typeof window.renderCart === 'function') window.renderCart();
            if (typeof window.renderWishlist === 'function') window.renderWishlist();
            if (typeof window.updateAllCards === 'function') window.updateAllCards();
        },

        notify(html) {
            let container = document.querySelector('.toast-container');
            if (!container) {
                container = document.createElement('div');
                container.className = 'toast-container';
                document.body.appendChild(container);
            }

            const toast = document.createElement('div');
            toast.className = 'toast';
            toast.innerHTML = html;
            container.appendChild(toast);

            requestAnimationFrame(() => {
                requestAnimationFrame(() => toast.classList.add('active'));
            });

            setTimeout(() => {
                toast.classList.remove('active');
                setTimeout(() => toast.remove(), 500);
            }, 3000);
        }
    };

    // Auto-init badges on DOMContentLoaded
    document.addEventListener('DOMContentLoaded', () => Store.syncUI());

    // Expose globally
    window.Store = Store;

})();

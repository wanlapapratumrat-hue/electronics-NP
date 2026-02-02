/**
 * Shopping Cart Module
 * Handles cart operations and persistence
 */

const Cart = {
    items: [],

    // Initialize cart
    init() {
        this.load();
        this.updateCartCount();
    },

    // Load cart from localStorage
    load() {
        const data = localStorage.getItem(CONFIG.STORAGE_KEYS.CART);
        this.items = data ? JSON.parse(data) : [];
    },

    // Save cart to localStorage
    save() {
        localStorage.setItem(CONFIG.STORAGE_KEYS.CART, JSON.stringify(this.items));
        this.updateCartCount();
    },

    // Add item to cart
    addItem(productId, quantity = 1) {
        const product = getProductById(productId);
        if (!product) return false;

        const existingItem = this.items.find(item => item.productId === productId);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({
                productId: productId,
                quantity: quantity,
                addedAt: new Date().toISOString()
            });
        }

        this.save();
        this.showNotification(`เพิ่ม ${product.name} ลงตะกร้าแล้ว`);
        return true;
    },

    // Remove item from cart
    removeItem(productId) {
        this.items = this.items.filter(item => item.productId !== productId);
        this.save();
    },

    // Update item quantity
    updateQuantity(productId, quantity) {
        const item = this.items.find(i => i.productId === productId);
        if (item) {
            if (quantity <= 0) {
                this.removeItem(productId);
            } else {
                item.quantity = quantity;
                this.save();
            }
        }
    },

    // Increase quantity
    increaseQuantity(productId) {
        const item = this.items.find(i => i.productId === productId);
        if (item) {
            const product = getProductById(productId);
            if (product && item.quantity < product.stock) {
                item.quantity++;
                this.save();
            }
        }
    },

    // Decrease quantity
    decreaseQuantity(productId) {
        const item = this.items.find(i => i.productId === productId);
        if (item) {
            if (item.quantity > 1) {
                item.quantity--;
                this.save();
            } else {
                this.removeItem(productId);
            }
        }
    },

    // Get cart items with product info
    getItems() {
        return this.items.map(item => {
            const product = getProductById(item.productId);
            return {
                ...item,
                product: product,
                subtotal: product ? product.price * item.quantity : 0
            };
        }).filter(item => item.product);
    },

    // Get total items count
    getItemCount() {
        return this.items.reduce((total, item) => total + item.quantity, 0);
    },

    // Get subtotal
    getSubtotal() {
        return this.getItems().reduce((total, item) => total + item.subtotal, 0);
    },

    // Get shipping fee
    getShippingFee() {
        const subtotal = this.getSubtotal();
        return subtotal >= CONFIG.FREE_SHIPPING_MIN ? 0 : CONFIG.SHIPPING_FEE;
    },

    // Get total
    getTotal() {
        return this.getSubtotal() + this.getShippingFee();
    },

    // Check if cart is empty
    isEmpty() {
        return this.items.length === 0;
    },

    // Clear cart
    clear() {
        this.items = [];
        this.save();
    },

    // Update cart count in header
    updateCartCount() {
        const countEl = document.querySelector('.cart-count');
        if (countEl) {
            const count = this.getItemCount();
            countEl.textContent = count;
            countEl.classList.toggle('hidden', count === 0);
        }
    },

    // Show notification
    showNotification(message) {
        // Create notification element
        let notification = document.querySelector('.cart-notification');

        if (!notification) {
            notification = document.createElement('div');
            notification.className = 'cart-notification';
            notification.innerHTML = `
        <div class="cart-notification-content">
          <span class="cart-notification-icon">✓</span>
          <span class="cart-notification-text"></span>
        </div>
      `;
            document.body.appendChild(notification);

            // Add styles
            const style = document.createElement('style');
            style.textContent = `
        .cart-notification {
          position: fixed;
          top: 100px;
          right: 20px;
          background: var(--bg-tertiary);
          border: 1px solid var(--success);
          border-radius: var(--radius-lg);
          padding: var(--space-4) var(--space-6);
          box-shadow: var(--shadow-xl);
          z-index: 1000;
          transform: translateX(120%);
          transition: transform 0.3s ease;
        }
        .cart-notification.show {
          transform: translateX(0);
        }
        .cart-notification-content {
          display: flex;
          align-items: center;
          gap: var(--space-3);
        }
        .cart-notification-icon {
          width: 24px;
          height: 24px;
          background: var(--success);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
        }
        .cart-notification-text {
          color: var(--text-primary);
          font-size: var(--text-sm);
        }
      `;
            document.head.appendChild(style);
        }

        // Update and show notification
        notification.querySelector('.cart-notification-text').textContent = message;
        notification.classList.add('show');

        // Hide after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    },

    // Render cart items
    renderCartItems(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const items = this.getItems();

        if (items.length === 0) {
            container.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon">🛒</div>
          <h3 class="cart-empty-title">ตะกร้าของคุณว่างเปล่า</h3>
          <p class="cart-empty-text">เพิ่มสินค้าที่คุณต้องการลงตะกร้าเลย!</p>
          <a href="products.html" class="btn btn-primary">เลือกซื้อสินค้า</a>
        </div>
      `;
            return;
        }

        container.innerHTML = items.map(item => `
      <div class="cart-item" data-id="${item.productId}">
        <div class="cart-item-image">
          <img src="${item.product.image}" alt="${item.product.name}" onerror="this.src='images/placeholder.svg'">
        </div>
        <div class="cart-item-info">
          <h4 class="cart-item-name">${item.product.name}</h4>
          <p class="cart-item-category">${CATEGORIES.find(c => c.id === item.product.category)?.name || ''}</p>
          <p class="cart-item-price">${formatPrice(item.product.price)}</p>
        </div>
        <div class="cart-item-actions">
          <button class="cart-item-remove" onclick="Cart.removeItem(${item.productId}); Cart.renderCartItems('${containerId}'); Cart.renderSummary();">
            ✕
          </button>
          <div class="quantity-selector">
            <button class="quantity-btn" onclick="Cart.decreaseQuantity(${item.productId}); Cart.renderCartItems('${containerId}'); Cart.renderSummary();">−</button>
            <input type="text" class="quantity-value" value="${item.quantity}" readonly>
            <button class="quantity-btn" onclick="Cart.increaseQuantity(${item.productId}); Cart.renderCartItems('${containerId}'); Cart.renderSummary();" ${item.quantity >= item.product.stock ? 'disabled' : ''}>+</button>
          </div>
        </div>
      </div>
    `).join('');
    },

    // Render cart summary
    renderSummary() {
        const subtotal = this.getSubtotal();
        const shipping = this.getShippingFee();
        const total = this.getTotal();

        // Update subtotal
        const subtotalEl = document.getElementById('cart-subtotal');
        if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);

        // Update shipping
        const shippingEl = document.getElementById('cart-shipping');
        if (shippingEl) {
            shippingEl.textContent = shipping === 0 ? 'ฟรี' : formatPrice(shipping);
        }

        // Update total
        const totalEl = document.getElementById('cart-total');
        if (totalEl) totalEl.textContent = formatPrice(total);

        // Update checkout button state
        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.disabled = this.isEmpty();
        }
    }
};

// Export
window.Cart = Cart;

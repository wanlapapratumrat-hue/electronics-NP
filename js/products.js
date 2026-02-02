/**
 * Products Module
 * Handles product display and filtering
 */

const Products = {
    currentCategory: 'all',

    // Initialize products
    init() {
        this.renderCategories();
        this.renderProducts();
        this.bindEvents();
    },

    // Render category filters
    renderCategories(containerId = 'category-filters') {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = CATEGORIES.map(cat => `
      <button class="filter-btn ${cat.id === this.currentCategory ? 'active' : ''}" 
              data-category="${cat.id}">
        <span>${cat.icon}</span> ${cat.name}
      </button>
    `).join('');
    },

    // Render products grid
    renderProducts(containerId = 'products-grid') {
        const container = document.getElementById(containerId);
        if (!container) return;

        const products = getProductsByCategory(this.currentCategory);

        if (products.length === 0) {
            container.innerHTML = `
        <div class="text-center py-8" style="grid-column: 1/-1;">
          <p class="text-muted">ไม่พบสินค้าในหมวดหมู่นี้</p>
        </div>
      `;
            return;
        }

        container.innerHTML = products.map(product => `
      <div class="product-card" data-id="${product.id}">
        <div class="product-image">
          <img src="${product.image}" alt="${product.name}" onerror="this.src='images/placeholder.webp'" loading="lazy">
          ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
          <div class="product-actions">
            <button class="product-action-btn" title="ดูรายละเอียด" onclick="Products.showDetail(${product.id})">
              👁
            </button>
          </div>
        </div>
        <div class="product-info">
          <p class="product-category">${CATEGORIES.find(c => c.id === product.category)?.name || ''}</p>
          <h3 class="product-name">${product.name}</h3>
          <div class="product-price">
            <span class="current">${formatPrice(product.price)}</span>
            ${product.originalPrice > product.price ? `<span class="original">${formatPrice(product.originalPrice)}</span>` : ''}
          </div>
          <button class="product-add-btn" onclick="Cart.addItem(${product.id})">
            🛒 เพิ่มลงตะกร้า
          </button>
        </div>
      </div>
    `).join('');
    },

    // Render featured products (for home page)
    renderFeatured(containerId = 'featured-products', limit = 4) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const products = PRODUCTS.slice(0, limit);

        container.innerHTML = products.map(product => `
      <div class="product-card" data-id="${product.id}">
        <div class="product-image">
          <img src="${product.image}" alt="${product.name}" onerror="this.src='images/placeholder.webp'" loading="lazy">
          ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
        </div>
        <div class="product-info">
          <p class="product-category">${CATEGORIES.find(c => c.id === product.category)?.name || ''}</p>
          <h3 class="product-name">${product.name}</h3>
          <div class="product-price">
            <span class="current">${formatPrice(product.price)}</span>
            ${product.originalPrice > product.price ? `<span class="original">${formatPrice(product.originalPrice)}</span>` : ''}
          </div>
          <button class="product-add-btn" onclick="Cart.addItem(${product.id})">
            🛒 เพิ่มลงตะกร้า
          </button>
        </div>
      </div>
    `).join('');
    },

    // Render categories section (for home page)
    renderCategoriesSection(containerId = 'categories-grid') {
        const container = document.getElementById(containerId);
        if (!container) return;

        // Skip 'all' category
        const categories = CATEGORIES.filter(c => c.id !== 'all');

        container.innerHTML = categories.map(cat => {
            const count = PRODUCTS.filter(p => p.category === cat.id).length;
            return `
        <a href="products.html?category=${cat.id}" class="category-card">
          <div class="category-icon">${cat.icon}</div>
          <h4 class="category-name">${cat.name}</h4>
          <p class="category-count">${count} สินค้า</p>
        </a>
      `;
        }).join('');
    },

    // Filter by category
    filterByCategory(categoryId) {
        this.currentCategory = categoryId;

        // Update active button
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.category === categoryId);
        });

        this.renderProducts();
    },

    // Show product detail modal
    showDetail(productId) {
        const product = getProductById(productId);
        if (!product) return;

        // Create modal if not exists
        let modal = document.getElementById('product-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'product-modal';
            modal.className = 'modal-backdrop';
            modal.innerHTML = `
        <div class="modal">
          <div class="modal-header">
            <h3 class="modal-title">รายละเอียดสินค้า</h3>
            <button class="modal-close" onclick="Products.closeDetail()">✕</button>
          </div>
          <div class="modal-body" id="product-modal-content"></div>
        </div>
      `;
            document.body.appendChild(modal);

            // Close on backdrop click
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeDetail();
                }
            });
        }

        // Update content
        document.getElementById('product-modal-content').innerHTML = `
      <div style="text-align: center; margin-bottom: var(--space-4);">
        <img src="${product.image}" alt="${product.name}" style="max-width: 300px; border-radius: var(--radius-lg);" onerror="this.src='images/placeholder.webp'">
      </div>
      <h4 style="margin-bottom: var(--space-2);">${product.name}</h4>
      <p class="text-muted mb-4">${product.description}</p>
      <div class="product-price mb-4">
        <span class="current">${formatPrice(product.price)}</span>
        ${product.originalPrice > product.price ? `<span class="original">${formatPrice(product.originalPrice)}</span>` : ''}
      </div>
      <p class="text-sm mb-4">
        <span class="text-muted">สต็อก:</span> 
        <span class="${product.stock > 0 ? 'text-accent' : 'text-muted'}">${product.stock > 0 ? `มี ${product.stock} ชิ้น` : 'สินค้าหมด'}</span>
      </p>
      <button class="btn btn-primary btn-block" onclick="Cart.addItem(${product.id}); Products.closeDetail();" ${product.stock === 0 ? 'disabled' : ''}>
        🛒 เพิ่มลงตะกร้า
      </button>
    `;

        // Show modal
        modal.classList.add('show');
        modal.querySelector('.modal').classList.add('show');
    },

    // Close detail modal
    closeDetail() {
        const modal = document.getElementById('product-modal');
        if (modal) {
            modal.classList.remove('show');
            modal.querySelector('.modal').classList.remove('show');
        }
    },

    // Bind events
    bindEvents() {
        // Category filter clicks
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('filter-btn') || e.target.closest('.filter-btn')) {
                const btn = e.target.classList.contains('filter-btn') ? e.target : e.target.closest('.filter-btn');
                this.filterByCategory(btn.dataset.category);
            }
        });

        // Check URL for category parameter
        const urlParams = new URLSearchParams(window.location.search);
        const category = urlParams.get('category');
        if (category && CATEGORIES.some(c => c.id === category)) {
            this.filterByCategory(category);
        }
    }
};

// Export
window.Products = Products;

/**
 * Components Module
 * Loads and manages reusable header/footer components
 */

const Components = {
    async loadComponent(elementId, componentPath) {
        const element = document.getElementById(elementId);
        if (!element) return;
        try {
            const response = await fetch(componentPath);
            if (!response.ok) throw new Error('Component not found');
            element.innerHTML = await response.text();
        } catch (error) {
            console.error(`Error loading ${componentPath}:`, error);
        }
    },

    async init() {
        await Promise.all([
            this.loadComponent('header-container', 'components/header.html'),
            this.loadComponent('footer-container', 'components/footer.html')
        ]);
        Cart.updateCartCount();
        Auth.updateUI();
        this.setupEventListeners();
        this.setActiveNavLink();
    },

    setupEventListeners() {
        const userBtn = document.querySelector('.user-btn');
        const userDropdown = document.querySelector('.user-dropdown');

        if (userBtn && userDropdown) {
            userBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                userDropdown.classList.toggle('show');
            });
            document.addEventListener('click', () => userDropdown.classList.remove('show'));
        }

        const logoutBtn = document.querySelector('.logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                Auth.logout();
            });
        }

        window.addEventListener('scroll', () => {
            const header = document.querySelector('.header');
            if (header) header.classList.toggle('scrolled', window.pageYOffset > 50);
        });
    },

    setActiveNavLink() {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === currentPage);
        });
    }
};

window.Components = Components;

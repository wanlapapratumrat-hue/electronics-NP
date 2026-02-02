/**
 * Main Application
 * Initializes all modules
 */

document.addEventListener('DOMContentLoaded', async () => {
    // Initialize auth first
    Auth.init();

    // Initialize cart
    Cart.init();

    // Load components (header/footer)
    await Components.init();
});

/**
 * Configuration & Constants
 * Global settings for the e-commerce application
 */

const CONFIG = {
    // Store Information
    STORE_NAME: 'ElectroPower',
    STORE_SLOGAN: 'เครื่องใช้ไฟฟ้าคุณภาพ ราคาประหยัด',
    CURRENCY: '฿',

    // Admin Credentials
    ADMIN_USERNAME: 'admin0987',
    ADMIN_PASSWORD: '45678',

    // Google OAuth (Replace with your actual Client ID)
    GOOGLE_CLIENT_ID: 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com',

    // LocalStorage Keys
    STORAGE_KEYS: {
        USER: 'electropower_user',
        CART: 'electropower_cart',
        MEMBERS: 'electropower_members',
        ORDERS: 'electropower_orders'
    },

    // Shipping
    SHIPPING_FEE: 50,
    FREE_SHIPPING_MIN: 1500
};

// Product Categories
const CATEGORIES = [
    { id: 'all', name: 'ทั้งหมด', icon: '📦' },
    { id: 'refrigerator', name: 'ตู้เย็น', icon: '❄️' },
    { id: 'washing', name: 'เครื่องซักผ้า', icon: '🧺' },
    { id: 'ac', name: 'เครื่องปรับอากาศ', icon: '🌡️' },
    { id: 'tv', name: 'โทรทัศน์', icon: '📺' },
    { id: 'kitchen', name: 'เครื่องครัว', icon: '🍳' },
    { id: 'fan', name: 'พัดลม', icon: '🌀' },
    { id: 'other', name: 'อื่นๆ', icon: '⚡' }
];

// Products Data
const PRODUCTS = [
    {
        id: 1,
        name: 'ตู้เย็น 2 ประตู ขนาด 14 คิว',
        category: 'refrigerator',
        price: 12990,
        originalPrice: 15990,
        image: 'images/refrigerator.webp',
        description: 'ตู้เย็น 2 ประตู ระบบ Inverter ประหยัดไฟเบอร์ 5 ความจุ 14 คิว',
        badge: 'ขายดี',
        stock: 15
    },
    {
        id: 2,
        name: 'เครื่องซักผ้าฝาหน้า 10 กก.',
        category: 'washing',
        price: 15990,
        originalPrice: 18990,
        image: 'images/washing-machine.webp',
        description: 'เครื่องซักผ้าฝาหน้า ระบบ Inverter ความจุ 10 กก. พร้อมโปรแกรมซักหลากหลาย',
        badge: 'ใหม่',
        stock: 10
    },
    {
        id: 3,
        name: 'แอร์ติดผนัง 12000 BTU Inverter',
        category: 'ac',
        price: 18990,
        originalPrice: 22990,
        image: 'images/air-conditioner.webp',
        description: 'เครื่องปรับอากาศ Inverter 12000 BTU ประหยัดไฟ เย็นเร็ว ทำงานเงียบ',
        badge: 'ลด 17%',
        stock: 8
    },
    {
        id: 4,
        name: 'ไมโครเวฟ ขนาด 25 ลิตร',
        category: 'kitchen',
        price: 2990,
        originalPrice: 3590,
        image: 'images/microwave.webp',
        description: 'ไมโครเวฟอุ่นอาหาร ความจุ 25 ลิตร พร้อมระบบละลายน้ำแข็งอัตโนมัติ',
        badge: null,
        stock: 20
    },
    {
        id: 5,
        name: 'Smart TV 55 นิ้ว 4K UHD',
        category: 'tv',
        price: 14990,
        originalPrice: 17990,
        image: 'images/television.webp',
        description: 'สมาร์ททีวี 55 นิ้ว ความละเอียด 4K UHD รองรับ Netflix, YouTube และอื่นๆ',
        badge: 'ขายดี',
        stock: 12
    },
    {
        id: 6,
        name: 'หม้อหุงข้าวดิจิตอล 1.8 ลิตร',
        category: 'kitchen',
        price: 1590,
        originalPrice: 1990,
        image: 'images/rice-cooker.webp',
        description: 'หม้อหุงข้าวดิจิตอล ความจุ 1.8 ลิตร พร้อมโปรแกรมหุงข้าว 8 โปรแกรม',
        badge: null,
        stock: 25
    },
    {
        id: 7,
        name: 'พัดลมตั้งพื้น 18 นิ้ว รีโมท',
        category: 'fan',
        price: 1290,
        originalPrice: 1590,
        image: 'images/electric-fan.webp',
        description: 'พัดลมตั้งพื้น 18 นิ้ว ควบคุมด้วยรีโมท 3 ระดับความแรง พร้อมตั้งเวลาปิด',
        badge: null,
        stock: 30
    },
    {
        id: 8,
        name: 'เครื่องปั่นอเนกประสงค์ 1.5 ลิตร',
        category: 'kitchen',
        price: 990,
        originalPrice: 1290,
        image: 'images/blender.webp',
        description: 'เครื่องปั่นอเนกประสงค์ ความจุ 1.5 ลิตร มอเตอร์แรง 600 วัตต์',
        badge: 'ลดพิเศษ',
        stock: 18
    }
];

// Format price with currency
function formatPrice(price) {
    return CONFIG.CURRENCY + price.toLocaleString('th-TH');
}

// Get product by ID
function getProductById(id) {
    return PRODUCTS.find(p => p.id === parseInt(id));
}

// Get products by category
function getProductsByCategory(categoryId) {
    if (categoryId === 'all') return PRODUCTS;
    return PRODUCTS.filter(p => p.category === categoryId);
}

// Export for use in other modules
window.CONFIG = CONFIG;
window.CATEGORIES = CATEGORIES;
window.PRODUCTS = PRODUCTS;
window.formatPrice = formatPrice;
window.getProductById = getProductById;
window.getProductsByCategory = getProductsByCategory;

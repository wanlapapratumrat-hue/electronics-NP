/**
 * Authentication Module
 * Handles user login, registration, and session management
 */

const Auth = {
    // Current user state
    currentUser: null,

    // Initialize auth module
    init() {
        this.loadUser();
        this.initGoogleAuth();
        this.updateUI();
    },

    // Load user from localStorage
    loadUser() {
        const userData = localStorage.getItem(CONFIG.STORAGE_KEYS.USER);
        if (userData) {
            this.currentUser = JSON.parse(userData);
        }
    },

    // Save user to localStorage
    saveUser(user) {
        this.currentUser = user;
        localStorage.setItem(CONFIG.STORAGE_KEYS.USER, JSON.stringify(user));
    },

    // Clear user session
    clearUser() {
        this.currentUser = null;
        localStorage.removeItem(CONFIG.STORAGE_KEYS.USER);
    },

    // Check if user is logged in
    isLoggedIn() {
        return this.currentUser !== null;
    },

    // Check if current user is admin
    isAdmin() {
        return this.currentUser?.isAdmin === true;
    },

    // Initialize Google OAuth
    initGoogleAuth() {
        // Load Google Identity Services
        if (typeof google !== 'undefined' && google.accounts) {
            google.accounts.id.initialize({
                client_id: CONFIG.GOOGLE_CLIENT_ID,
                callback: this.handleGoogleCallback.bind(this)
            });
        }
    },

    // Render Google Sign-In button
    renderGoogleButton(elementId) {
        const element = document.getElementById(elementId);
        if (element && typeof google !== 'undefined' && google.accounts) {
            google.accounts.id.renderButton(element, {
                theme: 'filled_blue',
                size: 'large',
                width: '100%',
                text: 'signin_with'
            });
        }
    },

    // Handle Google OAuth callback
    handleGoogleCallback(response) {
        try {
            // Decode JWT token from Google
            const payload = this.decodeJWT(response.credential);

            const user = {
                id: payload.sub,
                name: payload.name,
                email: payload.email,
                avatar: payload.picture,
                provider: 'google',
                isAdmin: false,
                createdAt: new Date().toISOString()
            };

            // Save member data
            this.addMember(user);

            // Save current user
            this.saveUser(user);

            // Redirect to home
            window.location.href = 'index.html';
        } catch (error) {
            console.error('Google login error:', error);
            this.showError('เกิดข้อผิดพลาดในการเข้าสู่ระบบด้วย Google');
        }
    },

    // Decode JWT token
    decodeJWT(token) {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
    },

    // Login with email/password
    login(email, password) {
        // Check for admin credentials
        if (email === CONFIG.ADMIN_USERNAME && password === CONFIG.ADMIN_PASSWORD) {
            const adminUser = {
                id: 'admin',
                name: 'Administrator',
                email: CONFIG.ADMIN_USERNAME,
                avatar: null,
                provider: 'local',
                isAdmin: true,
                createdAt: new Date().toISOString()
            };
            this.saveUser(adminUser);
            return { success: true, user: adminUser };
        }

        // Check registered members
        const members = this.getMembers();
        const member = members.find(m => m.email === email);

        if (!member) {
            return { success: false, error: 'ไม่พบบัญชีผู้ใช้นี้' };
        }

        if (member.password !== password) {
            return { success: false, error: 'รหัสผ่านไม่ถูกต้อง' };
        }

        const user = {
            id: member.id,
            name: member.name,
            email: member.email,
            phone: member.phone,
            avatar: null,
            provider: 'local',
            isAdmin: false,
            createdAt: member.createdAt
        };

        this.saveUser(user);
        return { success: true, user };
    },

    // Register new user
    register(userData) {
        const members = this.getMembers();

        // Check if email already exists
        if (members.some(m => m.email === userData.email)) {
            return { success: false, error: 'อีเมลนี้ถูกใช้งานแล้ว' };
        }

        const newMember = {
            id: 'member_' + Date.now(),
            name: userData.name,
            email: userData.email,
            phone: userData.phone || '',
            password: userData.password,
            provider: 'local',
            createdAt: new Date().toISOString()
        };

        members.push(newMember);
        this.saveMembers(members);

        // Auto login after registration
        const user = {
            id: newMember.id,
            name: newMember.name,
            email: newMember.email,
            phone: newMember.phone,
            avatar: null,
            provider: 'local',
            isAdmin: false,
            createdAt: newMember.createdAt
        };

        this.saveUser(user);
        return { success: true, user };
    },

    // Add member from OAuth
    addMember(user) {
        const members = this.getMembers();

        // Check if already exists
        const existingIndex = members.findIndex(m => m.email === user.email);
        if (existingIndex >= 0) {
            members[existingIndex] = { ...members[existingIndex], ...user };
        } else {
            members.push(user);
        }

        this.saveMembers(members);
    },

    // Get all members
    getMembers() {
        const data = localStorage.getItem(CONFIG.STORAGE_KEYS.MEMBERS);
        return data ? JSON.parse(data) : [];
    },

    // Save members to localStorage
    saveMembers(members) {
        localStorage.setItem(CONFIG.STORAGE_KEYS.MEMBERS, JSON.stringify(members));
    },

    // Logout
    logout() {
        this.clearUser();
        window.location.href = 'login.html';
    },

    // Update UI based on auth state
    updateUI() {
        const userBtn = document.querySelector('.user-btn');
        const userAvatar = document.querySelector('.user-avatar');
        const userName = document.querySelector('.user-name');
        const userDropdown = document.querySelector('.user-dropdown');

        if (this.isLoggedIn() && userBtn) {
            userBtn.style.display = 'flex';

            if (userAvatar) {
                if (this.currentUser.avatar) {
                    userAvatar.innerHTML = `<img src="${this.currentUser.avatar}" alt="Avatar" style="width:100%;height:100%;border-radius:50%;">`;
                } else {
                    userAvatar.textContent = this.currentUser.name.charAt(0).toUpperCase();
                }
            }

            if (userName) {
                userName.textContent = this.currentUser.name;
            }

            // Show/hide admin link
            const adminLink = document.querySelector('.admin-link');
            if (adminLink) {
                adminLink.style.display = this.isAdmin() ? 'flex' : 'none';
            }
        }
    },

    // Show error message
    showError(message) {
        const errorEl = document.querySelector('.auth-error');
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.style.display = 'block';
        } else {
            alert(message);
        }
    },

    // Require login - redirect if not logged in
    requireLogin() {
        if (!this.isLoggedIn()) {
            window.location.href = 'login.html';
            return false;
        }
        return true;
    },

    // Require admin - redirect if not admin
    requireAdmin() {
        if (!this.isAdmin()) {
            window.location.href = 'login.html?admin=true';
            return false;
        }
        return true;
    }
};

// Export
window.Auth = Auth;

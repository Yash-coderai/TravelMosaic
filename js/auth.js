// auth.js - Simplified Working Version
console.log('✅ auth.js loaded successfully!');

let currentUser = null;

// Initialize everything
function initAuth() {
    console.log('🔄 Initializing auth system...');
    checkExistingAuth();
    setupEventListeners();
}

// Setup all event listeners
function setupEventListeners() {
    // Login button
    document.getElementById('loginBtn')?.addEventListener('click', () => openModal('loginModal'));
    
    // Register button  
    document.getElementById('registerBtn')?.addEventListener('click', () => openModal('registerModal'));

    // Close buttons
    document.querySelectorAll('.auth-close-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.modal').style.display = 'none';
        });
    });

    // Form submissions
    document.getElementById('customerLoginForm')?.addEventListener('submit', handleCustomerLogin);
    document.getElementById('adminLoginForm')?.addEventListener('submit', handleAdminLogin);
    document.getElementById('registerForm')?.addEventListener('submit', handleRegister);

    // Login type buttons
    document.querySelectorAll('.login-type-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.login-type-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            if (this.dataset.type === 'customer') {
                document.getElementById('customerLoginForm').style.display = 'block';
                document.getElementById('adminLoginForm').style.display = 'none';
            } else {
                document.getElementById('customerLoginForm').style.display = 'none';
                document.getElementById('adminLoginForm').style.display = 'block';
            }
        });
    });
}

// Handle Customer Login
async function handleCustomerLogin(e) {
    e.preventDefault();
    console.log('🔐 Customer login...');

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
        const response = await fetch('api/auth.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({action: 'login', email, password})
        });
        
        const result = await response.json();
        console.log('Login result:', result);
        
        if (result.success) {
            const user = {...result.user, isAdmin: false};
            loginUser(user);
            showMessage('Login successful!', 'success');
            closeModal(document.getElementById('loginModal'));
        } else {
            showMessage(result.error, 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showMessage('Login failed', 'error');
    }
}

// Handle Admin Login - Fixed Version
async function handleAdminLogin(e) {
    e.preventDefault();
    console.log('🔐 Admin login...');

    const email = document.getElementById('adminEmail').value;
    const password = document.getElementById('adminPassword').value;

    if (email === 'admin@travelmosaic.com' && password === 'admin123') {
        console.log('✅ Admin credentials correct');
        
        const adminUser = {
            id: 'admin',
            firstName: 'Admin',
            lastName: 'User',
            email: 'admin@travelmosaic.com',
            phone: '',
            address: '',
            isAdmin: true
        };
        
        // Save admin login properly
        localStorage.setItem('travelmosaic_user', JSON.stringify(adminUser));
        localStorage.setItem('travelmosaic_token', 'admin_token');
        localStorage.setItem('travelmosaic_admin', 'true');
        
        console.log('✅ Admin login data saved');
        showMessage('Admin login successful! Redirecting...', 'success');
        
        // Redirect to admin dashboard
        setTimeout(() => {
            window.location.href = 'admin-dashboard.html';
        }, 1000);
        
    } else {
        showMessage('Invalid admin credentials', 'error');
    }
}
// Handle Register
async function handleRegister(e) {
    e.preventDefault();
    console.log('🔐 Registration...');

    const formData = {
        firstName: document.getElementById('registerFirstName').value,
        lastName: document.getElementById('registerLastName').value,
        email: document.getElementById('registerEmail').value,
        phone: document.getElementById('registerPhone').value,
        address: document.getElementById('registerAddress').value,
        password: document.getElementById('registerPassword').value
    };

    try {
        const response = await fetch('api/auth.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({action: 'register', ...formData})
        });
        
        const result = await response.json();
        console.log('Register result:', result);
        
        if (result.success) {
            const user = {...result.user, isAdmin: false};
            loginUser(user);
            showMessage('Registration successful!', 'success');
            closeModal(document.getElementById('registerModal'));
        } else {
            showMessage(result.error, 'error');
        }
    } catch (error) {
        console.error('Register error:', error);
        showMessage('Registration failed', 'error');
    }
}

// Login user
function loginUser(user) {
    console.log('👤 Logging in:', user);
    currentUser = user;
    localStorage.setItem('travelmosaic_user', JSON.stringify(user));
    updateAuthUI();
}

// Logout user
function logoutUser() {
    currentUser = null;
    localStorage.removeItem('travelmosaic_user');
    updateAuthUI();
}

// EMERGENCY FIX - Replace updateAuthUI function in auth.js with this:
function updateAuthUI() {
    const authButtons = document.querySelector('.auth-buttons');
    if (!authButtons) return;

    if (currentUser) {
        // Use direct HTML link without JavaScript
        authButtons.innerHTML = `
            <div class="user-menu">
                <span class="user-greeting">Hello, ${currentUser.firstName}</span>
                <div class="user-dropdown">
                    <a href="profile.html" class="dropdown-item" onclick="console.log('Direct link clicked')">My Profile</a>
                    <a href="index.html" class="dropdown-item" onclick="localStorage.removeItem('travelmosaic_user'); localStorage.removeItem('travelmosaic_token');">Logout</a>
                </div>
            </div>
        `;
    } else {
        authButtons.innerHTML = `
            <button class="btn-login" id="loginBtn">Login</button>
            <button class="btn-register" id="registerBtn">Register</button>
        `;
        
        setTimeout(() => {
            document.getElementById('loginBtn')?.addEventListener('click', () => openModal('loginModal'));
            document.getElementById('registerBtn')?.addEventListener('click', () => openModal('registerModal'));
        }, 100);
    }
}
// Add this function to auth.js
function navigateToProfile() {
    console.log('Navigating to profile...');
    window.location.href = 'profile.html';
}


// Check existing auth
function checkExistingAuth() {
    const userData = localStorage.getItem('travelmosaic_user');
    if (userData) {
        try {
            currentUser = JSON.parse(userData);
            updateAuthUI();
            
            // Redirect admin to dashboard
            if (currentUser.isAdmin && !window.location.href.includes('admin-dashboard.html')) {
                window.location.href = 'admin-dashboard.html';
            }
        } catch (error) {
            console.error('Error parsing user data:', error);
            logoutUser();
        }
    }
}

// Show message
function showMessage(message, type) {
    const messageDiv = document.createElement('div');
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        color: white;
        background: ${type === 'success' ? '#28a745' : '#dc3545'};
        z-index: 10000;
        border-radius: 4px;
    `;
    messageDiv.textContent = message;
    document.body.appendChild(messageDiv);
    
    setTimeout(() => messageDiv.remove(), 3000);
}

// Modal functions
function openModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
}

function closeModal(modal) {
    modal.style.display = 'none';
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', initAuth);
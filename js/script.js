// script.js - Main application logic for TravelMosaic
// Add this to verify scripts are loading

// Mock data for packages
const packages = [
    {
        id: 'P101',
        name: 'Manali Adventure Package',
        destination: 'Manali, Himachal Pradesh',
        price: 25000,
        image: 'https://images.unsplash.com/photo-1580136579312-94651dfd596d?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        features: ['Trekking', 'River Rafting', 'Camping', 'Local Sightseeing']
    },
    {
        id: 'P102',
        name: 'Goa Beach Retreat',
        destination: 'North Goa, Goa',
        price: 18000,
        image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        features: ['Beach Activities', 'Water Sports', 'Nightlife', 'Local Cuisine']
    },
    {
        id: 'P103',
        name: 'Rajasthan Cultural Tour',
        destination: 'Jaipur, Udaipur, Jodhpur',
        price: 35000,
        image: 'https://images.unsplash.com/photo-1534751516642-a1af1ef26a56?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        features: ['Palace Tours', 'Cultural Shows', 'Desert Safari', 'Local Markets']
    }
];

// Initialize when page loads
// In script.js - add to the DOMContentLoaded function
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎯 Initializing TravelMosaic...');
    
    loadPackages();
    setupNonAuthEventListeners();
    setupHeaderAnimations();
    setupSmoothScroll();
    setupSlider();
    setupWhySection();
    setupMobileMenu();
    
    // Initialize auth system
    if (typeof Auth !== 'undefined') {
        Auth.initAuth();
    }
    
    // Initialize destinations system
    if (typeof Destinations !== 'undefined') {
        Destinations.initDestinations();
    } else {
        console.error('❌ Destinations system not loaded');
    }
});

// Load and display packages
function loadPackages() {
    const packageGrid = document.getElementById('packageGrid');
    
    if (!packageGrid) return;
    
    packageGrid.innerHTML = '';
    
    packages.forEach(pkg => {
        const packageCard = createPackageCard(pkg);
        packageGrid.appendChild(packageCard);
    });
}

function createPackageCard(package) {
    const card = document.createElement('div');
    card.className = 'package-card';
    
    card.innerHTML = `
        <div class="package-image" style="background-image: url('${package.image}')"></div>
        <div class="package-content">
            <h3 class="package-title">${package.name}</h3>
            <p class="package-destination">📍 ${package.destination}</p>
            <div class="package-features">
                ${package.features.map(feature => `<div class="package-feature">✓ ${feature}</div>`).join('')}
            </div>
            <div class="package-price">₹${package.price.toLocaleString()}</div>
            <button class="btn book-btn" onclick="bookPackage('${package.id}')">Book Now</button>
        </div>
    `;
    
    return card;
}

// Setup only NON-AUTH event listeners
function setupNonAuthEventListeners() {
    // Explore packages button
    const exploreBtn = document.getElementById('explorePackages');
    if (exploreBtn) {
        exploreBtn.addEventListener('click', function() {
            document.getElementById('destinations').scrollIntoView({ behavior: 'smooth' });
        });
    }

    // Create custom trip button
    const customTripBtn = document.getElementById('createCustomTrip');
    if (customTripBtn) {
        customTripBtn.addEventListener('click', function() {
            document.getElementById('custom-trip').scrollIntoView({ behavior: 'smooth' });
        });
    }

    // Contact links
    const contactLinks = document.querySelectorAll('a[href="#contact"]');
    contactLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            alert('Contact functionality - This is a demo! You can reach us at contact@travelmosaic.com');
        });
    });

    // Footer newsletter form
    const newsletterForm = document.querySelector('.footer-newsletter .newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = this.querySelector('input[type="email"]').value;
            alert(`Thank you for subscribing with ${email}! You'll receive our travel insights soon.`);
            this.reset();
        });
    }
}

// Header animations
function setupHeaderAnimations() {
    const header = document.getElementById('header');
    
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

// Smooth scrolling
function setupSmoothScroll() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerHeight = document.getElementById('header').offsetHeight;
                const targetPosition = targetElement.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Slider functionality
function setupSlider() {
    const slides = document.querySelectorAll('.reason-slide');
    const dots = document.querySelectorAll('.dot');
    const prevBtn = document.querySelector('.slider-prev');
    const nextBtn = document.querySelector('.slider-next');
    let currentSlide = 0;

    function showSlide(n) {
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));
        
        currentSlide = (n + slides.length) % slides.length;
        
        slides[currentSlide].classList.add('active');
        dots[currentSlide].classList.add('active');
    }

    if (prevBtn && nextBtn) {
        prevBtn.addEventListener('click', () => showSlide(currentSlide - 1));
        nextBtn.addEventListener('click', () => showSlide(currentSlide + 1));
    }

    if (dots.length > 0) {
        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => showSlide(index));
        });
    }

    // Auto-advance slides every 5 seconds if slides exist
    if (slides.length > 0) {
        setInterval(() => showSlide(currentSlide + 1), 5000);
    }
}

// Why Section overlay
function setupWhySection() {
    const whyOverlay = document.getElementById('why-details');
    const viewAllBtn = document.querySelector('.why-view-all .btn-outline');
    const closeBtn = document.querySelector('.why-close-btn');
    const whyCards = document.querySelectorAll('.why-card');
    const detailItems = document.querySelectorAll('.why-detail-item');

    // Open overlay
    if (viewAllBtn) {
        viewAllBtn.addEventListener('click', function(e) {
            e.preventDefault();
            openWhyOverlay();
        });
    }

    // Open overlay when clicking on individual cards
    if (whyCards.length > 0) {
        whyCards.forEach(card => {
            card.addEventListener('click', function() {
                openWhyOverlay();
            });
        });
    }

    // Close overlay
    if (closeBtn) {
        closeBtn.addEventListener('click', closeWhyOverlay);
    }

    // Close overlay when clicking outside content
    if (whyOverlay) {
        whyOverlay.addEventListener('click', function(e) {
            if (e.target === whyOverlay) {
                closeWhyOverlay();
            }
        });
    }

    // Close with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && whyOverlay && whyOverlay.classList.contains('active')) {
            closeWhyOverlay();
        }
    });

    function openWhyOverlay() {
        document.body.style.overflow = 'hidden';
        whyOverlay.classList.add('active');
        
        // Animate detail items with staggered delay
        if (detailItems.length > 0) {
            detailItems.forEach((item, index) => {
                setTimeout(() => {
                    item.classList.add('visible');
                }, index * 200);
            });
        }
    }

    function closeWhyOverlay() {
        document.body.style.overflow = 'auto';
        whyOverlay.classList.remove('active');
        
        // Reset animations
        if (detailItems.length > 0) {
            detailItems.forEach(item => {
                item.classList.remove('visible');
            });
        }
    }
}

// Mobile menu functionality
function setupMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navMenu = document.querySelector('.nav-menu');
    
    if (mobileMenuBtn && navMenu) {
        mobileMenuBtn.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            this.classList.toggle('active');
        });
    }
}

// Package booking function
function bookPackage(packageId) {
    if (Auth.isAuthenticated()) {
        alert(`Booking package ${packageId} - You are logged in as ${Auth.getCurrentUser().firstName}`);
    } else {
        alert('Please login to book packages!');
        openModal('loginModal');
    }
}

// Modal utility functions (used by both script.js and auth.js)
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modal) {
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}
function updateUserMenu() {
    const userToken = localStorage.getItem('userToken');
    const isAdmin = localStorage.getItem('adminLoggedIn');
    const userMenu = document.getElementById('userMenu');
    const authButtons = document.querySelector('.auth-buttons');
    
    if (userToken) {
        if (isAdmin === 'true') {
            // Show admin user menu
            userMenu.innerHTML = `
                <div class="user-menu">
                    <span class="user-greeting">Admin Panel</span>
                    <div class="user-dropdown">
                        <a href="admin-dashboard.html" class="dropdown-item">Admin Dashboard</a>
                        <a href="#" class="dropdown-item" onclick="logout()">Logout</a>
                    </div>
                </div>
            `;
        } else {
            // Show regular user menu (your existing code)
            const userData = JSON.parse(localStorage.getItem('userData') || '{}');
            userMenu.innerHTML = `
                <div class="user-menu">
                    <span class="user-greeting">Hi, ${userData.name}</span>
                    <div class="user-dropdown">
                        <a href="#" class="dropdown-item">My Profile</a>
                        <a href="#" class="dropdown-item">My Bookings</a>
                        <a href="#" class="dropdown-item" onclick="logout()">Logout</a>
                    </div>
                </div>
            `;
        }
        authButtons.style.display = 'none';
    } else {
        userMenu.innerHTML = '';
        authButtons.style.display = 'flex';
    }
}
// Parallax effect for hero background
window.addEventListener('scroll', function() {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero-background');
    if (hero) {
        hero.style.transform = `translateY(${scrolled * 0.5}px)`;
    }
});
// Update the login button click handler
document.getElementById('loginBtn').addEventListener('click', function() {
    // Reset forms when opening login modal
    const customerForm = document.getElementById('customerLoginForm');
    const adminForm = document.getElementById('adminLoginForm');
    const typeButtons = document.querySelectorAll('.login-type-btn');
    
    // Show customer form by default
    customerForm.style.display = 'block';
    adminForm.style.display = 'none';
    
    // Set customer button as active
    typeButtons.forEach(btn => {
        if (btn.getAttribute('data-type') === 'customer') {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    // Clear any previous messages
    const existingMessages = document.querySelectorAll('.auth-success, .auth-error');
    existingMessages.forEach(msg => msg.remove());
    
    // Show the modal
    document.getElementById('loginModal').style.display = 'block';
});
// Keep only this one at the bottom:
document.addEventListener('DOMContentLoaded', function() {
    loadPackages();
    setupNonAuthEventListeners();
    setupHeaderAnimations();
    setupSmoothScroll();
    setupSlider();
    setupWhySection();
    setupMobileMenu();
    
    // Check if Auth is available
    if (typeof Auth !== 'undefined') {
        Auth.initAuth();
        console.log('✅ Auth system initialized');
    } else {
        console.error('❌ Auth system not found - check auth.js loading');
    }
}
);
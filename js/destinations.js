// destinations.js - SINGLE VERSION (NO DUPLICATES)
console.log('🎯 destinations.js loaded successfully!');

let allPackages = [];

// ========== SINGLE GLOBAL BOOKING FUNCTION ==========

// DATABASE VERSION: Handle Book Now with MySQL authentication
window.handleBookNow = async function (packageId, packageName) {
    console.log('📖 Book Now clicked:', packageId, packageName);

    try {
        // Get user data from localStorage
        const userData = localStorage.getItem('travelmosaic_user');

        if (!userData) {
            alert('Please login to book packages');
            return;
        }

        const user = JSON.parse(userData);
        console.log('🔐 Checking user in database:', user.id);

        // Verify user exists in database
        const authResponse = await fetch('api/check-user-auth.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                userId: user.id
            })
        });

        const authResult = await authResponse.json();
        console.log('🔐 Database auth result:', authResult);

        if (authResult.success) {
            console.log('✅ User authenticated in database:', authResult.user.Name);
            showBookingModal(packageId, packageName, user.id);
        } else {
            console.error('❌ Database authentication failed:', authResult.error);
            alert('Authentication failed. Please login again.');
            // Clear invalid user data
            localStorage.removeItem('travelmosaic_user');
        }

    } catch (error) {
        console.error('❌ Authentication error:', error);
        alert('Authentication error. Please try again.');
    }
};

// Updated booking modal with database saving
function showBookingModal(packageId, packageName, userId) {
    console.log('🔄 Creating booking modal for user:', userId);

    // Remove any existing modals first
    document.querySelectorAll('.booking-modal').forEach(modal => modal.remove());

    const modal = document.createElement('div');
    modal.className = 'booking-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
    `;

    modal.innerHTML = `
        <div style="background: white; padding: 40px; border-radius: 8px; max-width: 500px; width: 90%; text-align: center;">
            <h3 style="color: #000; margin-bottom: 20px;">Book ${packageName}</h3>
            <p style="color: #666; margin-bottom: 30px;">Package ID: ${packageId}</p>
            
            <div style="display: flex; gap: 15px; margin-bottom: 30px; justify-content: center;">
                <button id="directBookBtn" 
                        style="padding: 15px 25px; background: #000; color: white; border: none; cursor: pointer;">
                    Book Directly
                </button>
                
                <button id="customizeBookBtn"
                        style="padding: 15px 25px; border: 2px solid #c8a951; color: #c8a951; background: transparent; cursor: pointer;">
                    Customize & Book
                </button>
            </div>
            
            <button id="closeModalBtn"
                    style="background: none; border: none; color: #666; cursor: pointer;">
                Cancel
            </button>
        </div>
    `;

    document.body.appendChild(modal);

    // Add event listeners
    document.getElementById('directBookBtn').onclick = function () {
        modal.remove();
        bookDirectly(packageId, packageName, userId);
    };

    document.getElementById('customizeBookBtn').onclick = function () {
        modal.remove();
        customizePackage(packageId, packageName, userId);
    };

    document.getElementById('closeModalBtn').onclick = function () {
        modal.remove();
    };

    console.log('✅ Booking modal created successfully!');
}

// ========== DESTINATIONS LOGIC ==========

// Initialize destinations
async function initDestinations() {
    console.log('🚀 Initializing destinations...');
    await loadAllPackages();

    if (document.getElementById('featuredDestinations')) {
        console.log('🏠 Homepage detected - displaying featured destinations');
        displayFeaturedDestinations();
    }

    if (document.getElementById('allDestinationsGrid')) {
        console.log('📄 All destinations page detected');
        displayAllDestinations();
        setupSearchAndFilters();
        updateResultsCount();
    }
}

// Create package card
function createPackageCard(package) {
    const discountedPrice = package.discount > 0
        ? package.price * (1 - package.discount / 100)
        : package.price;

    const imageUrl = package.image || getDefaultImage(package.destination);

    return `
        <div class="destination-card">
            <div class="destination-image">
                <img src="${imageUrl}" alt="${package.name}" loading="lazy">
                ${package.discount > 0 ? `<div class="discount-badge">-${package.discount}%</div>` : ''}
            </div>
            <div class="destination-content">
                <h3>${package.name}</h3>
                <p class="destination-location">📍 ${package.destination}</p>
                <div class="package-info">
                    <span class="duration">${package.duration} days</span>
                    <div class="price-container">
                        ${package.discount > 0 ? `
                            <span class="original-price">₹${package.price.toLocaleString()}</span>
                        ` : ''}
                        <span class="price">₹${Math.round(discountedPrice).toLocaleString()}</span>
                    </div>
                </div>
                <div class="package-features">
                    ${package.features && package.features.length > 0 ?
            package.features.slice(0, 2).map(feature =>
                `<span class="feature-tag">${feature}</span>`
            ).join('') :
            '<span class="feature-tag">Adventure</span><span class="feature-tag">Luxury</span>'
        }
                </div>
                <button class="btn-secondary" onclick="handleBookNow(${package.id}, '${package.name.replace(/'/g, "\\'")}')">
                    Book Now
                </button>
            </div>
        </div>
    `;
}

// Load all packages from API
async function loadAllPackages() {
    try {
        const response = await fetch('api/packages.php');
        const result = await response.json();

        if (result.success) {
            allPackages = result.packages;
            console.log(`✅ Loaded ${allPackages.length} packages`);
        } else {
            allPackages = getMockPackages();
        }
    } catch (error) {
        console.error('Error loading packages:', error);
        allPackages = getMockPackages();
    }
}

// Display 8 featured packages on homepage
function displayFeaturedDestinations() {
    const grid = document.getElementById('featuredDestinations');
    if (!grid) return;

    const featuredPackages = allPackages.slice(0, 8);
    grid.innerHTML = featuredPackages.map(pkg => createPackageCard(pkg)).join('');
    console.log('✅ Featured destinations displayed');
}

// Display all packages on destinations page
function displayAllDestinations() {
    const grid = document.getElementById('allDestinationsGrid');
    if (!grid) return;

    grid.innerHTML = allPackages.map(pkg => createPackageCard(pkg)).join('');
    console.log('✅ All destinations displayed');
}

// Get default image
function getDefaultImage() {
    return 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80';
}

// Mock data fallback
function getMockPackages() {
    return [
        {
            id: 1,
            name: 'Test Package',
            destination: 'Test Destination',
            price: 10000,
            duration: 3,
            discount: 0,
            features: ['Test Feature']
        }
    ];
}

// Setup search and filter functionality
function setupSearchAndFilters() {
    const searchInput = document.getElementById('destinationSearch');
    const priceFilter = document.getElementById('priceFilter');
    const durationFilter = document.getElementById('durationFilter');

    if (searchInput) searchInput.addEventListener('input', filterDestinations);
    if (priceFilter) priceFilter.addEventListener('change', filterDestinations);
    if (durationFilter) durationFilter.addEventListener('change', filterDestinations);
}

// Filter destinations
function filterDestinations() {
    const searchTerm = document.getElementById('destinationSearch')?.value.toLowerCase() || '';
    const priceRange = document.getElementById('priceFilter')?.value || '';
    const durationRange = document.getElementById('durationFilter')?.value || '';

    const filteredPackages = allPackages.filter(pkg => {
        const matchesSearch = pkg.name.toLowerCase().includes(searchTerm) ||
            pkg.destination.toLowerCase().includes(searchTerm);

        let matchesPrice = true;
        if (priceRange) {
            if (priceRange === '0-10000') matchesPrice = pkg.price <= 10000;
            else if (priceRange === '10000-25000') matchesPrice = pkg.price >= 10000 && pkg.price <= 25000;
            else if (priceRange === '25000-50000') matchesPrice = pkg.price >= 25000 && pkg.price <= 50000;
            else if (priceRange === '50000+') matchesPrice = pkg.price > 50000;
        }

        let matchesDuration = true;
        if (durationRange) {
            if (durationRange === '1-3') matchesDuration = pkg.duration >= 1 && pkg.duration <= 3;
            else if (durationRange === '4-7') matchesDuration = pkg.duration >= 4 && pkg.duration <= 7;
            else if (durationRange === '8+') matchesDuration = pkg.duration >= 8;
        }

        return matchesSearch && matchesPrice && matchesDuration;
    });

    displayFilteredDestinations(filteredPackages);
}

// Display filtered destinations
function displayFilteredDestinations(packages) {
    const grid = document.getElementById('allDestinationsGrid');
    if (!grid) return;

    if (packages.length === 0) {
        grid.innerHTML = '<div class="no-results">No destinations match your filters</div>';
    } else {
        grid.innerHTML = packages.map(pkg => createPackageCard(pkg)).join('');
    }
    updateResultsCount(packages.length);
}
async function bookDirectly(packageId, packageName, userId) {
    console.log('📘 Direct booking:', packageId, packageName, 'User:', userId);

    try {
        // Get package price from database
        const packageResponse = await fetch(`api/get-package.php?packageId=${packageId}`);
        const packageResult = await packageResponse.json();

        console.log('📦 Package API response:', packageResult);

        if (!packageResult.success) {
            throw new Error('Failed to get package details: ' + (packageResult.error || 'Unknown error'));
        }

        if (!packageResult.packages || packageResult.packages.length === 0) {
            throw new Error('No package found with ID: ' + packageId);
        }

        const package = packageResult.packages[0];
        console.log('📦 Package details:', package);

        // Check if package has Price property
        if (typeof package.Price === 'undefined') {
            console.error('❌ Package Price is undefined:', package);
            throw new Error('Package price information is missing');
        }

        const basePrice = parseFloat(package.Price);

        if (isNaN(basePrice)) {
            console.error('❌ Invalid package price:', package.Price);
            throw new Error('Invalid package price format');
        }

        console.log('💰 Base price:', basePrice);

        // Show booking form modal
        showDirectBookingForm(packageId, packageName, userId, package, basePrice);

    } catch (error) {
        console.error('❌ Booking error:', error);
        alert('Booking failed: ' + error.message);
    }
}

function showDirectBookingForm(packageId, packageName, userId, package, basePrice) {
    const modal = document.createElement('div');
    modal.className = 'booking-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: Arial, sans-serif;
    `;

    // Safely format the price
    const formattedBasePrice = typeof basePrice === 'number' ? basePrice.toLocaleString() : '0';
    const initialTotal = typeof basePrice === 'number' ? (basePrice * 2) : 0;
    const formattedInitialTotal = initialTotal.toLocaleString();

    modal.innerHTML = `
        <div style="background: white; padding: 30px; border-radius: 12px; max-width: 500px; width: 90%; max-height: 90vh; overflow-y: auto;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h3 style="color: #000; margin: 0;">Book ${packageName}</h3>
                <button id="closeDirectForm" style="background: none; border: none; font-size: 20px; cursor: pointer; color: #666;">×</button>
            </div>
            
            <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                <p style="margin: 5px 0; color: #666;"><strong>Package Details:</strong></p>
                <p style="margin: 5px 0; color: #666;">Destination: ${package.Destination || 'Not specified'}</p>
                <p style="margin: 5px 0; color: #666;">Duration: ${package.Duration || 'Not specified'} days</p>
                <p style="margin: 5px 0; color: #666;">Base Price: ₹${formattedBasePrice}</p>
            </div>
            
            <form id="directBookingForm">
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 8px; color: #333; font-weight: bold;">Number of Persons *</label>
                    <input type="number" id="persons" name="persons" min="1" max="10" value="2" 
                           style="width: 100%; padding: 12px; border: 2px solid #ddd; border-radius: 6px; font-size: 16px;"
                           required>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 8px; color: #333; font-weight: bold;">Contact Email *</label>
                    <input type="email" id="email" name="email" 
                           style="width: 100%; padding: 12px; border: 2px solid #ddd; border-radius: 6px; font-size: 16px;"
                           placeholder="your@email.com" required>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 8px; color: #333; font-weight: bold;">Phone Number *</label>
                    <input type="tel" id="phone" name="phone" 
                           style="width: 100%; padding: 12px; border: 2px solid #ddd; border-radius: 6px; font-size: 16px;"
                           placeholder="+91 1234567890" required>
                </div>
                
                <div style="background: #e8f5e8; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                    <p style="margin: 0; color: #2d5016; font-weight: bold;">
                        Estimated Total: <span id="totalAmount">₹${formattedInitialTotal}</span>
                    </p>
                </div>
                
                <div style="display: flex; gap: 10px;">
                    <button type="submit" 
                            style="flex: 1; padding: 15px; background: #000; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 16px; font-weight: bold;">
                        Confirm Booking
                    </button>
                    <button type="button" id="cancelDirectBooking"
                            style="flex: 1; padding: 15px; background: #6c757d; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 16px;">
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    `;

    document.body.appendChild(modal);

    // Calculate total amount when persons change
    const personsInput = document.getElementById('persons');
    const totalAmountSpan = document.getElementById('totalAmount');

    personsInput.addEventListener('input', function () {
        const persons = parseInt(this.value) || 1;
        const total = basePrice * persons;
        totalAmountSpan.textContent = `₹${total.toLocaleString()}`;
    });

    // Form submission
    document.getElementById('directBookingForm').onsubmit = async function (e) {
        e.preventDefault();

        const persons = parseInt(personsInput.value);
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;

        if (!email || !phone) {
            alert('Please fill in all required fields');
            return;
        }

        try {
            // Save to database
            const bookingResponse = await fetch('api/save-booking.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'direct_booking',
                    userId: userId,
                    packageId: packageId,
                    persons: persons,
                    basePrice: basePrice,
                    email: email,
                    phone: phone
                })
            });

            const bookingResult = await bookingResponse.json();
            console.log('📊 Booking API response:', bookingResult);

            if (bookingResult.success) {
                modal.remove();
                showSuccessModal(`
                    ✅ Booking Confirmed!
                    
                    Booking ID: ${bookingResult.bookingId}
                    Package: ${packageName}
                    Persons: ${persons}
                    Total Amount: ₹${bookingResult.totalAmount ? bookingResult.totalAmount.toLocaleString() : 'N/A'}
                    
                    Thank you for your booking!
                `);
                console.log('📊 Booking saved to database:', bookingResult);
            } else {
                throw new Error(bookingResult.error || 'Unknown booking error');
            }
        } catch (error) {
            console.error('❌ Booking error:', error);
            alert('Booking failed: ' + error.message);
        }
    };

    // Close modal events
    document.getElementById('closeDirectForm').onclick = function () {
        modal.remove();
    };

    document.getElementById('cancelDirectBooking').onclick = function () {
        modal.remove();
    };

    modal.onclick = function (e) {
        if (e.target === modal) {
            modal.remove();
        }
    };
}

// Custom Booking Form Modal
function customizePackage(packageId, packageName, userId) {
    console.log('🎨 Customize booking:', packageId, packageName, 'User:', userId);

    // Show custom booking form modal
    showCustomBookingForm(packageId, packageName, userId);
}

function showCustomBookingForm(packageId, packageName, userId) {
    const modal = document.createElement('div');
    modal.className = 'booking-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: Arial, sans-serif;
    `;

    modal.innerHTML = `
        <div style="background: white; padding: 30px; border-radius: 12px; max-width: 600px; width: 90%; max-height: 90vh; overflow-y: auto;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h3 style="color: #000; margin: 0;">Customize ${packageName}</h3>
                <button id="closeCustomForm" style="background: none; border: none; font-size: 20px; cursor: pointer; color: #666;">×</button>
            </div>
            
            <form id="customBookingForm">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;">
                    <div>
                        <label style="display: block; margin-bottom: 8px; color: #333; font-weight: bold;">Start Date *</label>
                        <input type="date" id="startDate" name="startDate" 
                               style="width: 100%; padding: 12px; border: 2px solid #ddd; border-radius: 6px; font-size: 16px;"
                               min="${new Date().toISOString().split('T')[0]}" required>
                    </div>
                    
                    <div>
                        <label style="display: block; margin-bottom: 8px; color: #333; font-weight: bold;">Trip Duration (days) *</label>
                        <input type="number" id="duration" name="duration" min="1" max="30" value="5"
                               style="width: 100%; padding: 12px; border: 2px solid #ddd; border-radius: 6px; font-size: 16px;"
                               required>
                    </div>
                </div>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;">
                    <div>
                        <label style="display: block; margin-bottom: 8px; color: #333; font-weight: bold;">Number of Persons *</label>
                        <input type="number" id="customPersons" name="persons" min="1" max="10" value="2"
                               style="width: 100%; padding: 12px; border: 2px solid #ddd; border-radius: 6px; font-size: 16px;"
                               required>
                    </div>
                    
                    <div>
                        <label style="display: block; margin-bottom: 8px; color: #333; font-weight: bold;">Budget (₹) *</label>
                        <input type="number" id="budget" name="budget" min="1000" step="500"
                               style="width: 100%; padding: 12px; border: 2px solid #ddd; border-radius: 6px; font-size: 16px;"
                               placeholder="Enter your budget" required>
                    </div>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 8px; color: #333; font-weight: bold;">Contact Email *</label>
                    <input type="email" id="customEmail" name="email" 
                           style="width: 100%; padding: 12px; border: 2px solid #ddd; border-radius: 6px; font-size: 16px;"
                           placeholder="your@email.com" required>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 8px; color: #333; font-weight: bold;">Phone Number *</label>
                    <input type="tel" id="customPhone" name="phone" 
                           style="width: 100%; padding: 12px; border: 2px solid #ddd; border-radius: 6px; font-size: 16px;"
                           placeholder="+91 1234567890" required>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 8px; color: #333; font-weight: bold;">Special Requirements</label>
                    <textarea id="requirements" name="requirements" 
                              style="width: 100%; padding: 12px; border: 2px solid #ddd; border-radius: 6px; font-size: 16px; height: 80px;"
                              placeholder="Any special requirements or preferences..."></textarea>
                </div>
                
                <div style="display: flex; gap: 10px;">
                    <button type="submit" 
                            style="flex: 1; padding: 15px; background: #c8a951; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 16px; font-weight: bold;">
                        Create Custom Trip
                    </button>
                    <button type="button" id="cancelCustomBooking"
                            style="flex: 1; padding: 15px; background: #6c757d; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 16px;">
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    `;

    document.body.appendChild(modal);

    // Set default start date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    document.getElementById('startDate').value = tomorrow.toISOString().split('T')[0];

    // Form submission with better validation
    document.getElementById('customBookingForm').onsubmit = async function (e) {
        e.preventDefault();

        // Get all form values
        const startDate = document.getElementById('startDate').value;
        const duration = parseInt(document.getElementById('duration').value);
        const persons = parseInt(document.getElementById('customPersons').value);
        const budget = parseFloat(document.getElementById('budget').value);
        const email = document.getElementById('customEmail').value;
        const phone = document.getElementById('customPhone').value;
        const requirements = document.getElementById('requirements').value;

        console.log('📋 Custom Booking Form Data:', {
            startDate, duration, persons, budget, email, phone, requirements
        });

        // Enhanced validation
        const errors = [];

        if (!startDate) errors.push('Start date is required');
        if (!duration || duration < 1 || duration > 30) errors.push('Duration must be between 1-30 days');
        if (!persons || persons < 1 || persons > 10) errors.push('Persons must be between 1-10');
        if (!budget || budget < 1000) errors.push('Budget must be at least ₹1000');
        if (!email || !isValidEmail(email)) errors.push('Valid email is required');
        if (!phone || !isValidPhone(phone)) errors.push('Valid phone number is required');

        if (errors.length > 0) {
            alert('❌ Please fix the following errors:\n• ' + errors.join('\n• '));
            return;
        }

        // Calculate end date
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + duration);

        try {
            // Save custom trip to database
            const bookingResponse = await fetch('api/save-booking.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'save_custom_trip',
                    userId: userId,
                    startDate: startDate,
                    duration: duration,
                    persons: persons,
                    budget: budget,
                    requirements: requirements
                })


            });

            const bookingResult = await bookingResponse.json();
            console.log('📊 Custom Booking API response:', bookingResult);

            if (bookingResult.success) {
                modal.remove();
                showSuccessModal(`
                    ✅ Custom Trip Created!
                    
                    Trip ID: ${bookingResult.tripId}
                    Booking ID: ${bookingResult.bookingId}
                    Budget: ₹${budget.toLocaleString()}
                    Duration: ${duration} days
                    Persons: ${persons}
                    
                    Our team will contact you at ${email} to finalize your custom itinerary!
                `);
            } else {
                throw new Error(bookingResult.error || 'Unknown booking error');
            }
        } catch (error) {
            console.error('❌ Custom booking error:', error);
            alert('Custom booking failed: ' + error.message);
        }
    };

    // Close modal events
    document.getElementById('closeCustomForm').onclick = function () {
        modal.remove();
    };

    document.getElementById('cancelCustomBooking').onclick = function () {
        modal.remove();
    };

    modal.onclick = function (e) {
        if (e.target === modal) {
            modal.remove();
        }
    };
}

// Add validation helper functions
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidPhone(phone) {
    // Allow various phone formats: +91 1234567890, 1234567890, 01234567890, etc.
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    const cleanPhone = phone.replace(/\D/g, ''); // Remove non-digit characters
    return cleanPhone.length >= 10;
}
// Success Modal
function showSuccessModal(message) {
    const modal = document.createElement('div');
    modal.className = 'booking-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: Arial, sans-serif;
    `;

    modal.innerHTML = `
        <div style="background: white; padding: 40px; border-radius: 12px; max-width: 500px; width: 90%; text-align: center;">
            <div style="font-size: 48px; margin-bottom: 20px;">🎉</div>
            <h3 style="color: #000; margin-bottom: 20px;">Booking Successful!</h3>
            <div style="color: #666; margin-bottom: 30px; white-space: pre-line; text-align: left; background: #f8f9fa; padding: 20px; border-radius: 8px;">
                ${message}
            </div>
            <button onclick="this.closest('.booking-modal').remove()" 
                    style="padding: 12px 30px; background: #000; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 16px;">
                Close
            </button>
        </div>
    `;

    document.body.appendChild(modal);
}

// Update results count
function updateResultsCount(displayedCount = null) {
    const resultsCount = document.getElementById('resultsCount');
    const showingCount = document.getElementById('showingCount');
    const totalCount = document.getElementById('totalCount');

    if (resultsCount && showingCount && totalCount) {
        const count = displayedCount !== null ? displayedCount : allPackages.length;
        showingCount.textContent = count;
        totalCount.textContent = allPackages.length;

        if (count === allPackages.length) {
            resultsCount.style.display = 'none';
        } else {
            resultsCount.style.display = 'block';
        }
    }
}

// Make only necessary functions global
window.Destinations = { initDestinations };

// Auto-initialize
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDestinations);
} else {
    setTimeout(initDestinations, 100);
}
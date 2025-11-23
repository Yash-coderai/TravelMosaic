// profile.js - User profile management with real data
class ProfileManager {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        this.checkAuth();
        this.setupEventListeners();
        this.setupFeedbackEvents(); // Add this line
        this.loadUserData();
        this.loadBookings();
        this.loadCustomTrips();
    }

    checkAuth() {
        const userData = localStorage.getItem('travelmosaic_user');
        if (!userData) {
            window.location.href = 'index.html';
            return;
        }
        this.currentUser = JSON.parse(userData);
        console.log('Current user:', this.currentUser);
    }

    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tab = e.target.dataset.tab;
                this.switchTab(tab);
            });
        });

        // User details form
        document.getElementById('userDetailsForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.updateUserDetails();
        });

        // Payment method change
        document.getElementById('paymentMethod')?.addEventListener('change', (e) => {
            this.togglePaymentDetails(e.target.value);
        });

        // Payment form
        document.getElementById('paymentForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.processPayment();
        });

        // Modal close buttons
        document.querySelectorAll('.auth-close-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.target.closest('.modal').style.display = 'none';
            });
        });
    }

    setupFeedbackEvents() {
        
        // Feedback form submission
        const feedbackForm = document.getElementById('feedbackForm');
        if (feedbackForm) {
            feedbackForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitFeedback();
            });
        }
        
        // Close feedback modal
        const feedbackCloseBtn = document.querySelector('#feedbackModal .auth-close-btn');
        if (feedbackCloseBtn) {
            feedbackCloseBtn.addEventListener('click', () => {
                document.getElementById('feedbackModal').style.display = 'none';
            });
        }
        
        // Close modal when clicking outside
        const feedbackModal = document.getElementById('feedbackModal');
        if (feedbackModal) {
            feedbackModal.addEventListener('click', (e) => {
                if (e.target === feedbackModal) {
                    feedbackModal.style.display = 'none';
                }
            });
        }
    }

    switchTab(tab) {
        // Update active tab button
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');

        // Update active tab content
        document.querySelectorAll('.tab-pane').forEach(pane => {
            pane.classList.remove('active');
        });
        document.getElementById(`${tab}Tab`).classList.add('active');
    }

    loadUserData() {
        if (!this.currentUser) return;

        console.log('📖 Loading user data:', this.currentUser);

        // Populate form fields
        const fields = {
            'profileFirstName': this.currentUser.firstName || '',
            'profileLastName': this.currentUser.lastName || '',
            'profileEmail': this.currentUser.email || '',
            'profilePhone': this.currentUser.phone || '',
            'profileAddress': this.currentUser.address || ''
        };

        Object.keys(fields).forEach(fieldId => {
            const element = document.getElementById(fieldId);
            if (element) {
                element.value = fields[fieldId];
                // Ensure email is always read-only
                if (fieldId === 'profileEmail') {
                    element.readOnly = true;
                    element.style.background = '#f5f5f5';
                    element.style.cursor = 'not-allowed';
                }
            }
        });
    }

    async loadBookings() {
        try {
            console.log('Loading bookings for user:', this.currentUser.id);
            
            const response = await fetch('api/bookings.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'get_user_bookings',
                    userId: this.currentUser.id
                })
            });

            const result = await response.json();
            console.log('Bookings API response:', result);
            
            if (result.success) {
                this.displayBookings(result.bookings);
            } else {
                console.error('Bookings API error:', result.error);
                this.displayBookings([]);
            }
        } catch (error) {
            console.error('Error loading bookings:', error);
            this.displayBookings([]);
        }
    }

    async loadCustomTrips() {
        try {
            console.log('Loading custom trips for user:', this.currentUser.id);
            
            const response = await fetch('api/custom-trips.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    },
                body: JSON.stringify({
                    action: 'get_user_trips',
                    userId: this.currentUser.id
                })
            });

            const result = await response.json();
            console.log('Custom trips API response:', result);
            
            if (result.success) {
                this.displayCustomTrips(result.trips);
            } else {
                console.error('Custom trips API error:', result.error);
                this.displayCustomTrips([]);
            }
        } catch (error) {
            console.error('Error loading custom trips:', error);
            this.displayCustomTrips([]);
        }
    }

    displayBookings(bookings) {
        const container = document.getElementById('bookingsList');
        if (!container) {
            console.error('❌ Bookings list container not found!');
            return;
        }
        
        console.log('🎯 DISPLAYING BOOKINGS - DEBUG INFO:');
        console.log('📋 All bookings data:', bookings);
        
        if (!bookings || bookings.length === 0) {
            console.log('ℹ️ No bookings to display, showing empty state');
            container.innerHTML = `
                <div class="empty-state">
                    <h3>No Bookings Yet</h3>
                    <p>You haven't made any bookings yet. Start exploring our packages!</p>
                    <a href="index.html#destinations" class="btn-primary">Explore Packages</a>
                </div>
            `;
            return;
        }

        // Debug each booking's payment status
        bookings.forEach((booking, index) => {
            console.log(`📄 Booking ${index + 1}:`, {
                bookingId: booking.bookingId,
                packageName: booking.packageName,
                status: booking.status,
                paymentStatus: booking.paymentStatus,
                paymentId: booking.paymentId,
                hasPayNowButton: booking.paymentStatus === 'Pending'
            });
        });

        container.innerHTML = bookings.map(booking => {
            const hasPayNowButton = booking.paymentStatus === 'Pending';
            
            console.log(`🔄 Rendering booking ${booking.bookingId}:`, {
                packageName: booking.packageName,
                paymentStatus: booking.paymentStatus,
                hasPayNowButton: hasPayNowButton,
                paymentId: booking.paymentId
            });

            return `
                <div class="booking-item">
                    <div class="booking-header">
                        <h3>${this.escapeHtml(booking.packageName)}</h3>
                        <div class="status-group">
                            <span class="booking-status ${booking.status.toLowerCase()}">${booking.status}</span>
                            <span class="payment-status-badge ${booking.paymentStatus.toLowerCase()}">${booking.paymentStatus}</span>
                        </div>
                    </div>
                    <div class="booking-details">
                        <div class="booking-info">
                            <div class="info-item">
                                <span class="label">Destination:</span>
                                <span class="value">${this.escapeHtml(booking.destination)}</span>
                            </div>
                            <div class="info-item">
                                <span class="label">Booking Date:</span>
                                <span class="value">${this.formatDate(booking.bookingDate)}</span>
                            </div>
                            <div class="info-item">
                                <span class="label">Duration:</span>
                                <span class="value">${booking.duration} days</span>
                            </div>
                            <div class="info-item">
                                <span class="label">Persons:</span>
                                <span class="value">${booking.persons}</span>
                            </div>
                            <div class="info-item">
                                <span class="label">Total Amount:</span>
                                <span class="value">₹${this.formatCurrency(booking.totalAmount)}</span>
                            </div>
                            ${booking.paymentStatus === 'Paid' ? `
                            <div class="info-item">
                                <span class="label">Payment Date:</span>
                                <span class="value">${this.formatDate(booking.paymentDate)}</span>
                            </div>
                            ` : ''}
                        </div>
                        <div class="booking-actions">
                            ${hasPayNowButton ? `
                                <button class="btn-primary pay-now-btn" onclick="profileManager.initiatePayment(${booking.bookingId}, ${booking.totalAmount})">
                                    Pay Now - ₹${this.formatCurrency(booking.totalAmount)}
                                </button>
                                <div class="payment-instructions">
                                    <small>Click to complete your payment</small>
                                </div>
                            ` : `
                                <div class="payment-status paid">
                                    <span>✅ Payment Completed</span>
                                    <small>Transaction ID: ${booking.paymentId ? 'TXN' + booking.paymentId : 'N/A'}</small>
                                    ${booking.paymentMode ? `<small>Payment Method: ${booking.paymentMode}</small>` : ''}
                                    ${booking.paymentDate ? `<small>Paid on: ${this.formatDate(booking.paymentDate)}</small>` : ''}
                                </div>
                            `}
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        // Log how many Pay Now buttons were created
        const payNowButtons = document.querySelectorAll('.pay-now-btn');
        console.log(`✅ Created ${payNowButtons.length} Pay Now buttons`);
        console.log('✅ Bookings displayed successfully');
    }
    // Add to ProfileManager class
calculateDuration(startDate, endDate) {
    if (!startDate || !endDate) return 'Not set';
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}
         
// In profile.js - displayCustomTrips function
displayCustomTrips(trips) {
    const container = document.getElementById('tripsList');
    if (!container) return;
    
    if (!trips || trips.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>No Custom Trips</h3>
                <p>You haven't created any custom trips yet.</p>
                <a href="index.html#custom-trip" class="btn-primary">Create Custom Trip</a>
            </div>
        `;
        return;
    }

    container.innerHTML = trips.map(trip => {
        // Determine payment status - check multiple possible fields
        const paymentStatus = trip.paymentStatus || trip.PaymentStatus || 'Pending';
        const hasPayNowButton = paymentStatus === 'Pending';
        const isPending = trip.status === 'Planned' || trip.status === 'Pending';
        
        console.log(`🔄 Rendering custom trip ${trip.tripId}:`, {
            paymentStatus: paymentStatus,
            hasPayNowButton: hasPayNowButton,
            totalAmount: trip.totalAmount || trip.budget
        });

        return `
            <div class="booking-item">
                <div class="booking-header">
                    <h3>Custom Trip #${trip.tripId}</h3>
                    <div class="status-group">
                        <span class="booking-status ${(trip.status || '').toLowerCase()}">${trip.status || 'Planned'}</span>
                        <span class="payment-status-badge ${paymentStatus.toLowerCase()}">${paymentStatus}</span>
                    </div>
                </div>
                <div class="booking-details">
                    <div class="booking-info">
                        <div class="info-item">
                            <span class="label">Trip ID:</span>
                            <span class="value">#${trip.tripId}</span>
                        </div>
                        <div class="info-item">
                            <span class="label">Budget:</span>
                            <span class="value">₹${this.formatCurrency(trip.budget)}</span>
                        </div>
                        <div class="info-item">
                            <span class="label">Travel Dates:</span>
                            <span class="value">${this.formatDate(trip.startDate)} - ${this.formatDate(trip.endDate)}</span>
                        </div>
                        <div class="info-item">
                            <span class="label">Payment Status:</span>
                            <span class="value ${paymentStatus.toLowerCase()}">${paymentStatus}</span>
                        </div>
                    </div>
                    <div class="booking-actions">
                        ${hasPayNowButton ? `
                            <button class="btn-primary pay-now-btn" onclick="profileManager.initiateCustomTripPayment(${trip.tripId}, ${trip.budget})">
                                Pay Now - ₹${this.formatCurrency(trip.budget)}
                            </button>
                            <div class="payment-instructions">
                                <small>Click to complete your payment</small>
                            </div>
                        ` : `
                            <div class="payment-status paid">
                                <span>✅ Payment Completed</span>
                                ${trip.paymentDate ? `<small>Paid on: ${this.formatDate(trip.paymentDate)}</small>` : ''}
                            </div>
                        `}
                        ${isPending ? `
                            <div class="trip-status pending">
                                <small>⏳ Waiting for admin confirmation</small>
                            </div>
                        ` : ''}
                        <button class="btn-secondary feedback-btn" onclick="profileManager.showCustomTripFeedback(${trip.tripId})" style="margin-top: 10px;">
                            Give Feedback
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}
    // Utility functions
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatDate(dateString) {
        if (!dateString) return 'Not set';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    formatCurrency(amount) {
        return parseFloat(amount).toLocaleString('en-IN');
    }

    initiatePayment(bookingId, amount) {
        document.getElementById('paymentBookingId').value = bookingId;
        document.getElementById('paymentAmount').value = amount;
        document.getElementById('paymentAmountDisplay').textContent = `₹${this.formatCurrency(amount)}`;
        
        // Reset form
        document.getElementById('paymentForm').reset();
        document.getElementById('cardDetails').style.display = 'none';
        document.getElementById('upiDetails').style.display = 'none';
        
        document.getElementById('paymentModal').style.display = 'block';
    }

    togglePaymentDetails(method) {
        document.getElementById('cardDetails').style.display = 'none';
        document.getElementById('upiDetails').style.display = 'none';
        
        if (method === 'CreditCard' || method === 'DebitCard') {
            document.getElementById('cardDetails').style.display = 'block';
        } else if (method === 'UPI') {
            document.getElementById('upiDetails').style.display = 'block';
        }
    }

    // In the processPayment function, add custom trip handling
// In profile.js - Fix the processPayment function
async processPayment() {
    const bookingId = document.getElementById('paymentBookingId').value;
    const amount = document.getElementById('paymentAmount').value;
    const method = document.getElementById('paymentMethod').value;
    const isCustomTrip = document.getElementById('paymentBookingId').getAttribute('data-is-custom-trip') === 'true';

    console.log('💳 Processing payment:', { bookingId, amount, method, isCustomTrip });

    try {
        let response;
        
        if (isCustomTrip) {
            response = await fetch('api/custom-trip-payment.php', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({
                    action: 'process_payment',
                    tripId: parseInt(bookingId),
                    amount: parseFloat(amount),
                    paymentMode: method
                })
            });
        } else {
            response = await fetch('api/payment.php', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({
                    action: 'process_payment',
                    bookingId: parseInt(bookingId),
                    amount: parseFloat(amount),
                    paymentMode: method
                })
            });
        }

        const result = await response.json();
        console.log('💰 Payment API response:', result);
        
        if (result.success) {
            // SUCCESS - Close payment modal first
            document.getElementById('paymentModal').style.display = 'none';
            
            // Show success message
            alert(`✅ Payment successful!\nTransaction ID: ${result.transactionId}`);
            
            // Reload data to show updated payment status
            if (isCustomTrip) {
                await this.loadCustomTrips();
            } else {
                await this.loadBookings();
            }
            
            // Show feedback modal after a short delay
            console.log('🔄 Attempting to show feedback modal...');
            setTimeout(() => {
                this.showFeedbackModalAfterPayment(bookingId, isCustomTrip);
            }, 1000);
            
        } else {
            // FAILURE - Show error but keep modal open
            alert(`❌ Payment failed: ${result.error}`);
        }
        
    } catch (error) {
        console.error('💥 Payment error:', error);
        alert('❌ Payment processing failed. Please try again.');
    }
}

// New function to handle feedback modal display
showFeedbackModalAfterPayment(bookingId, isCustomTrip) {
    console.log('🎯 Showing feedback modal for:', { bookingId, isCustomTrip });
    
    // Check if feedback modal exists
    const feedbackModal = document.getElementById('feedbackModal');
    if (!feedbackModal) {
        console.error('❌ Feedback modal not found in DOM');
        alert('Feedback system not available. Thank you for your payment!');
        return;
    }
    
    // Set the booking/trip ID
    document.getElementById('feedbackBookingId').value = bookingId;
    
    if (isCustomTrip) {
        document.getElementById('feedbackBookingId').setAttribute('data-is-custom-trip', 'true');
    } else {
        document.getElementById('feedbackBookingId').removeAttribute('data-is-custom-trip');
    }
    
    // Reset the form
    document.getElementById('feedbackForm').reset();
    
    // Show the modal
    feedbackModal.style.display = 'block';
    console.log('✅ Feedback modal displayed');
}

// Keep your existing showFeedbackModal function for manual feedback
showFeedbackModal(bookingId) {
    console.log('🎯 Manual feedback for booking:', bookingId);
    this.showFeedbackModalAfterPayment(bookingId, false);
}

showCustomTripFeedback(tripId) {
    console.log('🎯 Manual feedback for custom trip:', tripId);
    this.showFeedbackModalAfterPayment(tripId, true);
}

// Helper method to get payment details
getPaymentDetails(method) {
    if (method === 'CreditCard' || method === 'DebitCard') {
        return {
            cardNumber: document.getElementById('cardNumber').value,
            cardExpiry: document.getElementById('cardExpiry').value,
            cardCvv: document.getElementById('cardCvv').value,
            cardName: document.getElementById('cardName').value
        };
    } else if (method === 'UPI') {
        return {
            upiId: document.getElementById('upiId').value
        };
    }
    return {};
}

    showFeedbackModal(bookingId) {
        // Set the booking ID for reference
        document.getElementById('feedbackBookingId').value = bookingId;
        
        // Reset the form
        document.getElementById('feedbackForm').reset();
        document.getElementById('feedbackRating').value = '';
        
        // Show the modal
        document.getElementById('feedbackModal').style.display = 'block';
    }


    async submitFeedback() {
        const formData = new FormData(document.getElementById('feedbackForm'));
        const feedbackData = Object.fromEntries(formData);
        const bookingId = document.getElementById('feedbackBookingId').value;
        
        console.log('📤 Submitting feedback:', feedbackData);
        
        
        // Prepare comments with additional info
        const fullComments = `Recommend: ${feedbackData.recommend}\n\nComments: ${feedbackData.comments}`;
        
        try {
            const response = await fetch('api/feedback.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'save_feedback',
                    userId: this.currentUser.id,
                    bookingId: bookingId,
                    comments: fullComments,
                    recommend: feedbackData.recommend
                })
            });

            const result = await response.json();
            console.log('📥 Feedback submission response:', result);
            
            if (result.success) {
                alert('Thank you for your feedback! We appreciate your input. 🌟');
                document.getElementById('feedbackModal').style.display = 'none';
            } else {
                alert('Failed to submit feedback: ' + result.error);
            }
        } catch (error) {
            console.error('Feedback submission error:', error);
            alert('Failed to submit feedback. Please try again.');
        }
    }
    // Add to ProfileManager class
initiateCustomTripPayment(tripId, amount) {
    console.log(`💳 Initiating payment for custom trip: ${tripId}, Amount: ${amount}`);
    
    // Use the same payment modal but for custom trips
    document.getElementById('paymentBookingId').value = tripId;
    document.getElementById('paymentAmount').value = amount;
    document.getElementById('paymentAmountDisplay').textContent = `₹${this.formatCurrency(amount)}`;
    
    // Set a flag to indicate this is a custom trip payment
    document.getElementById('paymentBookingId').setAttribute('data-is-custom-trip', 'true');
    
    // Reset form
    document.getElementById('paymentForm').reset();
    document.getElementById('cardDetails').style.display = 'none';
    document.getElementById('upiDetails').style.display = 'none';
    
    document.getElementById('paymentModal').style.display = 'block';
}

showCustomTripFeedback(tripId) {
    console.log(`💬 Showing feedback for custom trip: ${tripId}`);
    
    // Set the trip ID for reference
    document.getElementById('feedbackBookingId').value = tripId;
    document.getElementById('feedbackBookingId').setAttribute('data-is-custom-trip', 'true');
    
    // Reset the form
    document.getElementById('feedbackForm').reset();
    document.getElementById('feedbackRating').value = '';
    
    
    // Show the modal
    document.getElementById('feedbackModal').style.display = 'block';
}
    async updateUserDetails() {
        const formData = new FormData(document.getElementById('userDetailsForm'));
        const updates = Object.fromEntries(formData);
        
        // Remove email from updates since it cannot be changed
        delete updates.email;
        
        console.log('📤 Updating user details:', updates);
        
        // Validate required fields
        if (!updates.firstName || !updates.lastName || !updates.phone) {
            alert('Please fill in all required fields: First Name, Last Name, and Phone');
            return;
        }

        try {
            const response = await fetch('api/profile.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'update_profile',
                    userId: this.currentUser.id,
                    updates: updates
                })
            });

            const result = await response.json();
            console.log('📥 Profile update response:', result);
            
            if (result.success) {
                alert('Profile updated successfully!');
                this.toggleEditMode(false);
                
                // Update local storage with new data
                const updatedUser = { 
                    ...this.currentUser, 
                    firstName: updates.firstName,
                    lastName: updates.lastName,
                    name: updates.firstName + ' ' + updates.lastName,
                    phone: updates.phone,
                    address: updates.address
                };
                localStorage.setItem('travelmosaic_user', JSON.stringify(updatedUser));
                this.currentUser = updatedUser;
                
                // Reload user data to show updated information
                this.loadUserData();
                
            } else {
                alert('Update failed: ' + result.error);
            }
        } catch (error) {
            console.error('Update error:', error);
            alert('Update failed. Please try again.');
        }
    }
}

// Global functions for HTML onclick handlers
function toggleEditMode() {
    const inputs = document.querySelectorAll('#userDetailsForm input, #userDetailsForm textarea');
    const isReadOnly = inputs[0].readOnly;
    
    inputs.forEach(input => {
        // Skip email field - always keep it read-only
        if (input.name !== 'email') {
            input.readOnly = !isReadOnly;
        }
        
        // Add visual feedback for editable fields
        if (input.name !== 'email') {
            if (!isReadOnly) {
                // Entering edit mode
                input.style.background = 'white';
                input.style.border = '1px solid #ccc';
                input.style.padding = '10px';
                input.style.borderRadius = '4px';
            } else {
                // Exiting edit mode  
                input.style.background = 'transparent';
                input.style.border = 'none';
                input.style.padding = '5px 0';
            }
        }
    });
    
    const formActions = document.getElementById('formActions');
    const editButton = document.querySelector('.btn-edit');
    
    if (formActions) formActions.style.display = isReadOnly ? 'block' : 'none';
    if (editButton) editButton.textContent = isReadOnly ? 'Cancel' : 'Edit';
}

function cancelEdit() {
    toggleEditMode();
    if (window.profileManager) {
        window.profileManager.loadUserData(); // Reload original data
    }
}

// Initialize profile manager when page loads
let profileManager;
document.addEventListener('DOMContentLoaded', function() {
    profileManager = new ProfileManager();
    window.profileManager = profileManager; // Make it globally available
    
    // Setup modal close functionality
    document.getElementById('paymentModal')?.addEventListener('click', function(e) {
        if (e.target === this) {
            this.style.display = 'none';
        }
    });
    
    // Setup feedback modal close functionality
    document.getElementById('feedbackModal')?.addEventListener('click', function(e) {
        if (e.target === this) {
            this.style.display = 'none';
        }
    });
});
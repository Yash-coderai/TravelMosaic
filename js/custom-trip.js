// Handle Custom Trip Form Submission
function initCustomTrip() {
    const customTripForm = document.getElementById('customTripForm');
    
    if (customTripForm) {
        customTripForm.addEventListener('submit', handleCustomTripSubmit);
    }
}

async function handleCustomTripSubmit(event) {
    event.preventDefault();
    
    console.log('🚀 Creating custom trip...');
    
    // Disable button immediately
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating Trip...';

    try {
        // Get form element
        const form = event.target;
        
        // Get values directly from form inputs
        const tripData = {
            userId: 1, // Your user ID - change this if needed
            destination: form.destination?.value || '',
            startDate: form.startDate?.value || '',
            endDate: form.endDate?.value || '',
            budget: form.budget?.value || '',
            travelStyle: form.travelStyle?.value || 'Adventure'
        };

        console.log('📤 Sending data:', tripData);

        // Check if any required fields are empty
        if (!tripData.startDate || !tripData.endDate || !tripData.budget) {
            throw new Error('Please fill in all required fields');
        }

        const response = await fetch('/travelmosaic/api/save-custom-trip.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(tripData)
        });

        console.log('📥 Response status:', response.status);

        const result = await response.json();
        console.log('✅ Custom trip result:', result);

        if (result.success) {
            alert('✅ Trip created successfully! ID: ' + result.tripId);
            form.reset(); // Clear the form
        } else {
            alert('❌ Error: ' + result.error);
        }
        
    } catch (error) {
        console.error('💥 Error details:', error);
        alert('❌ ' + error.message);
    } finally {
        // Re-enable button
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
}
function showCustomTripSuccess(message) {
    // Create success message
    const successDiv = document.createElement('div');
    successDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
        padding: 30px;
        border-radius: 8px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        z-index: 10000;
        text-align: center;
        max-width: 400px;
        width: 90%;
    `;
    
    successDiv.innerHTML = `
        <div style="color: #28a745; font-size: 48px; margin-bottom: 15px;">✓</div>
        <h3 style="margin-bottom: 15px; color: var(--primary-color);">Trip Created Successfully!</h3>
        <p style="margin-bottom: 20px; color: var(--light-text);">${message}</p>
        <button onclick="this.parentElement.remove()" class="btn-primary" style="width: 100%;">
            Continue Exploring
        </button>
    `;

    document.body.appendChild(successDiv);
}
// Add this to your JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('customTripForm');
    if (form) {
        form.addEventListener('submit', handleCustomTripSubmit);
        console.log('✅ Form event listener attached');
    } else {
        console.log('❌ Form not found - check your HTML form ID');
    }
});
// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    initCustomTrip();
    
    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('startDate').min = today;
    
    // Update end date min when start date changes
    document.getElementById('startDate').addEventListener('change', function() {
        document.getElementById('endDate').min = this.value;
    });
});
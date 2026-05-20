// API endpoints
const API_BASE = '/api';
const CONFERENCE_DETAIL_ENDPOINT = `${API_BASE}/conference/`;
const BOOK_ENDPOINT = `${API_BASE}/book`;

// DOM elements
const form = document.getElementById('bookingForm');
const submitBtn = document.getElementById('submitBtn');
const btnText = document.querySelector('.btn-text');
const btnLoader = document.querySelector('.btn-loader');
const messageDiv = document.getElementById('message');
const bookingsList = document.getElementById('bookingsList');

// Conference info elements
const conferenceTitle = document.getElementById('conferenceTitle');
const conferenceSubtitle = document.getElementById('conferenceSubtitle');
const conferenceInfo = document.getElementById('conferenceInfo');
const confDate = document.getElementById('confDate');
const confLocation = document.getElementById('confLocation');
const confAvailable = document.getElementById('confAvailable');
const conferenceIdInput = document.getElementById('conferenceId');

let currentConference = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const conferenceId = urlParams.get('conference');
    
    if (!conferenceId) {
        showMessage('No conference selected. Redirecting...', 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
        return;
    }
    
    conferenceIdInput.value = conferenceId;
    loadConferenceDetails(conferenceId);
    setupFormHandler();
    
    // Refresh conference details every 5 seconds
    setInterval(() => loadConferenceDetails(conferenceId), 5000);
});

// Load conference details
async function loadConferenceDetails(conferenceId) {
    try {
        const response = await fetch(`${CONFERENCE_DETAIL_ENDPOINT}${conferenceId}`);
        if (!response.ok) {
            throw new Error('Conference not found');
        }
        
        const conference = await response.json();
        currentConference = conference;
        updateConferenceDisplay(conference);
        updateBookingsList(conference.bookings);
    } catch (error) {
        console.error('Error loading conference:', error);
        showMessage('Failed to load conference details', 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
    }
}

// Update conference display
function updateConferenceDisplay(conference) {
    conferenceTitle.textContent = conference.name;
    conferenceSubtitle.textContent = conference.description;
    confDate.textContent = conference.date;
    confLocation.textContent = conference.location;
    confAvailable.textContent = `${conference.remainingTickets} / ${conference.totalTickets}`;
    conferenceInfo.style.display = 'block';
    
    // Update tickets input max value
    const ticketsInput = document.getElementById('tickets');
    ticketsInput.max = conference.remainingTickets;
    
    // Disable form if no tickets available
    if (conference.remainingTickets === 0) {
        submitBtn.disabled = true;
        submitBtn.querySelector('.btn-text').textContent = 'Sold Out';
        showMessage('This conference is fully booked!', 'error');
    } else {
        submitBtn.disabled = false;
        submitBtn.querySelector('.btn-text').textContent = 'Book Tickets';
    }
}

// Update bookings list
function updateBookingsList(bookings) {
    if (!bookings || bookings.length === 0) {
        bookingsList.innerHTML = '<p class="no-bookings">No bookings yet. Be the first to book!</p>';
        return;
    }
    
    bookingsList.innerHTML = bookings.map(booking => `
        <div class="booking-card">
            <div class="booking-header">
                <span class="booking-name">${escapeHtml(booking.firstName)} ${escapeHtml(booking.lastName)}</span>
                <span class="booking-tickets">${booking.numberOfTickets} ticket${booking.numberOfTickets > 1 ? 's' : ''}</span>
            </div>
            <div class="booking-email">${escapeHtml(booking.email)}</div>
            ${booking.bookingTime ? `<div class="booking-time">Booked: ${escapeHtml(booking.bookingTime)}</div>` : ''}
        </div>
    `).join('');
}

// Setup form submission handler
function setupFormHandler() {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = {
            conferenceId: conferenceIdInput.value,
            firstName: document.getElementById('firstName').value.trim(),
            lastName: document.getElementById('lastName').value.trim(),
            email: document.getElementById('email').value.trim(),
            tickets: parseInt(document.getElementById('tickets').value)
        };
        
        // Client-side validation
        if (!validateForm(formData)) {
            return;
        }
        
        await submitBooking(formData);
    });
}

// Validate form data
function validateForm(data) {
    const errors = [];
    
    if (data.firstName.length < 2) {
        errors.push('First name must be at least 2 characters');
    }
    
    if (data.lastName.length < 2) {
        errors.push('Last name must be at least 2 characters');
    }
    
    if (!data.email.includes('@')) {
        errors.push('Please enter a valid email address');
    }
    
    if (data.tickets < 1) {
        errors.push('Please select at least 1 ticket');
    }
    
    if (currentConference && data.tickets > currentConference.remainingTickets) {
        errors.push(`Only ${currentConference.remainingTickets} tickets available`);
    }
    
    if (errors.length > 0) {
        showMessage(errors.join('<br>'), 'error');
        return false;
    }
    
    return true;
}

// Submit booking
async function submitBooking(data) {
    setLoading(true);
    hideMessage();
    
    try {
        const response = await fetch(BOOK_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showMessage(result.message, 'success');
            form.reset();
            conferenceIdInput.value = data.conferenceId; // Restore conference ID
            // Reload conference details to update available tickets and bookings
            await loadConferenceDetails(data.conferenceId);
        } else {
            const errorMsg = result.errors ? result.errors.join('<br>') : result.message;
            showMessage(errorMsg, 'error');
        }
    } catch (error) {
        console.error('Error submitting booking:', error);
        showMessage('Failed to submit booking. Please try again.', 'error');
    } finally {
        setLoading(false);
    }
}

// Show/hide loading state
function setLoading(loading) {
    submitBtn.disabled = loading;
    if (loading) {
        btnText.style.display = 'none';
        btnLoader.style.display = 'inline-block';
    } else {
        btnText.style.display = 'inline';
        btnLoader.style.display = 'none';
    }
}

// Show message
function showMessage(text, type) {
    messageDiv.innerHTML = text;
    messageDiv.className = `message ${type}`;
    messageDiv.style.display = 'block';
    
    // Auto-hide success messages after 5 seconds
    if (type === 'success') {
        setTimeout(() => {
            hideMessage();
        }, 5000);
    }
}

// Hide message
function hideMessage() {
    messageDiv.style.display = 'none';
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Add real-time validation feedback
document.getElementById('firstName').addEventListener('input', (e) => {
    validateField(e.target, e.target.value.length >= 2);
});

document.getElementById('lastName').addEventListener('input', (e) => {
    validateField(e.target, e.target.value.length >= 2);
});

document.getElementById('email').addEventListener('input', (e) => {
    validateField(e.target, e.target.value.includes('@'));
});

document.getElementById('tickets').addEventListener('input', (e) => {
    const value = parseInt(e.target.value);
    const max = parseInt(e.target.max);
    validateField(e.target, value > 0 && value <= max);
});

function validateField(field, isValid) {
    if (field.value === '') {
        field.style.borderColor = '#e5e7eb';
        return;
    }
    
    if (isValid) {
        field.style.borderColor = '#10b981';
    } else {
        field.style.borderColor = '#ef4444';
    }
}

// Made with Bob

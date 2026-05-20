// API endpoints
const API_BASE = '/api';
const CONFERENCES_ENDPOINT = `${API_BASE}/conferences`;

// DOM elements
const conferencesGrid = document.getElementById('conferencesGrid');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadConferences();
});

// Load all conferences
async function loadConferences() {
    try {
        const response = await fetch(CONFERENCES_ENDPOINT);
        if (!response.ok) {
            throw new Error('Failed to load conferences');
        }
        
        const data = await response.json();
        displayConferences(data.conferences);
    } catch (error) {
        console.error('Error loading conferences:', error);
        conferencesGrid.innerHTML = '<div class="error-message">Failed to load conferences. Please try again later.</div>';
    }
}

// Display conferences in grid
function displayConferences(conferences) {
    if (!conferences || conferences.length === 0) {
        conferencesGrid.innerHTML = '<div class="no-conferences">No conferences available at this time.</div>';
        return;
    }

    conferencesGrid.innerHTML = conferences.map(conf => {
        const availabilityPercent = (conf.remainingTickets / conf.totalTickets) * 100;
        const availabilityClass = availabilityPercent > 50 ? 'high' : availabilityPercent > 20 ? 'medium' : 'low';
        const isSoldOut = conf.remainingTickets === 0;
        
        return `
            <div class="conference-card ${isSoldOut ? 'sold-out' : ''}" data-id="${conf.id}">
                <div class="conference-header">
                    <h2>${escapeHtml(conf.name)}</h2>
                    ${isSoldOut ? '<span class="sold-out-badge">SOLD OUT</span>' : ''}
                </div>
                <p class="conference-description">${escapeHtml(conf.description)}</p>
                <div class="conference-details">
                    <div class="detail-item">
                        <span class="icon">📅</span>
                        <span>${escapeHtml(conf.date)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="icon">📍</span>
                        <span>${escapeHtml(conf.location)}</span>
                    </div>
                </div>
                <div class="conference-stats">
                    <div class="stat">
                        <span class="stat-label">Total Tickets</span>
                        <span class="stat-value">${conf.totalTickets}</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Booked</span>
                        <span class="stat-value">${conf.bookedTickets}</span>
                    </div>
                    <div class="stat availability-${availabilityClass}">
                        <span class="stat-label">Available</span>
                        <span class="stat-value">${conf.remainingTickets}</span>
                    </div>
                </div>
                <div class="availability-bar">
                    <div class="availability-fill" style="width: ${availabilityPercent}%"></div>
                </div>
                ${!isSoldOut ? `
                    <button class="btn-book" onclick="goToBooking('${conf.id}')">
                        Book Tickets →
                    </button>
                ` : `
                    <button class="btn-book" disabled>
                        Sold Out
                    </button>
                `}
            </div>
        `;
    }).join('');
}

// Navigate to booking page
function goToBooking(conferenceId) {
    window.location.href = `booking.html?conference=${conferenceId}`;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Made with Bob

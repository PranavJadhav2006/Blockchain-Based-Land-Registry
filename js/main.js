let currentPage = 0;
const pageSize = 9; // Number of lands to load per page

// Main JavaScript file for OpenAcres homepage
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the application
    initializeApp();
});

function initializeApp() {
    // Check if user is logged in
    checkLoginStatus();

    populateUserDetails();
    setupLogout();
    setupSidebarNavigation();
    
    // Initialize event listeners
    initializeEventListeners();
    
    // Load initial land parcels
    loadLandParcels(currentPage, pageSize);
    
    // Initialize search functionality
    initializeSearch();
    
}

function checkLoginStatus() {
    // Simulate checking login status from localStorage
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const loginBtn = document.getElementById('loginBtn');
    const profileIcon = document.getElementById('profileIcon');
    
    if(loginBtn && profileIcon){
        if (isLoggedIn) {
           loginBtn.style.display = 'none';
           profileIcon.style.display = 'block';
        } else {
           loginBtn.style.display = 'block';
           profileIcon.style.display = 'none';
        }
    }
    if (!isLoggedIn && window.location.pathname.includes('dashboard.html')) {
    window.location.href = 'login.html';
    }
}

// Populate user details on the dashboard from localStorage
function populateUserDetails() {
  const userName = localStorage.getItem('userName') || 'John Doe';
  const userEmail = localStorage.getItem('userEmail') || 'john.doe@example.com';

  if (document.getElementById('userName')) {
    document.getElementById('userName').textContent = userName;
  }
  if (document.getElementById('userEmail')) {
    document.getElementById('userEmail').textContent = userEmail;
  }
}

// Handle logout
function setupLogout() {
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.clear();
      showNotification(i18n.translations.loggedOutSuccessfully, 'success');
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 1000);
    });
  }
}

// Highlight the active dashboard section
function setupSidebarNavigation() {
  const menuItems = document.querySelectorAll('.menu-item');
  const sections = document.querySelectorAll('.dashboard-section');

  menuItems.forEach((item) => {
    item.addEventListener('click', () => {
      const sectionId = item.getAttribute('data-section');

      menuItems.forEach((el) => el.classList.remove('active'));
      item.classList.add('active');

      sections.forEach((section) => {
        section.classList.remove('active');
        if (section.id === sectionId) {
          section.classList.add('active');
        }
      });
    });
  });
}

function showNotification(message, type) {
  alert(message); // fallback alert
}

function initializeEventListeners() {
    // Header navigation
    const profileIcon = document.getElementById('profileIcon');
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    // const disputeTracker = document.getElementById('disputeTracker');
    const registerLand = document.getElementById('registerLand');
    
    if (profileIcon) {
        profileIcon.addEventListener('click', () => {
            window.location.href = 'dashboard.html';
        });
    }
    
    if (loginBtn) {
        loginBtn.addEventListener('click', openLoginModal);
    }

    function openLoginModal() {
        window.location.href = 'login.html';
    }

    // Hero section CTAs
    const ctaPrimary = document.querySelector('.cta-primary');
    const ctaSecondary = document.querySelector('.cta-secondary');
    
    if (ctaPrimary) {
        ctaPrimary.addEventListener('click', () => {
            document.querySelector('.land-parcels').scrollIntoView({
                behavior: 'smooth'
            });
        });
    }
    
    if (ctaSecondary) {
        ctaSecondary.addEventListener('click', () => {
            document.querySelector('.why-openacres').scrollIntoView({
                behavior: 'smooth'
            });
        });
    }
    
    // Contact form
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactForm);
    }
    
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
            currentPage++;
            loadLandParcels(currentPage, pageSize);
        });
    }
}

function initializeSearch() {
    const searchBtn = document.getElementById('searchBtn');
    const locationSearch = document.getElementById('locationSearch');
    const surveySearch = document.getElementById('surveySearch');
    const areaFilter = document.getElementById('areaFilter');
    const statusFilter = document.getElementById('statusFilter');
    
    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }
    
    // Add enter key support for search inputs
    [locationSearch, surveySearch].forEach(input => {
        if (input) {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    performSearch();
                }
            });
        }
    });
    
    // Add change listeners for filters
    [areaFilter, statusFilter].forEach(filter => {
        if (filter) {
            filter.addEventListener('change', performSearch);
        }
    });
}

async function performSearch() {
    const location = document.getElementById('locationSearch')?.value || '';
    const surveyNumber = document.getElementById('surveySearch')?.value || '';
    const area = document.getElementById('areaFilter')?.value || '';
    const status = document.getElementById('statusFilter')?.value || '';

    try {
        const response = await makeApiRequest(`http://localhost:8081/api/land?location=${location}&surveyNumber=${surveyNumber}&area=${area}&status=${status}`, 'GET');
        if (response.success && response.lands) {
            displayLandParcels(response.lands, true); // Clear existing lands for search results
            if (response.lands.length === 0) {
                showNotification(i18n.translations.noLandParcelsFound, 'info');
            }
        } else {
            showNotification(`${i18n.translations.failedToPerformSearch}: ${response.error || i18n.translations.unknownError}`, 'error');
        }
    } catch (error) {
        console.error('Error performing search:', error);
        showNotification(i18n.translations.failedToPerformSearchRetry, 'error');
    }
}


async function loadLandParcels(page = 0, size = pageSize) {
    try {
        const response = await makeApiRequest(`http://localhost:8081/api/land?page=${page}&size=${size}`, 'GET');
        if (response.success && response.lands) {
            displayLandParcels(response.lands, page === 0); // Clear only for the first page
            // Hide load more button if no more lands to load
            const loadMoreBtn = document.getElementById('loadMoreBtn');
            if (loadMoreBtn) {
                if (response.lands.length < pageSize) {
                    loadMoreBtn.style.display = 'none';
                } else {
                    loadMoreBtn.style.display = 'block';
                }
            }
        } else {
            showNotification(`${i18n.translations.failedToLoadLands}: ${response.error || i18n.translations.unknownError}`, 'error');
        }
    } catch (error) {
        console.error('Error loading land parcels:', error);
        showNotification(i18n.translations.failedToLoadLandParcelsRetry, 'error');
    }
}


function displayLandParcels(lands, clearExisting = false) {
    const landGrid = document.getElementById('landGrid');
    if (!landGrid) return;
    
    if (clearExisting) {
        landGrid.innerHTML = ''; // Clear existing content if requested
    }
    
    lands.forEach(land => {
        const landCard = createLandCard(land);
        landGrid.appendChild(landCard);
    });

    setupDisputeButtons();
}

function setupDisputeButtons() {
    document.querySelectorAll('.mark-dispute-btn').forEach(button => {
        button.addEventListener('click', (event) => {
            event.stopPropagation(); // Prevent parent card click if any
            const landId = button.dataset.landId;
            localStorage.setItem('disputeLandId', landId);
            window.location.href = 'dispute.html';
        });
    });
}

function createLandCard(land) {
    const card = document.createElement('div');
    card.className = 'land-card';
    card.innerHTML = `
        <div class="land-image">
            <i class="fas fa-image"></i>
        </div>
        <div class="land-content">
            <div class="land-header">
                <div class="land-survey">${land.surveyNumber}</div>
                <div class="land-status">
                    <span class="status-badge ${land.status}">${land.isDisputed ? i18n.translations.disputed : i18n.translations.available}</span>
                </div>
            </div>
            <div class="land-details">
                <p><i class="fas fa-map-marker-alt"></i> <strong>${i18n.translations.locationLabel}:</strong> ${land.location}</p>
                <p><strong><i class="fas fa-ruler-combined icon"></i> ${i18n.translations.areaLabel}:</strong> ${land.area}</p>
                <p><i class="fas fa-coins"></i> <strong>${i18n.translations.marketValueLabel}:</strong> ${land.marketValue}</p>
                <p><strong><i class="fas fa-user icon"></i> ${i18n.translations.ownerLabel}:</strong> ${land.owner}</p>
            </div>
            <div class="land-actions">
                <button class="view-btn" onclick="viewLandDetails(${land.id})">
                    <i class="fas fa-eye"></i> ${i18n.translations.viewDetailsBtn}
                </button>
                <button class="mark-dispute-btn" data-land-id="${land.id}">
                    <i class="fa-solid fa-flag"></i> ${i18n.translations.markAsDisputeBtn || 'Mark as Dispute'}
                </button>
            </div>
        </div>
    `;
    
    return card;
}


function viewLandDetails(landId) {
    // Store the land ID in localStorage for the details page
    localStorage.setItem('selectedLandId', landId);
    window.location.href = 'land-details.html';
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close" onclick="closeNotification(this)">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add styles if not already added
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: white;
                border-radius: 8px;
                padding: 1rem;
                box-shadow: 0 5px 15px rgba(46, 46, 46, 0.15);
                z-index: 10000;
                max-width: 400px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 1rem;
                animation: slideIn 0.3s ease;
            }
            .notification-success { border-left: 4px solid #28A745; }
            .notification-error { border-left: 4px solid #DC3545; }
            .notification-info { border-left: 4px solid #556B2F; }
            .notification-warning { border-left: 4px solid #FFC107; }
            .notification-content {
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }
            .notification-close {
                background: none;
                border: none;
                cursor: pointer;
                color: #6C757D;
            }
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(styles);
    }
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

function getNotificationIcon(type) {
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        info: 'fa-info-circle',
        warning: 'fa-exclamation-triangle'
    };
    return icons[type] || icons.info;
}

function closeNotification(button) {
    const notification = button.closest('.notification');
    if (notification) {
        notification.remove();
    }
}

// Utility functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Smooth scrolling for anchor links
document.addEventListener('click', function(e) {
    if (e.target.matches('a[href^="#"]')) {
        e.preventDefault();
        const targetId = e.target.getAttribute('href').slice(1);
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
            targetElement.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    }
});

// Add loading animation for buttons
document.addEventListener('click', function(e) {
    if (e.target.matches('button[type="submit"], .cta-primary, .cta-secondary, .search-btn')) {
        const button = e.target;
        const originalText = button.textContent;
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
        button.disabled = true;
        
        setTimeout(() => {
            button.innerHTML = originalText;
            button.disabled = false;
        }, 1000);
    }
});

// Generic API request function
async function makeApiRequest(url, method = 'GET', data = null) {
    try {
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                // Add any other headers like authorization tokens here
                'Authorization': `Bearer ${localStorage.getItem('jwtToken')}` 
            }
        };

        if (data) {
            options.body = JSON.stringify(data);
        }

        const response = await fetch(url, options);
        const result = await response.json();

        if (!response.ok) {
            // Handle HTTP errors
            const error = new Error(result.message || 'Something went wrong');
            error.statusCode = response.status;
            throw error;
        }

        return { success: true, ...result };

    } catch (error) {
        console.error('API Request Error:', error.stack || error);
        return { success: false, error: error.message || 'Network error' };
    }
}

// Contact form submission handler
async function handleContactForm(e) {
    e.preventDefault();
    
    const name = document.getElementById('contactName').value;
    const email = document.getElementById('contactEmail').value;
    const subject = document.getElementById('contactSubject').value;
    const message = document.getElementById('contactMessage').value;
    
    const response = await makeApiRequest('http://localhost:8081/api/contact', 'POST', { name, email, subject, message });
    
    if (response.success) {
        showNotification(i18n.translations.messageSentSuccessfully, 'success');
        document.getElementById('contactForm').reset();
    } else {
        showNotification(`${i18n.translations.failedToSendMesssage}: ${response.error}`, 'error');
    }
}
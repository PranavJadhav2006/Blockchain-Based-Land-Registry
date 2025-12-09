// Land Details JavaScript for OpenAcres platform
document.addEventListener('DOMContentLoaded', function() {
    // Get the selected land ID from localStorage
    const landId = localStorage.getItem('selectedLandId');
    
    if (!landId) {
        // Redirect to home if no land ID is found
        window.location.href = 'index.html';
        return;
    }
    
    // Initialize land details page
    initializeLandDetails(parseInt(landId));
});

async function initializeLandDetails(landId) {
    try {
        // Fetch land data from backend
        const response = await makeApiRequest(`http://localhost:8081/api/land/details/${landId}`, 'GET');
        if (!response.success) {
            showNotification('Land parcel not found.', 'error');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
            return;
        }
        const land = response.landDetails;

        // Check login status for user-specific features
        checkLoginStatus();
        
        // Populate land details
        populateLandDetails(land);
        
        // Initialize event listeners
        initializeEventListeners();
        
        // Load additional data
        loadTransactionHistory(land);
        loadDocuments(land);
        loadDisputeInfo(land);

    } catch (error) {
        console.error('Error initializing land details:', error);
        showNotification('Failed to load land details.', 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
    }
}

// Helper function for API requests
async function makeApiRequest(url, method = 'GET', data = null) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
            // Add any authentication headers if needed
            // 'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        },
    };
    if (data) {
        options.body = JSON.stringify(data);
    }

    const response = await fetch(url, options);
    return response.json();
}

function checkLoginStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const loginBtn = document.getElementById('loginBtn');
    const profileIcon = document.getElementById('profileIcon');
    
    if (isLoggedIn) {
        if (loginBtn) loginBtn.style.display = 'none';
        if (profileIcon) {
            profileIcon.style.display = 'block';
            profileIcon.addEventListener('click', () => {
                window.location.href = 'dashboard.html';
            });
        }
    } else {
        if (loginBtn) {
            loginBtn.style.display = 'block';
            loginBtn.addEventListener('click', () => {
                showNotification('Please login to access more features.', 'info');
            });
        }
        if (profileIcon) profileIcon.style.display = 'none';
    }
}
}

function populateLandDetails(land) {
    // Update page title and header
    document.title = `${land.surveyNumber} - OpenAcres`;
    document.getElementById('landTitle').textContent = `${land.surveyNumber} - ${land.location}`;
    
    // Update status badge
    const statusBadge = document.getElementById('landStatus');
    if (statusBadge) {
        statusBadge.innerHTML = `
            <span class="status-badge ${land.status}">
                ${land.isDisputed ? 'Disputed' : 'Available'}
            </span>
        `;
    }
    
    // Update main image placeholder
    const mainImage = document.getElementById('mainImage');
    if (mainImage) {
        mainImage.innerHTML = `
            <i class="fas fa-image"></i>
            <span>Land Parcel Image</span>
        `;
    }
    
    // Generate image thumbnails
    loadImageThumbnails(land.images);
    
    // Populate property information
    document.getElementById('surveyNumber').textContent = land.surveyNumber;
    document.getElementById('location').textContent = land.location;
    document.getElementById('area').textContent = land.area;
    document.getElementById('marketValue').textContent = land.marketValue;
    document.getElementById('owner').textContent = land.owner;
    document.getElementById('registrationDate').textContent = dataUtils.formatDate(land.registrationDate);
    
    // Update description
    document.getElementById('landDescription').textContent = land.description;
    
    // Update coordinates
    document.getElementById('coordinates').textContent = land.coordinates;
    
    // Initialize map placeholder
    initializeMapPlaceholder(land.coordinates);
}

function loadImageThumbnails(images) {
    const thumbnailsContainer = document.getElementById('imageThumbnails');
    if (!thumbnailsContainer || !images) return;
    
    thumbnailsContainer.innerHTML = '';
    
    images.forEach((image, index) => {
        const thumbnail = document.createElement('div');
        thumbnail.className = 'thumbnail';
        thumbnail.innerHTML = `<i class="fas fa-image"></i>`;
        thumbnail.addEventListener('click', () => selectMainImage(index));
        thumbnailsContainer.appendChild(thumbnail);
    });
}

function selectMainImage(index) {
    // Update main image (in a real app, this would change the actual image)
    const mainImage = document.getElementById('mainImage');
    if (mainImage) {
        mainImage.innerHTML = `
            <i class="fas fa-image"></i>
            <span>Land Image ${index + 1}</span>
        `;
    }
    
    // Update thumbnail selection styling
    const thumbnails = document.querySelectorAll('.thumbnail');
    thumbnails.forEach((thumb, i) => {
        if (i === index) {
            thumb.style.border = '2px solid var(--primary-olive)';
        } else {
            thumb.style.border = 'none';
        }
    });
}

function initializeMapPlaceholder(coordinates) {
    const mapContainer = document.getElementById('mapContainer');
    if (mapContainer) {
        mapContainer.innerHTML = `
            <i class="fas fa-map"></i>
            <span>Interactive Map</span>
            <div style="font-size: 0.9rem; margin-top: 0.5rem; color: var(--medium-gray);">
                ${coordinates}
            </div>
        `;
    }
}

function loadTransactionHistory(land) {
    const historyContainer = document.getElementById('transactionHistory');
    if (!historyContainer || !land.transactionHistory) return;
    
    historyContainer.innerHTML = '';
    
    if (land.transactionHistory.length === 0) {
        historyContainer.innerHTML = `
            <div class="empty-state-small">
                <p>No transaction history available</p>
            </div>
        `;
        return;
    }
    
    land.transactionHistory.forEach(transaction => {
        const timelineItem = document.createElement('div');
        timelineItem.className = 'timeline-item';
        timelineItem.innerHTML = `
            <div class="timeline-date">${dataUtils.formatDate(transaction.date)}</div>
            <div class="timeline-action">${transaction.action}</div>
            <div class="timeline-details">${transaction.details}</div>
        `;
        historyContainer.appendChild(timelineItem);
    });
}

function loadDocuments(land) {
    const documentsContainer = document.getElementById('documentsList');
    if (!documentsContainer || !land.documents) return;
    
    documentsContainer.innerHTML = '';
    
    if (land.documents.length === 0) {
        documentsContainer.innerHTML = `
            <div class="empty-state-small">
                <p>No documents available</p>
            </div>
        `;
        return;
    }
    
    land.documents.forEach(document => {
        const documentItem = document.createElement('div');
        documentItem.className = 'document-item';
        documentItem.innerHTML = `
            <i class="fas fa-file-pdf"></i>
            <div class="document-info">
                <div class="document-name">${document.name}</div>
                <div class="document-date">${dataUtils.formatDate(document.date)}</div>
            </div>
        `;
        
        documentItem.addEventListener('click', () => {
            showNotification('Document viewing feature coming soon!', 'info');
        });
        
        documentsContainer.appendChild(documentItem);
    });
}

function loadDisputeInfo(land) {
    const disputeSection = document.getElementById('disputeFormSection');
    if (!disputeSection) return;
    
    if (land.isDisputed && land.dispute) {
        disputeSection.style.display = 'block';
        
        disputeSection.innerHTML = `
            <div class="dispute-info">
                <div class="dispute-status">
                    <i class="fas fa-exclamation-triangle"></i>
                    <span>Disputed Land</span>
                </div>
                <div class="dispute-detail">
                    <strong>Dispute ID:</strong> ${land.dispute.id}
                </div>
                <div class="dispute-detail">
                    <strong>Status:</strong> ${land.dispute.status}
                </div>
                <div class="dispute-detail">
                    <strong>Reason:</strong> ${land.dispute.reason}
                </div>
                <div class="dispute-detail">
                    <strong>Filed Date:</strong> ${dataUtils.formatDate(land.dispute.filedDate)}
                </div>
                <div class="dispute-detail">
                    <strong>Parties Involved:</strong> ${land.dispute.parties.join(', ')}
                </div>
            </div>
        `;
    } else {
        disputeSection.style.display = 'none';
    }
}

function initializeEventListeners() {
    // Contact owner button
    const contactOwnerBtn = document.getElementById('contactOwnerBtn');
    if (contactOwnerBtn) {
        contactOwnerBtn.addEventListener('click', openContactModal);
    }
    
    // Save to favorites button
    const saveToFavoritesBtn = document.getElementById('saveToFavoritesBtn');
    if (saveToFavoritesBtn) {
        saveToFavoritesBtn.addEventListener('click', saveToFavorites);
    }
    
    // Share button
    const shareBtn = document.getElementById('shareBtn');
    if (shareBtn) {
        shareBtn.addEventListener('click', shareLand);
    }

    // Transfer Land button
    const transferLandBtn = document.getElementById('transferLandBtn');
    if (transferLandBtn) {
        transferLandBtn.addEventListener('click', openTransferLandModal);
    }
    
    // Contact form submission
    const contactForm = document.getElementById('contactOwnerForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactOwner);
    }

    // Transfer Land form submission
    const transferLandForm = document.getElementById('transferLandForm');
    if (transferLandForm) {
        transferLandForm.addEventListener('submit', handleTransferLand);
    }
    
    // Close contact modal
    const closeContactModal = document.getElementById('closeContactModal');
    if (closeContactModal) {
        closeContactModal.addEventListener('click', closeContactOwnerModal);
    }

    // Close transfer land modal
    const closeTransferLandModal = document.getElementById('closeTransferLandModal');
    if (closeTransferLandModal) {
        closeTransferLandModal.addEventListener('click', closeTransferLandModalFunc);
    }
    
    // Close modal when clicking outside
    const contactModal = document.getElementById('contactModal');
    if (contactModal) {
        contactModal.addEventListener('click', (e) => {
            if (e.target === contactModal) {
                closeContactOwnerModal();
            }
        });
    }

    const transferLandModal = document.getElementById('transferLandModal');
    if (transferLandModal) {
        transferLandModal.addEventListener('click', (e) => {
            if (e.target === transferLandModal) {
                closeTransferLandModalFunc();
            }
        });
    }
    
    // Navigation buttons
    const disputeTracker = document.getElementById('disputeTracker');
    const registerLand = document.getElementById('registerLand');
    
    if (disputeTracker) {
        disputeTracker.addEventListener('click', (e) => {
            e.preventDefault();
            showNotification('Dispute Tracker feature coming soon!', 'info');
        });
    }
    
    if (registerLand) {
        registerLand.addEventListener('click', (e) => {
            e.preventDefault();
            showNotification('Land Registration feature coming soon!', 'info');
        });
    }
}

function openTransferLandModal() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const currentLandOwner = document.getElementById('owner').textContent; // Assuming this gets the current owner's name/wallet
    const currentUserEmail = localStorage.getItem('userEmail'); // Assuming user's email is stored here

    if (!isLoggedIn) {
        showNotification('Please login to transfer land.', 'info');
        return;
    }

    // In a real application, you'd compare the logged-in user's wallet with the land owner's wallet
    // For this mock, we'll assume the logged-in user is the owner if their email matches a mock owner.
    // This needs to be replaced with actual wallet address comparison.
    if (currentUserEmail !== 'john.doe@example.com' && currentLandOwner !== 'John Smith') { // Example check
        showNotification('You can only transfer land you own.', 'error');
        return;
    }
    
    const transferLandModal = document.getElementById('transferLandModal');
    if (transferLandModal) {
        transferLandModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

function closeTransferLandModalFunc() {
    const transferLandModal = document.getElementById('transferLandModal');
    if (transferLandModal) {
        transferLandModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        const transferLandForm = document.getElementById('transferLandForm');
        if (transferLandForm) {
            transferLandForm.reset();
        }
    }
}

async function handleTransferLand(e) {
    e.preventDefault();
    
    const recipientWalletAddress = document.getElementById('recipientWalletAddress').value;
    const transferRemarks = document.getElementById('transferRemarks').value;
    const landId = localStorage.getItem('selectedLandId');

    if (!recipientWalletAddress) {
        showNotification('Please enter the recipients wallet address.', 'error');
        return;
    }

    // Get the current land details to get the owner's wallet and tokenId
    const landResponse = await makeApiRequest(`http://localhost:8081/api/land/details/${landId}`, 'GET');
    if (!landResponse.success) {
        showNotification('Could not retrieve land details for transfer.', 'error');
        return;
    }
    const land = landResponse.landDetails;
    const currentOwnerWallet = land.currentOwner; // Assuming currentOwner sis the wallet address
    const tokenId = land.tokenId;

    try {
        const transferData = {
            from: currentOwnerWallet,
            to: recipientWalletAddress,
            tokenId: tokenId,
            remarks: transferRemarks
        };

        const response = await makeApiRequest(`http://localhost:8081/api/land/${land.surveyNumber}/transfer/initiate`, 'POST', transferData);

        if (response.success) {
            showNotification('Transfer initiated successfully! Awaiting confirmation.', 'success');
            closeTransferLandModalFunc();
            // Optionally, refresh land details after a short delay to reflect pending transfer status
            setTimeout(() => {
                initializeLandDetails(parseInt(landId));
            }, 3000); 
        } else {
            showNotification(`Transfer initiation failed: ${response.error}`, 'error');
        }

    } catch (error) {
        console.error('Transfer failed:', error);
        showNotification('Land transfer failed. Please try again.', 'error');
    }
}

// Function to show/hide transfer button based on ownership
function updateTransferButtonVisibility(land) {
    const transferLandBtn = document.getElementById('transferLandBtn');
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const currentUserWallet = localStorage.getItem('userWalletAddress'); // Assuming user's wallet is stored here

    if (transferLandBtn && isLoggedIn && land && land.currentOwner) {
        if (currentUserWallet && land.currentOwner.toLowerCase() === currentUserWallet.toLowerCase()) {
            transferLandBtn.style.display = 'block';
        } else {
            transferLandBtn.style.display = 'none';
        }
    } else if (transferLandBtn) {
        transferLandBtn.style.display = 'none';
    }
}

// Call updateTransferButtonVisibility after land details are populated
function populateLandDetails(land) {
    // Update page title and header
    document.title = `${land.surveyNumber} - OpenAcres`;
    document.getElementById('landTitle').textContent = `${land.surveyNumber} - ${land.location}`;
    
    // Update status badge
    const statusBadge = document.getElementById('landStatus');
    if (statusBadge) {
        statusBadge.innerHTML = `
            <span class="status-badge ${land.status}">
                ${land.isDisputed ? 'Disputed' : 'Available'}
            </span>
        `;
    }
    
    // Update main image placeholder
    const mainImage = document.getElementById('mainImage');
    if (mainImage) {
        mainImage.innerHTML = `
            <i class="fas fa-image"></i>
            <span>Land Parcel Image</span>
        `;
    }
    
    // Generate image thumbnails
    loadImageThumbnails(land.images);
    
    // Populate property information
    document.getElementById('surveyNumber').textContent = land.surveyNumber;
    document.getElementById('location').textContent = land.location;
    document.getElementById('area').textContent = land.area;
    document.getElementById('marketValue').textContent = land.marketValue;
    document.getElementById('owner').textContent = land.owner;
    document.getElementById('registrationDate').textContent = dataUtils.formatDate(land.registrationDate);
    
    // Update description
    document.getElementById('landDescription').textContent = land.description;
    
    // Update coordinates
    document.getElementById('coordinates').textContent = land.coordinates;
    
    // Initialize map placeholder
    initializeMapPlaceholder(land.coordinates);

    updateTransferButtonVisibility(land); // Add this line
}

// Ensure this is called when the page loads and land details are available
document.addEventListener('DOMContentLoaded', function() {
    const landId = localStorage.getItem('selectedLandId');
    if (landId) {
        const land = dataUtils.getLandById(parseInt(landId));
        if (land) {
            populateLandDetails(land); // This will now call updateTransferButtonVisibility
        }
    }
});



function openContactModal() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    
    if (!isLoggedIn) {
        showNotification('Please login to contact owner.', 'info');
        return;
    }
    
    const contactModal = document.getElementById('contactModal');
    if (contactModal) {
        contactModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

function closeContactOwnerModal() {
    const contactModal = document.getElementById('contactModal');
    if (contactModal) {
        contactModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        
        // Reset form
        const contactForm = document.getElementById('contactOwnerForm');
        if (contactForm) {
            contactForm.reset();
        }
    }
}

function handleContactOwner(e) {
    e.preventDefault();
    
    const senderName = document.getElementById('senderName').value;
    const senderEmail = document.getElementById('senderEmail').value;
    const messageSubject = document.getElementById('messageSubject').value;
    const messageBody = document.getElementById('messageBody').value;
    
    // Validation
    if (!senderName || !senderEmail || !messageSubject || !messageBody) {
        showNotification('Please fill all fields.', 'error');
        return;
    }
    
    // Email validation
    const emailRegex = /^[^
@]+@[^
@]+\.[^
@]+$/;
    if (!emailRegex.test(senderEmail)) {
        showNotification('Please enter a valid email.', 'error');
        return;
    }
    
    // Simulate message sending
    showNotification('Message sent to owner.', 'success');
    closeContactOwnerModal();
    
    // In a real application, this would send an API request
    console.log('Contact message:', {
        senderName,
        senderEmail,
        messageSubject,
        messageBody,
        landId: localStorage.getItem('selectedLandId')
    });
}

function saveToFavorites() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    
    if (!isLoggedIn) {
        showNotification('Please login to save favorites.', 'info');
        return;
    }
    
    const landId = localStorage.getItem('selectedLandId');
    let favorites = JSON.parse(localStorage.getItem('favoriteLands') || '[]');
    
    if (favorites.includes(landId)) {
        showNotification('Land already in favorites.', 'info');
        return;
    }
    
    favorites.push(landId);
    localStorage.setItem('favoriteLands', JSON.stringify(favorites));
    
    showNotification('Land added to favorites.', 'success');
    
    // Update button text
    const saveBtn = document.getElementById('saveToFavoritesBtn');
    if (saveBtn) {
        saveBtn.innerHTML = `<i class="fas fa-heart" style="color: red;"></i> Saved`;
        saveBtn.disabled = true;
    }
}

function shareLand() {
    const landId = localStorage.getItem('selectedLandId');
    const land = dataUtils.getLandById(parseInt(landId));
    
    if (!land) return;
    
    // Create shareable URL
    const shareUrl = `${window.location.origin}/land-details.html?id=${landId}`;
    const shareText = `Check out this land parcel: ${land.surveyNumber} in ${land.location}`;
    
    // Check if Web Share API is supported
    if (navigator.share) {
        navigator.share({
            title: `${land.surveyNumber} - OpenAcres`,
            text: shareText,
            url: shareUrl
        }).then(() => {
            showNotification('Land shared successfully!', 'success');
        }).catch((error) => {
            console.log('Error sharing:', error);
            fallbackShare(shareUrl, shareText);
        });
    } else {
        fallbackShare(shareUrl, shareText);
    }
}

function fallbackShare(shareUrl, shareText) {
    // Fallback: Copy to clipboard
    if (navigator.clipboard) {
        const textToCopy = `${shareText}\n${shareUrl}`;
        navigator.clipboard.writeText(textToCopy).then(() => {
            showNotification('Share link copied!', 'success');
        }).catch(() => {
            showNotification('Unable to copy link.', 'info');
        });
    } else {
        showNotification('Sharing not supported.', 'info');
    }
}

// Check if user has favorited this land on page load
function checkFavoriteStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (!isLoggedIn) return;
    
    const landId = localStorage.getItem('selectedLandId');
    const favorites = JSON.parse(localStorage.getItem('favoriteLands') || '[]');
    
    if (favorites.includes(landId)) {
        const saveBtn = document.getElementById('saveToFavoritesBtn');
        if (saveBtn) {
            saveBtn.innerHTML = `<i class="fas fa-heart" style="color: red;"></i> Saved`;
            saveBtn.disabled = true;
        }
    }
}

// Call checkFavoriteStatus after page loads
setTimeout(checkFavoriteStatus, 100);

// Utility function to show notifications (same as in other files)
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
            .empty-state-small {
                text-align: center;
                padding: 1rem;
                color: var(--medium-gray);
                font-style: italic;
            }
            .document-info {
                display: flex;
                flex-direction: column;
            }
            .document-name {
                font-weight: 600;
                color: var(--neutral-charcoal);
            }
            .document-date {
                font-size: 0.8rem;
                color: var(--medium-gray);
            }
            .timeline-details {
                font-size: 0.9rem;
                color: var(--medium-gray);
                margin-top: 0.25rem;
            }
            .dispute-detail {
                margin-bottom: 0.75rem;
                padding: 0.5rem;
                background-color: rgba(220, 53, 69, 0.05);
                border-radius: 4px;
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
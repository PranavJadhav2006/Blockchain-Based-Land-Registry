// Dashboard JavaScript for OpenAcres platform
console.log('dashboard.js loaded.');
let dashboardInitialized = false;
document.addEventListener('DOMContentLoaded', function() {
    if (dashboardInitialized) return;
    dashboardInitialized = true;
    console.log('DOMContentLoaded event fired.');
    // Check if user is logged in
    if (!isUserLoggedIn()) {
    window.location.href = 'index.html';
} else {
    const name = localStorage.getItem('userName') || 'User';
    const email = localStorage.getItem('userEmail') || 'user@example.com';

    document.getElementById('userName').textContent = name;
    document.getElementById('userEmail').textContent = email;
}
    
    // Initialize dashboard
    initializeDashboard();
});

function isUserLoggedIn() {
    return localStorage.getItem('isLoggedIn') === 'true';
}

async function initializeDashboard() {
    // Load user data
    await loadUserProfile();
    
    // Initialize sidebar navigation
    initializeSidebarNavigation();
    
    // Load initial section (profile)
    showSection('profile');
    
    // Initialize event listeners
    initializeEventListeners();
    
    // Update notification badge
    updateNotificationBadge();
}



function initializeSidebarNavigation() {
    const menuItems = document.querySelectorAll('.menu-item');
    
    menuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active class from all items
            menuItems.forEach(mi => mi.classList.remove('active'));
            
            // Add active class to clicked item
            item.classList.add('active');
            
            // Show corresponding section
            const sectionId = item.getAttribute('data-section');
            showSection(sectionId);
        });
    });
}

function showSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.dashboard-section');
    sections.forEach(section => section.classList.remove('active'));
    
    // Show selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        
        // Load section-specific data
        loadSectionData(sectionId);
    }
}

async function loadTransferForm() {
    console.log('loadTransferForm called');
    const userId = localStorage.getItem('walletAddress');
    const transferLandSelect = document.getElementById('transferLandSelect');

    if (!transferLandSelect) return;

    // Clear previous options
    transferLandSelect.innerHTML = '<option value="">Choose a land parcel</option>';

    if (!userId) {
        showNotification('User not logged in. Cannot load lands for transfer.', 'info');
        return;
    }

    try {
        const response = await makeApiRequest(`http://localhost:8081/api/land?owner=${userId}`, 'GET');
        if (response.success && response.lands) {
            const userLands = response.lands;
            if (userLands.length === 0) {
                showNotification('You have no lands to transfer.', 'info');
            } else {
                userLands.forEach(land => {
                    const option = document.createElement('option');
                    option.value = land.surveyNumber; // Use surveyNumber as the value
                    option.textContent = `${land.surveyNumber} - ${land.location}`; // Display surveyNumber and location
                    transferLandSelect.appendChild(option);
                });
            }
        } else {
            showNotification(`Failed to load lands for transfer: ${response.error || 'Unknown error'}`, 'error');
        }
    } catch (error) {
        console.error('Error loading lands for transfer:', error);
        showNotification('Failed to load lands for transfer. Please try again.', 'error');
    }
}

function loadSectionData(sectionId) {
    switch(sectionId) {
        case 'profile':
            loadUserProfile();
            break;
        case 'lands':
            loadUserLands();
            break;
        case 'transactions':
            loadTransactions();
            break;
        case 'transfer':
            loadTransferForm();
            break;
        case 'activities':
            loadActivities();
            break;
        case 'notifications':
            loadNotifications();
            break;
    }
}

async function loadUserProfile() {
    const userName = localStorage.getItem('userName') || 'N/A';
    const userEmail = localStorage.getItem('userEmail') || 'N/A';
    // Assuming phone, address, registrationDate, and totalLands are not directly available in localStorage
    // and would require a dedicated user profile API endpoint.
    // For now, we'll use placeholders or leave them blank.

    document.getElementById('userName').textContent = userName;
    document.getElementById('userEmail').textContent = userEmail;
    document.getElementById('userPhone').textContent = 'N/A'; // Placeholder
    document.getElementById('userAddress').textContent = 'N/A'; // Placeholder
    document.getElementById('registrationDate').textContent = 'N/A'; // Placeholder
    document.getElementById('totalLands').textContent = '0 Properties'; // Placeholder
}

async function loadUserLands() {
    const walletAddress = localStorage.getItem('walletAddress');
    const landsGrid = document.getElementById('userLands');

    if (!landsGrid) return;
    landsGrid.innerHTML = ''; // Clear previous content

    if (!walletAddress) {
        landsGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-circle"></i>
                <h3>Error</h3>
                <p>User not logged in or wallet address not found.</p>
            </div>
        `;
        return;
    }

    try {
        const response = await makeApiRequest(`http://localhost:8081/api/land?owner=${walletAddress}`, 'GET');
        if (response.success && response.lands) {
            const userLands = response.lands;
            if (userLands.length === 0) {
                landsGrid.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-map"></i>
                        <h3>No Lands Found</h3>
                        <p>You don't own any land parcels yet.</p>
                    </div>
                `;
            } else {
                userLands.forEach(land => {
                    const landCard = createUserLandCard(land);
                    landsGrid.appendChild(landCard);
                });
            }
        } else {
            landsGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-exclamation-circle"></i>
                    <h3>Error Loading Lands</h3>
                    <p>${response.error || 'Failed to fetch your lands.'}</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading user lands:', error);
        landsGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-circle"></i>
                <h3>Network Error</h3>
                <p>Could not connect to the server to load lands.</p>
            </div>
        `;
    }
}

function createUserLandCard(land) {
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
                    <span class="status-badge ${land.status}">${land.isDisputed ? 'Disputed' : 'Available'}</span>
                </div>
            </div>
            <div class="land-details">
                <p><strong>Location:</strong> ${land.location}</p>
                <p><strong>Area:</strong> ${land.area}</p>
                <p><strong>Market Value:</strong> ${land.marketValue}</p>
                <p><strong>Registered:</strong> ${dataUtils.formatDate(land.registrationDate)}</p>
            </div>
            <div class="land-actions">
                <button class="view-btn" onclick="viewLandDetails('${land.id}')">
                    <i class="fas fa-eye"></i> View Details
                </button>
                <button class="edit-btn" onclick="editLand('${land.id}')">
                    <i class="fas fa-edit"></i> Edit
                </button>
            </div>
        </div>
    `;
    
    return card;
}

async function loadTransactions() {
    const userId = localStorage.getItem('walletAddress');
    const transactionsList = document.getElementById('transactionsList');
    
    if (!transactionsList) return;
    
    transactionsList.innerHTML = '';

    if (!userId) {
        transactionsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-circle"></i>
                <h3>Error</h3>
                <p>User not logged in or ID not found.</p>
            </div>
        `;
        return;
    }

    try {
        const response = await makeApiRequest(`http://localhost:8081/api/transfers?userId=${userId}`, 'GET');
        if (response.success && response.transactions) {
            const transactions = response.transactions;
            if (transactions.length === 0) {
                transactionsList.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-exchange-alt"></i>
                        <h3>No Transactions Found</h3>
                        <p>You haven't made any transactions yet.</p>
                    </div>
                `;
            } else {
                transactions.forEach(transaction => {
                    const transactionItem = createTransactionItem(transaction);
                    transactionsList.appendChild(transactionItem);
                });
            }
        } else {
            transactionsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-exclamation-circle"></i>
                    <h3>Error Loading Transactions</h3>
                    <p>${response.error || 'Failed to fetch your transactions.'}</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading transactions:', error);
        transactionsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-circle"></i>
                <h3>Network Error</h3>
                <p>Could not connect to the server to load transactions.</p>
            </div>
        `;
    }
}

async function loadActivities() {
    const userId = localStorage.getItem('walletAddress');
    const activitiesTimeline = document.getElementById('activitiesTimeline');
    
    if (!activitiesTimeline) return;
    
    activitiesTimeline.innerHTML = '';

    if (!userId) {
        activitiesTimeline.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-circle"></i>
                <h3>Error</h3>
                <p>User not logged in or ID not found.</p>
            </div>
        `;
        return;
    }

    try {
        const response = await makeApiRequest(`http://localhost:8081/api/users/${userId}/activities`, 'GET');
        if (response.success && response.activities) {
            const activities = response.activities;
            if (activities.length === 0) {
                activitiesTimeline.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-clock"></i>
                        <h3>No Activities Found</h3>
                        <p>Your account activities will appear here.</p>
                    </div>
                `;
            } else {
                activities.forEach(activity => {
                    const activityItem = createActivityItem(activity);
                    activitiesTimeline.appendChild(activityItem);
                });
            }
        } else {
            activitiesTimeline.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-exclamation-circle"></i>
                    <h3>Error Loading Activities</h3>
                    <p>${response.error || 'Failed to fetch your activities.'}</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading activities:', error);
        activitiesTimeline.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-circle"></i>
                <h3>Network Error</h3>
                <p>Could not connect to the server to load activities.</p>
            </div>
        `;
    }
}

async function loadNotifications() {
    const userId = localStorage.getItem('walletAddress');
    const notificationsList = document.getElementById('notificationsList');
    
    if (!notificationsList) return;
    
    notificationsList.innerHTML = '';

    if (!userId) {
        notificationsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-circle"></i>
                <h3>Error</h3>
                <p>User not logged in or ID not found.</p>
            </div>
        `;
        return;
    }

    try {
        const response = await makeApiRequest(`http://localhost:8081/api/notifications/user/${userId}`, 'GET');
        if (response.success && response.notifications) {
            const notifications = response.notifications;
            if (notifications.length === 0) {
                notificationsList.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-bell"></i>
                        <h3>No Notifications</h3>
                        <p>You're all caught up! New notifications will appear here.</p>
                    </div>
                `;
            } else {
                notifications.forEach(notification => {
                    const notificationItem = createNotificationItem(notification);
                    notificationsList.appendChild(notificationItem);
                });
            }
        } else {
            notificationsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-exclamation-circle"></i>
                    <h3>Error Loading Notifications</h3>
                    <p>${response.error || 'Failed to fetch your notifications.'}</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading notifications:', error);
        notificationsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-circle"></i>
                <h3>Network Error</h3>
                <p>Could not connect to the server to load notifications.</p>
            </div>
        `;
    }
}

async function updateNotificationBadge() {
    const badge = document.querySelector('.notification-badge');
    const userId = localStorage.getItem('walletAddress');

    if (!userId) {
        if (badge) badge.style.display = 'none';
        return;
    }

    try {
        const response = await makeApiRequest(`http://localhost:8081/api/notifications/user/${userId}/unread-count`, 'GET'); // Assuming this endpoint exists
        if (response.success && typeof response.count === 'number') {
            const unreadCount = response.count;
            if (badge) {
                if (unreadCount > 0) {
                    badge.textContent = unreadCount;
                    badge.style.display = 'inline-block';
                } else {
                    badge.style.display = 'none';
                }
            }
        } else {
            console.error('Failed to fetch unread notification count:', response.error);
            if (badge) badge.style.display = 'none';
        }
    } catch (error) {
        console.error('Error fetching unread notification count:', error);
        if (badge) badge.style.display = 'none';
    }
}

function initializeEventListeners() {
    console.log('Initializing event listeners...');

    const newOwnerEmailInput = document.getElementById('newOwnerEmail');
    if (newOwnerEmailInput) {
        newOwnerEmailInput.addEventListener('change', autofillWalletAddress);
    }

    // Transfer form submission
    const transferForm = document.getElementById('transferForm');
    if (transferForm) {
        console.log('transferForm element found. Attaching submit event listener.');
        transferForm.addEventListener('submit', handleTransferSubmission);
    } else {
        console.error('Error: transferForm element NOT found. Transfer functionality may not work.');
    }

    const initiateTransferBtn = document.querySelector('.submit-btn');
    if (initiateTransferBtn) {
        console.log('initiateTransferBtn element found. Attaching click event listener to directly call handleTransferSubmission.');
        initiateTransferBtn.addEventListener('click', handleTransferSubmission);
    } else {
        console.error('Error: initiateTransferBtn element NOT found.');
    }
    
    // Mark all notifications as read
    const markAllReadBtn = document.querySelector('.mark-all-read');
    if (markAllReadBtn) {
        markAllReadBtn.addEventListener('click', async () => {
            const userId = localStorage.getItem('walletAddress');
            if (userId) {
                try {
                    const response = await makeApiRequest(`http://localhost:8081/api/notifications/user/${userId}/mark-all-read`, 'POST');
                    if (response.success) {
                        loadNotifications();
                        updateNotificationBadge();
                        showNotification('All notifications marked as read.', 'success');
                    } else {
                        showNotification(`Failed to mark all as read: ${response.error}`, 'error');
                    }
                } catch (error) {
                    console.error('Error marking all notifications as read:', error);
                    showNotification('Failed to mark all notifications as read. Please try again.', 'error');
                }
            } else {
                showNotification('User not logged in.', 'info');
            }
        });
    }
    
    // Edit profile button
    const editProfileBtn = document.getElementById('editProfileBtn');
    const editProfileForm = document.getElementById('edit-btn');
    const saveProfileBtn = document.getElementById('saveProfileBtn');

    if (editProfileBtn && editProfileForm && saveProfileBtn) {
    editProfileBtn.addEventListener('click', () => {
        const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
        if (loggedInUser) {
            // Pre-fill the form with existing values
            document.getElementById('profileName').value = loggedInUser.name || '';
            document.getElementById('profileEmail').value = loggedInUser.email || '';
            document.getElementById('profilePhone').value = loggedInUser.phone || '';

            // Show the edit profile form as a popup/modal
            editProfileForm.style.display = 'block';
            editProfileForm.scrollIntoView({ behavior: 'smooth' });
        } else {
            alert('Please log in to edit your profile.');
        }
    });

    saveProfileBtn.addEventListener('click', async () => {
        const name = document.getElementById('profileName').value;
        const email = document.getElementById('profileEmail').value;
        const phone = document.getElementById('profilePhone').value;
        const userId = localStorage.getItem('walletAddress');

        if (!userId) {
            showNotification('User not logged in.', 'error');
            return;
        }

        try {
            const updatedUser = { name, email, phone };
            const response = await makeApiRequest(`/api/users/${userId}`, 'PUT', updatedUser); // Assuming PUT endpoint for user update

            if (response.success) {
                localStorage.setItem('loggedInUser', JSON.stringify(response.user)); // Update localStorage with fresh data
                // Update UI
                document.getElementById('userName').textContent = response.user.name;
                document.getElementById('userEmail').textContent = response.user.email;
                document.getElementById('userPhone').textContent = response.user.phone;
                showNotification('Profile updated successfully!', 'success');
                editProfileForm.style.display = 'none';
            } else {
                showNotification(`Profile update failed: ${response.error}`, 'error');
            }
        } catch (error) {
            console.error('Error updating profile:', error);
            showNotification('Failed to update profile. Please try again.', 'error');
        }
    });
}
}


    

    
    // Transaction filter
    // const transactionFilter = document.getElementById('transactionFilter');
    // if (transactionFilter) {
    //     transactionFilter.addEventListener('change', filterTransactions);
    // }


async function handleTransferSubmission(e) {
    console.log('handleTransferSubmission: Function started.');
    e.preventDefault();
    console.log('handleTransferSubmission: Function entered.');

    const landId = document.getElementById('transferLandSelect').value;
    const newOwnerWalletAddress = document.getElementById('newOwnerWalletAddress').value;
    const reason = document.getElementById('transferReason').value;
    const notes = document.getElementById('transferNotes').value;

    console.log('handleTransferSubmission: Form values collected:', { landId, newOwnerWalletAddress, reason, notes });

    // Validation
    if (!landId || !reason || !newOwnerWalletAddress) {
        showNotification('Please fill in all required fields.', 'error');
        console.log('handleTransferSubmission: Validation failed: Missing required fields.');
        return;
    }

    // Fetch land details to get surveyNumber and current owner's wallet
    try {
        console.log(`handleTransferSubmission: Fetching land details for landId: ${landId}`);
        const landResponse = await makeApiRequest(`http://localhost:8081/api/land/${landId}`, 'GET');
        console.log('handleTransferSubmission: Land details response:', landResponse);

        if (!landResponse.success) {
            showNotification('Could not retrieve land details for transfer.', 'error');
            console.error('handleTransferSubmission: Failed to retrieve land details:', landResponse.error);
            return;
        }
        const land = landResponse.landDetails;

        if (land.hasDispute) {
            showNotification('Cannot transfer land with an active dispute.', 'error');
            console.warn('handleTransferSubmission: Land has an active dispute.');
            return;
        }

        const currentOwnerWallet = land.ownerWallet; // Corrected: use land.ownerWallet
        const surveyNumber = land.surveyNumber;

        console.log('handleTransferSubmission: Land details retrieved:', { land, currentOwnerWallet, surveyNumber });

       const transferData = {
        landId: landId,
        landTitle: land.surveyNumber,
        fromUserId: localStorage.getItem('walletAddress'),
        fromUserEmail: localStorage.getItem('userEmail'),
        toUserId: newOwnerWalletAddress,
        toUserEmail: document.getElementById('newOwnerEmail').value, // Add this
        type: reason,
        notes: notes
};

        console.log('handleTransferSubmission: Transfer data prepared:', transferData);

        console.log('handleTransferSubmission: Making API request to /api/transactions');
        const response = await makeApiRequest(`http://localhost:8081/api/transactions`, 'POST', transferData);
        console.log('handleTransferSubmission: Transfer API response:', response);

        if (response.id) {
            showNotification('Transfer initiated successfully! The recipient will be notified.', 'success');
            // Reset form
            document.getElementById('transferForm').reset();
            // Refresh lands and activities
            loadUserLands();
            loadActivities();
            loadTransactions();
        } else {
            const errorMessage = response.message || response.error || 'Please check the details and try again.';
            showNotification(`Transfer initiation failed: ${errorMessage}`, 'error');
            console.error('handleTransferSubmission: Transfer initiation failed:', response.message || response.error || 'No specific error message from backend.');
        }

    } catch (error) {
        console.error('handleTransferSubmission: Transfer failed due to an exception:', error.stack || error);
        showNotification('Land transfer failed. Please try again.', 'error');
    }
}

async function filterTransactions() {
    const filterValue = document.getElementById('transactionFilter').value;
    const userId = localStorage.getItem('walletAddress');
    const transactionsList = document.getElementById('transactionsList');

    if (!userId) {
        showNotification('User not logged in.', 'info');
        return;
    }

    try {
        let url = `http://localhost:8000/api/transactions/user/${userId}`;
        if (filterValue !== 'all') {
            url += `?type=${filterValue}`;
        }
        const response = await makeApiRequest(url, 'GET');

        if (response.success && response.transactions) {
            const transactions = response.transactions;
            transactionsList.innerHTML = '';
            if (transactions.length === 0) {
                transactionsList.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-exchange-alt"></i>
                        <h3>No Transactions Found</h3>
                        <p>No transactions match your filter.</p>
                    </div>
                `;
            } else {
                transactions.forEach(transaction => {
                    const transactionItem = createTransactionItem(transaction);
                    transactionsList.appendChild(transactionItem);
                });
            }
        } else {
            showNotification(`Failed to filter transactions: ${response.error}`, 'error');
        }
    } catch (error) {
        console.error('Error filtering transactions:', error);
        showNotification('Failed to filter transactions. Please try again.', 'error');
    }
}

function viewLandDetails(landId) {
    localStorage.setItem('selectedLandId', landId);
    window.location.href = 'land-details.html';
}

function editLand(landId) {
    showNotification('Land editing feature coming soon!', 'info');
}

function showEditProfileModal() {
    showNotification('Profile editing feature coming soon!', 'info');
}

function showRegisterLandModal() {
    showNotification('Land registration feature coming soon!', 'info');
}

// Utility function to show notifications (same as in main.js)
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
            .empty-state {
                text-align: center;
                padding: 3rem;
                color: var(--medium-gray);
            }
            .empty-state i {
                font-size: 4rem;
                margin-bottom: 1rem;
                color: var(--primary-olive);
            }
            .empty-state h3 {
                color: var(--neutral-charcoal);
                margin-bottom: 0.5rem;
            }
            .status-success { color: #28A745; }
            .status-warning { color: #FFC107; }
            .status-danger { color: #DC3545; }
            .unread-indicator {
                position: absolute;
                top: 1rem;
                right: 1rem;
                width: 8px;
                height: 8px;
                background-color: var(--accent-rust);
                border-radius: 50%;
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

// // Edit Profile Toggle Logic
// const editBtn = document.getElementById('editProfileBtn');
// const editForm = document.getElementById('editProfileForm');
// const saveBtn = document.getElementById('saveProfileBtn');
// const nameField = document.getElementById('profileName');
// const emailField = document.getElementById('profileEmail');
// const phoneField = document.getElementById('profilePhone');

// // Load existing data from localStorage (mocked user)
// function loadProfileData() {
//     const user = JSON.parse(localStorage.getItem('loggedInUser'));
//     if (user) {
//         nameField.value = user.name || '';
//         emailField.value = user.email || '';
//         phoneField.value = user.phone || '';
//     }
// }

// // Show form when "Edit Profile" is clicked
// if (editBtn && editForm) {
//     editBtn.addEventListener('click', () => {
//         editForm.style.display = 'block';
//         loadProfileData();
//     });
// }

// // Save changes
// if (saveBtn) {
//     saveBtn.addEventListener('click', () => {
//         const updatedUser = {
//             name: nameField.value.trim(),
//             email: emailField.value.trim(),
//             phone: phoneField.value.trim()
//         };

//         // Save back to localStorage (simulate server update)
//         localStorage.setItem('loggedInUser', JSON.stringify(updatedUser));
//         alert('Profile updated successfully!');
//         editForm.style.display = 'none';
//     });
// }

async function autofillWalletAddress(e) {
    const email = e.target.value;
    if (!email) return;

    try {
        const response = await makeApiRequest(`http://localhost:8081/api/users/wallet-by-email?email=${email}`, 'GET');
        if (response) {
            document.getElementById('newOwnerWalletAddress').value = response;
        } else {
            showNotification('Could not find a user with that email.', 'error');
        }
    } catch (error) {
        console.error('Error fetching wallet address:', error);
        showNotification('An error occurred while fetching the wallet address.', 'error');
    }
}

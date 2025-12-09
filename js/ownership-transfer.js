const API_BASE_URL = 'http://localhost:8081/api'; // Declared in global scope

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOMContentLoaded fired');
    // Declare variables at the top of the scope
    const transferRequestsTableBody = document.getElementById('transferRequestsTableBody');
    const requestCountSpan = document.getElementById('requestCount');

    // Initialize transfers table (for Transfer History tab)
    loadTransfers();

    // Check if the Transfer Requests tab is initially active and load data
    const requestsTabButton = document.getElementById('requests-tab');
    console.log('requestsTabButton (before check):', requestsTabButton); // Added log
    if (requestsTabButton) { // Simplified check
        console.log('requestsTabButton.classList:', requestsTabButton.classList); // Added log
        if (requestsTabButton.classList.contains('active')) {
            console.log('Calling fetchPendingTransferRequests from DOMContentLoaded');
            fetchPendingTransferRequests();
        }
    }

    // Form submission handlers
    document.getElementById('initiateTransferForm')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const data = Object.fromEntries(formData.entries());

        const responseArea = document.getElementById('initiateTransferResponse');
        responseArea.textContent = 'Initiating transfer...';
        responseArea.className = 'response-area alert alert-info';

        try {
            // 1. Get Land ID from Survey Number
            const landResponse = await fetch(`${API_BASE_URL}/lands/survey/${data.surveyNumber}`);
            if (!landResponse.ok) {
                throw new Error(`Land not found with survey number: ${data.surveyNumber}`);
            }
            const land = await landResponse.json();
            const landId = land.id; // Get the actual land ID

            // 2. Construct TransactionDTO
            const transactionDTO = {
                landId: landId,
                fromUserId: data.currentOwner,
                toUserId: data.newOwner,
                type: 'TRANSFER', // Assuming a default type for transfer initiation
                notes: data.reason,
                // status will be set by backend to PENDING
            };

            // 3. Submit to TransactionController
            const response = await fetch(`${API_BASE_URL}/transactions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(transactionDTO),
            });

            const result = await response.json();

            if (response.ok) {
                responseArea.textContent = `Transfer initiated successfully for land ${land.surveyNumber}. Transaction ID: ${result.id}`;
                responseArea.className = 'response-area alert alert-success';
                this.reset();
                // Optionally refresh pending requests if on that tab
                // fetchPendingTransferRequests();
            } else {
                throw new Error(result.message || 'An unknown error occurred.');
            }
        } catch (error) {
            console.error('Error initiating transfer:', error);
            responseArea.textContent = `Failed to initiate transfer: ${error.message}`;
            responseArea.className = 'response-area alert alert-danger';
        }
    });

    document.getElementById('confirmTransferForm')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const data = Object.fromEntries(formData.entries());

        const body = {
            fromWallet: data.currentOwner,
            toWallet: data.newOwner,
            remarks: "" // Remarks are not needed for confirmation
        };

        const responseArea = document.getElementById('confirmTransferResponse');
        responseArea.textContent = 'Confirming transfer...';
        responseArea.className = 'response-area alert alert-info';

        try {
            const response = await fetch(`http://localhost:8081/api/land/${data.surveyNumber}/transfer/confirm`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(body),
            });

            const result = await response.json();

            if (response.ok) {
                responseArea.textContent = `Transfer confirmed successfully for survey number ${result.surveyNumber}! The new owner is ${result.toWallet}.`;
                responseArea.className = 'response-area alert alert-success';
                loadTransfers(); // Refresh the history table
                this.reset();
            } else {
                throw new Error(result.message || 'An unknown error occurred.');
            }
        } catch (error) {
            console.error('Error confirming transfer:', error);
            responseArea.textContent = `Failed to confirm transfer: ${error.message}`;
            responseArea.className = 'response-area alert alert-danger';
        }
    });

    document.getElementById('uploadDocumentForm')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const surveyNumber = formData.get('surveyNumber');
        const responseArea = document.getElementById('uploadDocumentResponse');

        responseArea.textContent = 'Uploading document...';
        responseArea.className = 'response-area alert alert-info';

        try {
            const response = await fetch(`http://localhost:8081/api/land/${surveyNumber}/documents`, {
                method: 'POST',
                body: formData,
            });

            const result = await response.json();

            if (response.ok) {
                responseArea.textContent = 'Document uploaded successfully!';
                responseArea.className = 'response-area alert alert-success';
                this.reset();
            } else {
                throw new Error(result.message || 'An unknown error occurred.');
            }
        } catch (error) {
            console.error('Error uploading document:', error);
            responseArea.textContent = `Failed to upload document: ${error.message}`;
            responseArea.className = 'response-area alert alert-danger';
        }
    });

    // View transfer details button handler
    document.addEventListener('click', function(e) {
        let targetButton = e.target;
        // Traverse up the DOM to find the button if a child element was clicked
        while (targetButton && !targetButton.classList.contains('view-details-btn') && targetButton !== document.body) {
            targetButton = targetButton.parentNode;
        }

        if (targetButton && targetButton.classList.contains('view-details-btn')) {
            const landId = targetButton.getAttribute('data-id');
            viewTransferDetails(landId);
        }
    });

    // NEW: Logic for Transfer Requests Tab
    // requestsTabButton is already declared above, so no 'const' here
    if (requestsTabButton) {
        requestsTabButton.addEventListener('shown.bs.tab', function (event) {
            fetchPendingTransferRequests();
        });
    }

    // These variables are declared at the top of the DOMContentLoaded scope
    // const transferRequestsTableBody = document.getElementById('transferRequestsTableBody'); // Removed 'const'
    // const requestCountSpan = document.getElementById('requestCount'); // Removed 'const'

    // const API_BASE_URL = 'http://localhost:8081/api'; // Removed 'const'

    console.log('Defining fetchPendingTransferRequests function...'); // New log
    async function fetchPendingTransferRequests() {
        try {
            console.log('Starting fetch for pending transfers...'); // This line is not being reached
            const response = await fetch(`${API_BASE_URL}/lands/pending-transfers`);
            
            if (response.status === 204) {
                displayTransferRequests([]); // No content, so display empty list
                return;
            }

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const lands = await response.json(); // Backend returns List<LandDTO> directly
            displayTransferRequests(lands);
        } catch (error) {
            console.error('Error fetching pending transfer requests:', error);
            if (transferRequestsTableBody) {
                // Adjusted colspan to 7 as per previous change
                transferRequestsTableBody.innerHTML = `<tr><td colspan="7" class="text-center text-danger">Error loading requests: ${error.message}</td></tr>`;
            }
            if (requestCountSpan) {
                requestCountSpan.textContent = 'Error';
            }
        }
    }

    function displayTransferRequests(lands) {
        if (!transferRequestsTableBody) return;

        transferRequestsTableBody.innerHTML = ''; // Clear existing rows
        let pendingRequestsCount = 0;

        if (lands.length === 0) {
            transferRequestsTableBody.innerHTML = `<tr><td colspan="7" class="text-center">No pending transfer requests found.</td></tr>`;
            if (requestCountSpan) {
                requestCountSpan.textContent = '0 requests';
            }
            return;
        }

        lands.forEach(land => {
            // Find the pending transaction within the land's transactionHistory
            const pendingTransaction = land.transactionHistory.find(tx => tx.status === 'PENDING');

            if (pendingTransaction) {
                pendingRequestsCount++;
                const row = transferRequestsTableBody.insertRow();
                row.innerHTML = `
                    <td>${land.id || 'N/A'}</td> <!-- Land ID -->
                    <td>${land.surveyNumber || 'N/A'}</td>
                    <td>${pendingTransaction.fromUserEmail || pendingTransaction.fromUserId || 'N/A'}</td>
                    <td>${pendingTransaction.toUserEmail || pendingTransaction.toUserId || 'N/A'}</td>
                    <td><span class="badge bg-warning">${pendingTransaction.status || 'N/A'}</span></td>
                    <td>${formatDateTime(pendingTransaction.transactionDate) || 'N/A'}</td>
                    <td>
                        <button class="btn btn-sm btn-info view-details-btn" data-id="${land.id}">Review</button>
                    </td>
                `;
            }
        });

        if (pendingRequestsCount === 0) {
            transferRequestsTableBody.innerHTML = `<tr><td colspan="7" class="text-center">No pending transfer requests found.</td></tr>`;
        }

        if (requestCountSpan) {
            requestCountSpan.textContent = `${pendingRequestsCount} requests`;
        }
    }
});

async function loadTransfers(page = 1, pageSize = 10, filters = {}) {
    try {
        const response = await fetch(`http://localhost:8081/api/transfers`);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Failed to load transfers.');
        }

        const transfers = result;
        const totalTransfers = transfers.length;

        // Update UI
        const tableBody = document.getElementById('transferTableBody');
        if (tableBody) {
            tableBody.innerHTML = transfers.map(transfer => `
                <tr>
                    <td>${transfer.surveyNumber}</td>
                    <td>${transfer.fromWallet}</td>
                    <td>${transfer.toWallet}</td>
                    <td>${transfer.status}</td>
                    <td>${formatDateTime(transfer.initiatedAt)}</td>
                    <td>${formatDateTime(transfer.confirmedAt)}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-primary view-transfer-btn" data-id="${transfer.surveyNumber}">
                            <i class="fas fa-eye"></i> View
                        </button>
                    </td>
                </tr>
            `).join('');

            document.getElementById('transferCount').textContent =
                `Showing ${1 + (page-1)*pageSize}-${Math.min(page*pageSize, totalTransfers)} of ${totalTransfers} transfers`;

            // Update pagination
            const paginationElement = document.querySelector('#transferTabsContent .pagination');
            if (paginationElement) {
                updatePagination(paginationElement, page, Math.ceil(totalTransfers / pageSize), (newPage) => {
                    loadTransfers(newPage, pageSize, filters);
                });
            }
        }
    } catch (error) {
        console.error('Error loading transfers:', error);
    }
}

async function viewTransferDetails(landId) {
    // Redirect to land-details.html with landId as a query parameter
    window.location.href = `land-details.html?landId=${landId}`;
}

// Utility functions
function showAlert(message, type = 'info') {
    // A more robust implementation could create a dismissible alert element
    console.log(`[${type.toUpperCase()}] ${message}`);
}

function formatDate(dateString) {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatDateTime(dateString) {
    if (!dateString) return '';
    return new Date(dateString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
    });
}

function updatePagination(paginationElement, currentPage, totalPages, onPageClick) {
    if (!paginationElement) return;
    let paginationHtml = '';

    // Previous button
    paginationHtml += `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}>
        <a class="page-link" href="#" data-page="${currentPage - 1}">Previous</a>
    </li>`;

    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        paginationHtml += `<li class="page-item ${i === currentPage ? 'active' : ''}>
            <a class="page-link" href="#" data-page="${i}">${i}</a>
        </li>`;
    }

    // Next button
    paginationHtml += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}>
        <a class="page-link" href="#" data-page="${currentPage + 1}">Next</a>
    </li>`;

    paginationElement.innerHTML = paginationHtml;

    // Add event listeners
    paginationElement.querySelectorAll('.page-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = parseInt(e.target.getAttribute('data-page'));
            if (page) {
                onPageClick(page);
            }
        });
    });
}

// Placeholder for approveTransfer function
export async function approveTransfer(landId, transactionId) {
    console.log(`Approving transfer for Land ID: ${landId}, Transaction ID: ${transactionId}`);
    // Implement actual API call to approve the transfer
    try {
        const response = await fetch(`${API_BASE_URL}/transactions/${landId}/${transactionId}?status=APPROVED`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({}) // Empty body as status is now a query parameter
        });

        if (response.ok) {
            alert(`Transfer for Land ID ${landId} approved successfully!`);
            // Optionally refresh the land details page or pending requests list
            window.location.reload(); // Simple refresh for now
        } else {
            const errorMessage = await response.text(); // Read as text for error messages
            throw new Error(errorMessage || 'Failed to approve transfer.');
        }
    } catch (error) {
        console.error('Error approving transfer:', error);
        alert(`Error approving transfer: ${error.message}`);
    }
}

// Placeholder for rejectTransfer function
export async function rejectTransfer(landId, transactionId) {
    console.log(`Rejecting transfer for Land ID: ${landId}, Transaction ID: ${transactionId}`);
    // Implement actual API call to reject the transfer
    try {
        const response = await fetch(`${API_BASE_URL}/transactions/${landId}/${transactionId}?status=REJECTED`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({}) // Empty body as status is now a query parameter
        });

        if (response.ok) {
            alert(`Transfer for Land ID ${landId} rejected successfully!`);
            // Optionally refresh the land details page or pending requests list
            window.location.reload(); // Simple refresh for now
        } else {
            const errorMessage = await response.text(); // Read as text for error messages
            throw new Error(errorMessage || 'Failed to reject transfer.');
        }
    } catch (error) {
        console.error('Error rejecting transfer:', error);
        alert(`Error rejecting transfer: ${error.message}`);
    }
}
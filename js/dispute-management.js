import { api } from './api.js';
function showAlert(message, type) {
    const alertPlaceholder = document.getElementById('alertPlaceholder');
    if (alertPlaceholder) {
        const wrapper = document.createElement('div');
        wrapper.innerHTML = [
            `<div class="alert alert-${type} alert-dismissible" role="alert">`,
            `   <div>${message}</div>`,
            `   <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>`,
            `</div>`
        ].join('');
        alertPlaceholder.append(wrapper);
        setTimeout(() => wrapper.remove(), 5000); // Remove alert after 5 seconds
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const notificationsTab = document.getElementById('notifications-tab');
    if (notificationsTab) {
        notificationsTab.addEventListener('shown.bs.tab', function () {
            loadDisputeNotifications();
        });
    }

    // Initialize disputes tables
    loadActiveDisputes();
    loadResolvedDisputes();
    
    // Form submission handlers
    document.getElementById('flagDisputeForm')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        
        const surveyNumber = formData.get('surveyNumber');
        const reporterWallet = formData.get('reporterWallet');
        const caseReferenceNumber = formData.get('caseReferenceNumber');
        const reason = formData.get('reason');

        try {
            const flagResponse = await api.flagDispute({
                surveyNumber,
                reporterAddress: reporterWallet,
                caseReferenceNumber,
                reason
            });

            if (!flagResponse.ok) {
                const err = await flagResponse.json();
                throw new Error(err.message || 'Failed to flag dispute');
            }
            const data = await flagResponse.json();
            showAlert('Dispute flagged successfully!', 'success');
            document.getElementById('flagDisputeResponse').textContent =
                'Dispute flagged successfully!\n\n' +
                JSON.stringify(data, null, 2);
            loadActiveDisputes();
            this.reset();
        } catch (error) {
            console.error('Error flagging dispute:', error);
            showAlert('Error flagging dispute: ' + error.message, 'danger');
            document.getElementById('flagDisputeResponse').textContent =
                'Error flagging dispute: ' + error.message;
        }
    });
    
    document.getElementById('unflagDisputeForm')?.addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        
        const surveyNumber = formData.get('surveyNumber');

        api.unflagDispute(surveyNumber)
        .then(response => {
            if (!response.ok) {
                return response.json().then(err => {
                    throw new Error(err.message || 'Failed to unflag dispute');
                });
            }
            return response.json();
        })
        .then(data => {
            showAlert('Dispute resolved successfully!', 'success');
            document.getElementById('unflagDisputeResponse').textContent =
                'Dispute resolved successfully!\n\n' +
                JSON.stringify(data, null, 2);
            loadActiveDisputes();
            loadResolvedDisputes();
            this.reset();
        })
        .catch(error => {
            console.error('Error unflagging dispute:', error);
            showAlert('Error unflagging dispute: ' + error.message, 'danger');
            document.getElementById('unflagDisputeResponse').textContent =
                'Error unflagging dispute: ' + error.message;
        });
    });
    
    // View dispute details button handler
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('view-dispute-btn')) {
            const disputeId = e.target.getAttribute('data-id');
            viewDisputeDetails(disputeId);
        } else if (e.target.classList.contains('resolve-dispute-btn')) {
            const disputeId = e.target.getAttribute('data-id');
            const surveyNumber = e.target.getAttribute('data-survey');
            document.getElementById('resolveCaseId').value = disputeId;
            document.getElementById('resolveSurveyNumber').value = surveyNumber;
        } else if (e.target.classList.contains('autofill-dispute-btn')) {
            const surveyNumber = e.target.getAttribute('data-survey');
            const reporter = e.target.getAttribute('data-reporter');
            const caseId = e.target.getAttribute('data-case-id');

            document.querySelector('#flagDisputeForm input[name="surveyNumber"]').value = surveyNumber;
            document.querySelector('#flagDisputeForm input[name="reporterWallet"]').value = reporter;
            document.querySelector('#flagDisputeForm input[name="caseReferenceNumber"]').value = caseId;

            // Switch to the New Dispute tab
            const newDisputeTab = document.getElementById('new-tab');
            if (newDisputeTab) {
                const bsTab = new bootstrap.Tab(newDisputeTab);
                bsTab.show();
            }
        }
    });

    document.getElementById('resolveDisputeForm')?.addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const caseId = formData.get('caseId');

        const resolutionData = {
            resolution: formData.get('resolutionSummary')
        };

        api.resolveDispute(caseId, resolutionData)
        .then(response => {
            if (!response.ok) {
                return response.json().then(err => {
                    throw new Error(err.message || 'Failed to resolve dispute');
                });
            }
            return response.json();
        })
        .then(data => {
            showAlert('Dispute resolved successfully!', 'success');
            // Optionally update a response area or log success
            console.log('Dispute resolved:', data);
            loadActiveDisputes();
            loadResolvedDisputes();
            bootstrap.Modal.getInstance(document.getElementById('resolveDisputeModal')).hide();
            this.reset();
        })
        .catch(error => {
            console.error('Error resolving dispute:', error);
            showAlert('Error resolving dispute: ' + error.message, 'danger');
        });
    });
});

function loadActiveDisputes() {
    api.getActiveDisputes()
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load active disputes');
            }
            return response.json();
        })
        .then(data => {
            const activeDisputes = data.disputes; // Backend now returns a direct list

            const tableBody = document.getElementById('activeDisputeTableBody');
            if (tableBody) {
                tableBody.innerHTML = activeDisputes.map(dispute => `
                    <tr>
                        <td>${dispute.id}</td>
                        <td>${dispute.surveyNumber}</td>
                        <td>${dispute.reporterWallet}</td>
                        <td>${formatDate(dispute.raisedAt)}</td>
                        <td><span class="badge bg-${dispute.status === 'OPEN' ? 'warning' : 'info'}">${dispute.status}</span></td>
                        <td>
                            <button class="btn btn-sm btn-outline-primary view-dispute-btn" data-id="${dispute.id}">
                                <i class="fas fa-eye"></i> View
                            </button>
                            <button class="btn btn-sm btn-success resolve-dispute-btn" data-id="${dispute.id}" data-survey="${dispute.surveyNumber}" data-bs-toggle="modal" data-bs-target="#resolveDisputeModal">
                                <i class="fas fa-check"></i> Resolve
                            </button>
                        </td>
                    </tr>
                `).join('');

                document.getElementById('activeDisputeCount').textContent =
                    `${activeDisputes.length} active disputes`;

                // Pagination removed as backend no longer returns totalPages
                const paginationElement = document.querySelector('#activeDisputesPagination');
                if (paginationElement) {
                    paginationElement.innerHTML = ''; // Clear pagination
                }
            }
        })
        .catch(error => {
            console.error('Error loading active disputes:', error);
            showAlert('Error loading active disputes: ' + error.message, 'danger');
        });
}

function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

function loadResolvedDisputes() {
    api.getResolvedDisputes()
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load resolved disputes');
            }
            return response.json();
        })
        .then(data => {
            const resolvedDisputes = data.disputes; // Backend now returns a direct list

            const tableBody = document.getElementById('resolvedDisputeTableBody');
            if (tableBody) {
                tableBody.innerHTML = resolvedDisputes.map(dispute => `
                    <tr>
                        <td>${dispute.id}</td>
                        <td>${dispute.surveyNumber}</td>
                        <td><span class="badge bg-success">${dispute.status}</span></td>
                        <td>${formatDate(dispute.resolvedAt)}</td>
                        <td>
                            <button class="btn btn-sm btn-outline-primary view-dispute-btn" data-id="${dispute.id}">
                                <i class="fas fa-eye"></i> View
                            </button>
                        </td>
                    </tr>
                `).join('');

                document.getElementById('resolvedDisputeCount').textContent =
                    `${resolvedDisputes.length} resolved disputes`;

                // Pagination removed as backend no longer returns totalPages
                const paginationElement = document.querySelector('#resolvedDisputesPagination');
                if (paginationElement) {
                    paginationElement.innerHTML = ''; // Clear pagination
                }
            }
        })
        .catch(error => {
            console.error('Error loading resolved disputes:', error);
            showAlert('Error loading resolved disputes: ' + error.message, 'danger');
        });
}

function viewDisputeDetails(disputeId) {
    api.getDisputeDetails(disputeId)
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load dispute details');
            }
            return response.json();
        })
        .then(disputeDetails => {
            const modal = new bootstrap.Modal(document.getElementById('disputeDetailsModal'));
            const modalBody = document.getElementById('disputeDetailsContent');

            modalBody.innerHTML = `
                <div class="row">
                    <div class="col-md-6">
                        <h5>Dispute Information</h5>
                        <ul class="list-group list-group-flush mb-3">
                            <li class="list-group-item d-flex justify-content-between">
                                <span>Case ID:</span>
                                <strong>${disputeDetails.id}</strong>
                            </li>
                            <li class="list-group-item d-flex justify-content-between">
                                <span>Survey Number:</span>
                                <strong>${disputeDetails.surveyNumber}</strong>
                            </li>
                            <li class="list-group-item d-flex justify-content-between">
                                <span>Reporter Wallet:</span>
                                <strong>${disputeDetails.reporterWallet}</strong>
                            </li>
                            <li class="list-group-item d-flex justify-content-between">
                                <span>Case Reference:</span>
                                <strong>${disputeDetails.caseReferenceNumber}</strong>
                            </li>
                            <li class="list-group-item d-flex justify-content-between">
                                <span>Status:</span>
                                <span class="badge bg-${disputeDetails.status === 'OPEN' ? 'warning' : 'success'}">
                                    ${disputeDetails.status}
                                </span>
                            </li>
                            <li class="list-group-item d-flex justify-content-between">
                                <span>Reported Date:</span>
                                <strong>${formatDate(disputeDetails.raisedAt)}</strong>
                            </li>
                            ${disputeDetails.status === 'RESOLVED' ? `
                            <li class="list-group-item d-flex justify-content-between">
                                <span>Resolved Date:</span>
                                <strong>${formatDate(disputeDetails.resolvedAt)}</strong>
                            </li>
                            ` : ''}
                        </ul>
                        <h5>Reason for Dispute</h5>
                        <p>${disputeDetails.reason}</p>
                    </div>
                    <div class="col-md-6">
                        <h5>Supporting Documents</h5>
                        <ul class="list-group list-group-flush mb-3">
                            ${disputeDetails.supportingDocuments && disputeDetails.supportingDocuments.length > 0 ?
                                disputeDetails.supportingDocuments.map(doc => `
                                    <li class="list-group-item">${doc}</li>
                                `).join('')
                                : '<li class="list-group-item">No supporting documents provided.</li>'}
                        </ul>
                        ${disputeDetails.status === 'RESOLVED' && disputeDetails.resolution ? `
                        <h5>Resolution</h5>
                        <p>${disputeDetails.resolution}</p>
                        ` : ''}
                    </div>
                </div>
            `;
            modal.show();
        })
        .catch(error => {
            console.error('Error loading dispute details:', error);
            showAlert('Error loading dispute details: ' + error.message, 'danger');
        });
}

function loadDisputeNotifications() {
    const disputeNotificationsTbody = document.getElementById('dispute-notifications-tbody');

    api.getActiveDisputes()
        .then(response => {
            if (!response.ok) {
                console.error('HTTP error response:', response); // Added log
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('Dispute notifications data received:', data); // Added log
            if (data.success) {
                populateDisputeNotifications(data.disputes);
            } else {
                console.error('Failed to fetch dispute notifications:', data.error || 'Unknown error');
                showAlert('Failed to load dispute notifications: ' + (data.error || 'Unknown error'), 'danger');
            }
        })
        .catch(error => {
            console.error('Error fetching dispute notifications:', error);
            console.error('Error name:', error.name);
            console.error('Error stack:', error.stack);
            console.error('Error stringified:', JSON.stringify(error));
            // Display a more generic error message to the user
            showAlert('Error loading dispute notifications. Please check your network connection and ensure the backend is running.', 'danger');
        });

    function populateDisputeNotifications(disputes) {
        disputeNotificationsTbody.innerHTML = ''; // Clear existing rows

        if (disputes.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = `<td colspan="7" class="text-center">No active disputes found.</td>`;
            disputeNotificationsTbody.appendChild(row);
            return;
        }

        disputes.forEach(dispute => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${dispute.surveyNumber}</td>
                <td>${dispute.reason}</td>
                <td>${dispute.reporter}</td>
                <td>${dispute.caseId || 'N/A'}</td>
                <td>${new Date(dispute.raisedAt).toLocaleString()}</td>
                <td>${dispute.sevenTwelveDoc ? `<a href="https://ipfs.io/ipfs/${dispute.sevenTwelveDoc}" target="_blank">View</a>` : 'N/A'}</td>
                <td>${dispute.courtCasePaperPath ? `<a href="http://localhost:8080/ipfs/${dispute.courtCasePaperPath}" target="_blank">View</a>` : 'N/A'}</td>
                <td>
                    <button class="btn btn-sm btn-primary autofill-dispute-btn" 
                            data-survey="${dispute.surveyNumber}" 
                            data-reporter="${dispute.reporter}"
                            data-case-id="${dispute.caseId || ''}">
                        Create Dispute
                    </button>
                </td>
            `;
            disputeNotificationsTbody.appendChild(row);
        });
    }
}
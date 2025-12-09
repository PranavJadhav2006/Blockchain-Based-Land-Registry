document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const pendingTable = document.getElementById('pendingVerificationTable');
  const historyTable = document.getElementById('verificationHistoryTable');
  let currentLandId;

  // Initialize the page
  loadPendingVerifications();
  loadVerificationHistory();

  // Event delegation for table buttons
  pendingTable.addEventListener('click', async (e) => {
    const target = e.target.closest('.view-details');
    if (target) {
      const landId = target.dataset.id;
      await openVerificationModal(landId);
    }
  });

  historyTable.addEventListener('click', async (e) => {
    const target = e.target.closest('.view-history');
    if (target) {
      const landId = target.dataset.id;
      await openVerificationModal(landId, true);
    }
  });

  // Verification action handlers
  document.querySelectorAll('.verify-btn').forEach(btn => {
    btn.addEventListener('click', handleVerificationAction);
  });

  document.getElementById('submitDecisionBtn').addEventListener('click', submitVerificationDecision);

  // Load pending verifications
  async function loadPendingVerifications() {
    try {
      const response = await fetch('http://localhost:8081/api/lands/search');
      const lands = await response.json();
      if (response.ok) {
        renderPendingTable(lands);
        document.getElementById('pendingCount').textContent = `${lands.length} pending verifications`;
      } else {
        throw new Error(lands.message || 'Failed to load pending verifications');
      }
    } catch (error) {
      console.error('Error loading pending verifications:', error);
      pendingTable.innerHTML = `<tr><td colspan="6" class="text-center text-danger">${error.message}</td></tr>`;
    }
  }

  // Load verification history
  async function loadVerificationHistory() {
    try {
      const response = await fetch('http://localhost:8081/api/lands/history');
      const lands = await response.json();
      if (response.ok) {
        renderHistoryTable(lands);
      } else {
        throw new Error(lands.message || 'Failed to load verification history');
      }
    } catch (error) {
      console.error('Error loading verification history:', error);
      historyTable.innerHTML = `<tr><td colspan="7" class="text-center text-danger">${error.message}</td></tr>`;
    }
  }

  // Render pending table
  function renderPendingTable(lands) {
    pendingTable.innerHTML = '';
    if (!lands || lands.length === 0) {
      pendingTable.innerHTML = `<tr><td colspan="6" class="text-center">No pending verifications</td></tr>`;
      return;
    }
    lands.forEach(land => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${land.surveyNumber}</td>
        <td>${land.title}</td>
        <td>${land.location}</td>
        <td>${new Date(land.registrationDate).toLocaleDateString()}</td>
        <td>${land.ownerName}</td>
        <td>
          <button class="btn btn-sm btn-outline-primary view-details" data-id="${land.id}">
            <i class="fas fa-eye"></i> Review
          </button>
        </td>
      `;
      pendingTable.appendChild(row);
    });
  }

  // Render history table
  function renderHistoryTable(lands) {
    historyTable.innerHTML = '';
    if (!lands || lands.length === 0) {
      historyTable.innerHTML = `<tr><td colspan="7" class="text-center">No verification history found</td></tr>`;
      return;
    }
    lands.forEach(land => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${land.surveyNumber}</td>
        <td>${land.title}</td>
        <td>${land.location}</td>
        <td><span class="status-pill ${getStatusClass(land.status)}">${land.status}</span></td>
        <td>${land.verifiedDate ? new Date(land.verifiedDate).toLocaleDateString() : '-'}</td>
        <td>
          <button class="btn btn-sm btn-outline-primary view-history" data-id="${land.id}">
            <i class="fas fa-eye"></i> View
          </button>
        </td>
      `;
      historyTable.appendChild(row);
    });
  }

  // Get status class for styling
  function getStatusClass(status) {
    switch(status) {
      case 'APPROVED': return 'status-approved';
      case 'REJECTED': return 'status-rejected';
      case 'PENDING': return 'status-pending';
      default: return '';
    }
  }

  // Open verification modal
  async function openVerificationModal(landId, isHistory = false) {
    try {
      const response = await fetch(`http://localhost:8081/api/lands/${landId}`);
      const land = await response.json();
      if (response.ok) {
        currentLandId = landId;
        // Populate modal with land data
        document.getElementById('modal-landTitle').textContent = land.title;
        document.getElementById('modal-surveyNumber').textContent = land.surveyNumber;
        document.getElementById('modal-landType').textContent = land.propertyType;
        document.getElementById('modal-location').textContent = land.location;
        document.getElementById('modal-area').textContent = `${land.area} m²`;
        document.getElementById('modal-value').textContent = `₹${land.marketValue.toLocaleString()}`;
        document.getElementById('modal-owner').textContent = land.ownerName || 'N/A';
        document.getElementById('modal-wallet').textContent = land.ownerWallet || 'N/A';
        document.getElementById('modal-description').textContent = land.description || 'No description provided';
        renderDocuments(land.documents);

        const verifiedDateEl = document.getElementById('modal-verifiedDate').parentElement;
        const verifiedByEl = document.getElementById('modal-verifiedBy').parentElement;
        const rejectionReasonEl = document.getElementById('modal-rejectionReason').parentElement;
        const infoRequestEl = document.getElementById('modal-infoRequest').parentElement;
        const actionButtons = document.querySelector('.action-buttons');
        const decisionButton = document.getElementById('submitDecisionBtn');
        const reasonContainer = document.getElementById('rejectionReasonContainer');
        const infoContainer = document.getElementById('infoRequestContainer');

        if (isHistory) {
          document.getElementById('modal-verifiedDate').textContent = land.verifiedDate ? new Date(land.verifiedDate).toLocaleDateString() : 'N/A';
          document.getElementById('modal-verifiedBy').textContent = land.verifiedBy || 'N/A';
          document.getElementById('modal-rejectionReason').textContent = land.rejectionReason || 'N/A';
          document.getElementById('modal-infoRequest').textContent = land.infoRequest || 'N/A';
          verifiedDateEl.style.display = 'block';
          verifiedByEl.style.display = 'block';
          rejectionReasonEl.style.display = 'block';
          infoRequestEl.style.display = 'block';
          actionButtons.style.display = 'none';
          decisionButton.style.display = 'none';
          reasonContainer.style.display = 'none';
          infoContainer.style.display = 'none';
        } else {
          verifiedDateEl.style.display = 'none';
          verifiedByEl.style.display = 'none';
          rejectionReasonEl.style.display = 'none';
          infoRequestEl.style.display = 'none';
          actionButtons.style.display = 'flex';
          decisionButton.style.display = 'none';
          reasonContainer.style.display = 'none';
          infoContainer.style.display = 'none';
        }
        const verificationModal = new bootstrap.Modal(document.getElementById('verificationModal'));
        verificationModal.show();
      } else {
        throw new Error(land.message || 'Failed to load land details');
      }
    } catch (error) {
      console.error('Error loading land details:', error);
      alert(`Error: ${error.message}`);
    }
  }

  // Render documents in modal
  function renderDocuments(documents) {
    const container = document.getElementById('documentsContainer');
    container.innerHTML = '';
    if (!documents || documents.length === 0) {
      container.innerHTML = '<p>No documents uploaded</p>';
      return;
    }
    documents.forEach(doc => {
      const docItem = document.createElement('div');
      docItem.className = 'document-item';
      docItem.innerHTML = `
        <div class="doc-icon"><i class="fas fa-file-pdf"></i></div>
        <div class="doc-details">
          <div class="doc-name">${doc.name}</div>
          <div class="doc-type">${doc.type}</div>
        </div>
        <div class="doc-status-badge"><span class="badge bg-secondary">Pending</span></div>
        <div class="doc-actions">
          <a href="${doc.url}" target="_blank" class="btn btn-sm btn-outline-primary"><i class="fas fa-download"></i> View</a>
        </div>
      `;
      container.appendChild(docItem);
    });
  }

  // Handle verification action
  function handleVerificationAction(e) {
    const action = e.target.closest('.verify-btn').dataset.action;
    const reasonContainer = document.getElementById('rejectionReasonContainer');
    const infoContainer = document.getElementById('infoRequestContainer');
    const decisionButton = document.getElementById('submitDecisionBtn');
    reasonContainer.style.display = 'none';
    infoContainer.style.display = 'none';
    decisionButton.style.display = 'none';
    if (action === 'reject') {
      reasonContainer.style.display = 'block';
      decisionButton.style.display = 'block';
    } else if (action === 'request-more-info') {
      infoContainer.style.display = 'block';
      decisionButton.style.display = 'block';
    } else {
      decisionButton.style.display = 'block';
    }
    decisionButton.dataset.action = action;
  }

  // Submit verification decision
  async function submitVerificationDecision() {
    const action = this.dataset.action;
    const reason = document.getElementById('rejectionReason').value;
    const infoRequest = document.getElementById('infoRequest').value;
    try {
      const response = await fetch(`http://localhost:8081/api/lands/${currentLandId}/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: action.toUpperCase(),
          reason: action === 'reject' ? reason : null,
          infoRequest: action === 'request-more-info' ? infoRequest : null
        })
      });
      const result = await response.json();
      if (response.ok) {
        alert(`Land verification status updated to: ${action}`);
        const verificationModal = bootstrap.Modal.getInstance(document.getElementById('verificationModal'));
        verificationModal.hide();
        loadPendingVerifications();
      } else {
        throw new Error(result.message || 'Failed to update verification status');
      }
    } catch (error) {
      console.error('Error submitting verification decision:', error);
      alert(`Error: ${error.message}`);
    }
  }
});
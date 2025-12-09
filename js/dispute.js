document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const landSurveyNumber = localStorage.getItem('disputeLandId');

    // Auto-fill reporter details from localStorage
    const reporterNameInput = document.getElementById('disputeReporter');
    const reporterAddressInput = document.getElementById('disputeReporterAddress');
    
    const loggedInUserName = localStorage.getItem('userName');
    const loggedInWalletAddress = localStorage.getItem('walletAddress');

    if (reporterNameInput && loggedInUserName) {
        reporterNameInput.value = loggedInUserName;
    }

    if (reporterAddressInput && loggedInWalletAddress) {
        reporterAddressInput.value = loggedInWalletAddress.trim();
    }

    if (landSurveyNumber && landSurveyNumber !== 'undefined' && landSurveyNumber !== 'null') {
        fetchLandDetails(landSurveyNumber);
    } else {
        console.error('No land ID provided for dispute form');
        // Optionally redirect or show an error message
    }

    const disputeForm = document.getElementById('disputeForm');
    if (disputeForm) {
        disputeForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const formData = new FormData(disputeForm);

            // Manually add values from input fields that were previously spans
            // These are now actual input values, so we get them directly
            formData.set('landId', document.getElementById('disputeLandId').value);
            formData.set('surveyNumber', document.getElementById('disputeSurveyNumber').value);
            formData.set('title', document.getElementById('disputeTitleInfo').value);
            formData.set('owner', document.getElementById('disputeOwner').value);
            formData.set('location', document.getElementById('disputeLocation').value);
            formData.set('caseId', document.getElementById('disputeCaseId').value);
            formData.set('reporter', document.getElementById('disputeReporter').value);
            // Reported Date and Status are not part of the request body for flagging a dispute
            // They are set by the backend.

            try {
                const response = await fetch('http://localhost:8081/api/disputes/flag', {
                    method: 'POST',
                    body: formData
                });

                if (response.ok) {
                    const result = await response.json();
                    alert('Dispute submitted successfully!');
                    console.log('Dispute submission successful:', result);
                    window.location.href = 'dashboard.html'; // Redirect to dashboard or success page
                } else {
                    const errorData = await response.json();
                    alert(`Failed to submit dispute: ${errorData.message || response.statusText}`);
                    console.error('Dispute submission failed:', errorData);
                }
            } catch (error) {
                alert('Error during dispute submission.');
                console.error('Network error or unexpected issue:', error);
            }
        });
    }

    const cancelDisputeBtn = document.getElementById('cancelDisputeBtn');
    if (cancelDisputeBtn) {
        cancelDisputeBtn.addEventListener('click', () => {
            window.history.back(); // Go back to the previous page
        });
    }
});

async function fetchLandDetails(surveyNumber) {
    try {
        const response = await fetch(`http://localhost:8081/api/lands/survey/${surveyNumber}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        if (data.success && data.landDetails) {
            populateDisputeForm(data.landDetails);
        } else {
            console.error(`Failed to fetch land details:`, data.message);
            alert('Failed to load land details for dispute.');
        }
    } catch (error) {
        console.error(`Error fetching land details:`, error);
        alert('Error occurred fetching land details.');
    }
}

function populateDisputeForm(land) {
    document.getElementById('disputeLandId').value = land.surveyNumber; // Use surveyNumber as landId
    document.getElementById('disputeSurveyNumber').value = land.surveyNumber;
    document.getElementById('disputeTitleInfo').value = land.propertyType; // Assuming 'propertyType' can be used as title
    document.getElementById('disputeOwner').value = land.ownerName;
    document.getElementById('disputeLocation').value = land.location;

    // Populate Dispute Information (using sample data for now)
    document.getElementById('disputeCaseId').value = 'D-' + Date.now(); // Generate a simple case ID
    document.getElementById('disputeReportedDate').value = new Date().toISOString().slice(0, 10); // Current date
    document.getElementById('disputeStatus').value = 'OPEN'; // Default status
}
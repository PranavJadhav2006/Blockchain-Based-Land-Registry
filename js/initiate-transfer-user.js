document.addEventListener('DOMContentLoaded', () => {
    const searchLandForm = document.getElementById('searchLandForm');
    const searchSurveyNumberInput = document.getElementById('searchSurveyNumber');
    const searchLocationInput = document.getElementById('searchLocation');
    const searchOwnerWalletInput = document.getElementById('searchOwnerWallet');
    const searchResultsTableBody = document.getElementById('searchResultsTableBody');
    const searchResponseDiv = document.getElementById('searchResponse');
    const landDetailsSection = document.getElementById('landDetailsSection');
    const proceedToTransferBtn = document.getElementById('proceedToTransferBtn');
    const initiateTransferFormSection = document.getElementById('initiateTransferFormSection');
    const initiateTransferForm = document.getElementById('initiateTransferForm');
    const initiateTransferResponseDiv = document.getElementById('initiateTransferResponse');

    const detailInternalId = document.getElementById('detailInternalId');
    const detailSurveyNumber = document.getElementById('detailSurveyNumber');
    const detailOwnerWallet = document.getElementById('detailOwnerWallet');
    const detailLocation = document.getElementById('detailLocation');
    const detailStatus = document.getElementById('detailStatus');
    const detailPropertyType = document.getElementById('detailPropertyType');
    const detailArea = document.getElementById('detailArea');
    const detailMarketValue = document.getElementById('detailMarketValue');
    const detailDocuments = document.getElementById('detailDocuments');

    const transferSurveyNumberInput = document.getElementById('transferSurveyNumber');
    const transferCurrentOwnerInput = document.getElementById('transferCurrentOwner');

    let selectedLand = null; // To store the land object selected for transfer

    const API_BASE_URL = 'http://localhost:8080/api'; // Assuming your backend runs on 8080

    // Handle Land Search Form Submission
    searchLandForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        searchResponseDiv.innerHTML = '';
        searchResultsTableBody.innerHTML = '';
        landDetailsSection.style.display = 'none';
        initiateTransferFormSection.style.display = 'none';

        const surveyNumber = searchSurveyNumberInput.value;
        const location = searchLocationInput.value;
        const owner = searchOwnerWalletInput.value;

        let queryParams = new URLSearchParams();
        if (surveyNumber) queryParams.append('surveyNumber', surveyNumber);
        if (location) queryParams.append('location', location);
        if (owner) queryParams.append('owner', owner);

        try {
            const response = await fetch(`${API_BASE_URL}/land?${queryParams.toString()}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            if (data.success && data.lands) {
                displaySearchResults(data.lands);
            } else {
                searchResponseDiv.innerHTML = `<div class="alert alert-warning">No lands found matching your criteria.</div>`;
            }
        } catch (error) {
            console.error('Error searching for land:', error);
            searchResponseDiv.innerHTML = `<div class="alert alert-danger">Error searching for land: ${error.message}</div>`;
        }
    });

    function displaySearchResults(lands) {
        searchResultsTableBody.innerHTML = '';
        if (lands.length === 0) {
            searchResultsTableBody.innerHTML = `<tr><td colspan="6" class="text-center">No lands found.</td></tr>`;
            return;
        }

        lands.forEach(land => {
            const row = searchResultsTableBody.insertRow();
            row.innerHTML = `
                <td>${land.tokenId || land.id || 'N/A'}</td>
                <td>${land.surveyNumber || 'N/A'}</td>
                <td>${land.ownerWallet || 'N/A'}</td>
                <td>${land.location || 'N/A'}</td>
                <td><span class="badge bg-info">${land.status || 'N/A'}</span></td>
                <td>
                    <button class="btn btn-sm btn-primary view-land-btn" data-land-id="${land.surveyNumber}">View</button>
                </td>
            `;
        });

        // Add event listeners to "View" buttons
        document.querySelectorAll('.view-land-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const landId = e.target.dataset.landId;
                fetchLandDetails(landId);
            });
        });
    }

    async function fetchLandDetails(surveyNumber) { // Using surveyNumber for now, ideally a unique ID
        try {
            const response = await fetch(`${API_BASE_URL}/land/${surveyNumber}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            if (data.success && data.landDetails) {
                selectedLand = data.landDetails; // Store the selected land object
                displayLandDetails(selectedLand);
            } else {
                searchResponseDiv.innerHTML = `<div class="alert alert-warning">Land details not found.</div>`;
            }
        } catch (error) {
            console.error('Error fetching land details:', error);
            searchResponseDiv.innerHTML = `<div class="alert alert-danger">Error fetching land details: ${error.message}</div>`;
        }
    }

    function displayLandDetails(land) {
        detailInternalId.textContent = land.tokenId || land.id || 'N/A';
        detailSurveyNumber.textContent = land.surveyNumber || 'N/A';
        detailOwnerWallet.textContent = land.ownerWallet || 'N/A';
        detailLocation.textContent = land.location || 'N/A';
        detailStatus.textContent = land.status || 'N/A';
        detailPropertyType.textContent = land.propertyType || 'N/A';
        detailArea.textContent = land.area || 'N/A';
        detailMarketValue.textContent = land.marketValue || 'N/A';
        detailDocuments.innerHTML = land.documentUrls && land.documentUrls.length > 0
            ? land.documentUrls.map(url => `<a href="${url}" target="_blank">${url.substring(url.lastIndexOf('/') + 1)}</a>`).join(', ')
            : 'N/A';

        landDetailsSection.style.display = 'block'; // Show the details section
        initiateTransferFormSection.style.display = 'none'; // Hide transfer form initially
    }

    // Handle Proceed to Transfer Button Click
    proceedToTransferBtn.addEventListener('click', () => {
        if (selectedLand) {
            transferSurveyNumberInput.value = selectedLand.surveyNumber || '';
            transferCurrentOwnerInput.value = selectedLand.ownerWallet || '';
            initiateTransferFormSection.style.display = 'block'; // Show the transfer form
            landDetailsSection.scrollIntoView({ behavior: 'smooth' }); // Scroll to the form
        } else {
            alert('Please select a land parcel first by viewing its details.');
        }
    });

    // Handle Initiate Transfer Form Submission
    initiateTransferForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        initiateTransferResponseDiv.innerHTML = '';

        const surveyNumber = initiateTransferForm.elements['surveyNumber'].value;
        const fromWalletAddress = initiateTransferForm.elements['currentOwner'].value;
        const toWalletAddress = initiateTransferForm.elements['newOwner'].value;
        const reason = initiateTransferForm.elements['reason'].value;

        // Assuming a simple transfer API call
        const transferData = {
            surveyNumber: surveyNumber,
            fromWalletAddress: fromWalletAddress,
            toWalletAddress: toWalletAddress,
            reason: reason,
            remarks: "Admin initiated transfer" // Default remark
        };

        try {
            const response = await fetch(`${API_BASE_URL}/land/transfer`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(transferData),
            });

            const data = await response.json();
            if (response.ok && data.success) {
                initiateTransferResponseDiv.innerHTML = `<div class="alert alert-success">${data.message || 'Land transfer initiated successfully!'}</div>`;
                initiateTransferForm.reset(); // Clear form
                landDetailsSection.style.display = 'none'; // Hide details
                initiateTransferFormSection.style.display = 'none'; // Hide form
                selectedLand = null; // Clear selected land
                searchResultsTableBody.innerHTML = ''; // Clear search results
                searchResponseDiv.innerHTML = ''; // Clear search response
            } else {
                throw new Error(data.message || 'Failed to initiate land transfer.');
            }
        } catch (error) {
            console.error('Error initiating land transfer:', error);
            initiateTransferResponseDiv.innerHTML = `<div class="alert alert-danger">Error: ${error.message}</div>`;
        }
    });
});
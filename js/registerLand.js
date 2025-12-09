import { locationData } from './locationData.js';

document.addEventListener('DOMContentLoaded', async function () {
  const ownerInput = document.getElementById('owner');
  const walletInput = document.getElementById('wallet');
  const latitudeInput = document.getElementById('latitude');
  const longitudeInput = document.getElementById('longitude');

  // Initialize map
  const map = L.map('map').setView([20.5937, 78.9629], 5); // Centered on India
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, swisstopo, and the GIS User Community'
  }).addTo(map);

  // Add labels layer
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Esri, Garmin, FAO, NOAA, USGS'
  }).addTo(map);

  let marker = L.marker([20.5937, 78.9629], { draggable: true }).addTo(map);

  // Update coordinates on marker drag
  marker.on('dragend', function (event) {
    const latlng = marker.getLatLng();
    latitudeInput.value = latlng.lat;
    longitudeInput.value = latlng.lng;
  });

  // Autofill owner and wallet from localStorage
  const userName = localStorage.getItem('userName');
  const userWalletAddress = localStorage.getItem('walletAddress');

  if (userName) {
    ownerInput.value = userName;
  }
  if (userWalletAddress) {
    walletInput.value = userWalletAddress;
  }

  // Geocoding function
  async function getCoordinates(address) {
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data && data.length > 0) {
        return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) };
      } else {
        return null;
      }
    } catch (error) {
      console.error("Error geocoding address:", error);
      return null;
    }
  }

// Get DOM elements
const districtSelect = document.getElementById('district');
const talukaSelect = document.getElementById('taluka');
const villageSelect = document.getElementById('village');
const landForm = document.getElementById('landForm');
const document712Input = document.getElementById('document712');
const propertyCardInput = document.getElementById('propertyCard');
const aadhaarCardInput = document.getElementById('aadhaarCard');
const document8AInput = document.getElementById('document8A');

// Populate districts
for (const districtCode in locationData) {
    const option = document.createElement('option');
    option.value = districtCode;
    option.textContent = locationData[districtCode].name;
    districtSelect.appendChild(option);
}

// Event listener for district change
districtSelect.addEventListener('change', () => {
    const selectedDistrictCode = districtSelect.value;
    talukaSelect.innerHTML = '<option value="">Select Taluka</option>'; // Clear previous options
    villageSelect.innerHTML = '<option value="">Select Village</option>'; // Clear previous options
    talukaSelect.disabled = true;
    villageSelect.disabled = true;

    if (selectedDistrictCode) {
        const district = locationData[selectedDistrictCode];
        for (const talukaCode in district.talukas) {
            const option = document.createElement('option');
            option.value = talukaCode;
            option.textContent = district.talukas[talukaCode].name;
            talukaSelect.appendChild(option);
        }
        talukaSelect.disabled = false;
    }
});

// Event listener for taluka change
talukaSelect.addEventListener('change', () => {
    const selectedDistrictCode = districtSelect.value;
    const selectedTalukaCode = talukaSelect.value;
    villageSelect.innerHTML = '<option value="">Select Village</option>'; // Clear previous options
    villageSelect.disabled = true;

    if (selectedDistrictCode && selectedTalukaCode) {
        const taluka = locationData[selectedDistrictCode].talukas[selectedTalukaCode];
        for (const villageCode in taluka.villages) {
            const option = document.createElement('option');
            option.value = villageCode;
            option.textContent = taluka.villages[villageCode];
            villageSelect.appendChild(option);
        }
        villageSelect.disabled = false;
    }
});

// Event listener for village change
villageSelect.addEventListener('change', async () => {
    const selectedDistrictCode = districtSelect.value;
    const selectedTalukaCode = talukaSelect.value;
    const selectedVillageCode = villageSelect.value;

    if (selectedDistrictCode && selectedTalukaCode && selectedVillageCode) {
        const districtName = locationData[selectedDistrictCode].name;
        const talukaName = locationData[selectedDistrictCode].talukas[selectedTalukaCode].name;
        const villageName = locationData[selectedDistrictCode].talukas[selectedTalukaCode].villages[selectedVillageCode];

        const fullAddress = `${villageName}, ${talukaName}, ${districtName}, India`;
        const coords = await getCoordinates(fullAddress);

        if (coords) {
            map.setView([coords.lat, coords.lon], 15); // Zoom to level 15
            marker.setLatLng([coords.lat, coords.lon]);
            latitudeInput.value = coords.lat;
            longitudeInput.value = coords.lon;
        } else {
            console.warn("Could not find coordinates for:", fullAddress);
            alert("Could not find precise coordinates for the selected location. Please adjust the map manually.");
        }
    }
});

// Handle form submission
landForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('title').value;
    const surveyNumber = document.getElementById('survey').value;
    const subplot = document.getElementById('subplot').value;
    const districtCode = document.getElementById('district').value;
    const talukaCode = document.getElementById('taluka').value;
    const villageCode = document.getElementById('village').value;
    const landType = document.getElementById('type').value;
    const location = document.getElementById('location').value;
    const area = document.getElementById('area').value;
    const marketValue = document.getElementById('marketValue').value;
    const description = document.getElementById('description').value;
    const owner = document.getElementById('owner').value; // This is the owner name
    const wallet = document.getElementById('wallet').value; // This is the wallet address
    const latitude = document.getElementById('latitude').value;
    const longitude = document.getElementById('longitude').value;

    if (!wallet) {
        alert('Wallet address is required.');
        return;
    }

    if (!latitude || !longitude) {
        alert('Please select the land location on the map.');
        return;
    }

    // Construct full location string
    const fullLocation = `${locationData[districtCode].name}, ${locationData[districtCode].talukas[talukaCode].name}, ${locationData[districtCode].talukas[talukaCode].villages[villageCode]}`;

    const landData = {
        title,
        surveyNumber,
        subplot,
        district: locationData[districtCode].name,
        taluka: locationData[districtCode].talukas[talukaCode].name,
        village: locationData[districtCode].talukas[talukaCode].villages[villageCode],
        propertyType: landType,
        location: fullLocation,
        area,
        marketValue,
        description,
        owner, // This is the owner name
        ownerWallet: wallet, // This is the wallet address
        latitude,
        longitude
    };

    let documentIds = [];

    // Collect files from new inputs
    const filesToUpload = [];
    if (document712Input.files.length > 0) filesToUpload.push({ file: document712Input.files[0], type: '7/12 Document' });
    if (propertyCardInput.files.length > 0) filesToUpload.push({ file: propertyCardInput.files[0], type: 'Property Card' });
    if (aadhaarCardInput.files.length > 0) filesToUpload.push({ file: aadhaarCardInput.files[0], type: 'Aadhaar Card' });
    if (document8AInput.files.length > 0) filesToUpload.push({ file: document8AInput.files[0], type: '8-A Document' });

    if (filesToUpload.length > 0) {
        const formData = new FormData();
        filesToUpload.forEach(item => {
            formData.append('files', item.file);
            formData.append('documentTypes', item.type);
        });
        formData.append('surveyNumber', surveyNumber);
        formData.append('walletAddress', userWalletAddress);

        try {
            const uploadResponse = await fetch(`http://localhost:8081/api/documents/upload`, {
                method: 'POST',
                body: formData
            });

            if (!uploadResponse.ok) {
                const errorText = await uploadResponse.text();
                throw new Error(`Document upload failed: ${uploadResponse.statusText} - ${errorText}`);
            }

            const uploadResult = await uploadResponse.json();
            console.log('File upload successful:', uploadResult);
            // Assuming uploadResult contains an array of document IDs or a single ID
            if (Array.isArray(uploadResult)) {
                documentIds = uploadResult.map(doc => doc.id);
            } else if (uploadResult.id) {
                documentIds.push(uploadResult.id);
            } else if (uploadResult.documentId) { // Adjust based on actual backend response
                documentIds.push(uploadResult.documentId);
            } else { // Fallback for unexpected response format
                console.warn('Unexpected document upload response format:', uploadResult);
                // Attempt to parse as array of objects with 'id' or 'documentId'
                if (Array.isArray(uploadResult.documents)) {
                    documentIds = uploadResult.documents.map(doc => doc.id || doc.documentId).filter(Boolean);
                } else if (uploadResult.documentIds) {
                    documentIds = uploadResult.documentIds;
                }
            }

            if (documentIds.length === 0) {
                throw new Error("No document IDs received after upload.");
            }

            landData.documentIds = documentIds;

        } catch (error) {
            console.error("Document upload failed:", error);
            alert(`Document upload failed: ${error.message}`);
            return; // Stop form submission if document upload fails
        }
    }

    try {
        const token = localStorage.getItem('jwtToken');
        if (!token) {
            alert('You are not logged in. Please log in to register land.');
            window.location.href = 'login.html';
            return;
        }

        const response = await fetch('http://localhost:8081/api/lands', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(landData)
        });

        let responseData;
        try {
            responseData = await response.json();
        } catch (e) {
            responseData = await response.text();
        }

        if (response.ok) {
            alert('Land registered successfully! Token ID: ' + responseData.tokenId);
            window.location.href = 'dashboard.html';
        } else {
            let errorMessage;
            if (typeof responseData === 'object' && responseData !== null) {
                errorMessage = responseData.message || responseData.error || JSON.stringify(responseData);
            } else {
                errorMessage = responseData || response.statusText;
            }

            if (errorMessage.includes("Land with this Survey Number, District, Taluka, and Village already exists.")) {
                alert("Duplicate Land Registration – This land is already registered. Please check the survey number and location details.");
            } else {
                alert(`Land registration failed: ${errorMessage}`);
            }
        }
    } catch (error) {
      console.error('Registration error:', error);
      let errorMessage = 'An error occurred during land registration.';
      if (error.message && error.message.includes("You are not signed in, please sign up")) {
        errorMessage = "You are not signed in, please sign up";
        alert(errorMessage);
        window.location.href = 'login.html'; // Redirect to login/signup page
      } else {
        alert(errorMessage);
      }
    }
});


});
document.addEventListener('DOMContentLoaded', () => {
    const transferRequestsTableBody = document.getElementById('transferRequestsTableBody');
    const requestCountSpan = document.getElementById('requestCount');

    const API_BASE_URL = 'http://localhost:8080/api'; // Assuming your backend runs on 8080
    const ML_API_BASE_URL = 'http://localhost:5000'; // Assuming your ML model runs on 5000

    async function fetchPendingTransferRequests() {
        try {
            const response = await fetch(`${API_BASE_URL}/transactions/pending`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const transactions = await response.json();
            displayTransferRequests(transactions);
        } catch (error) {
            console.error('Error fetching pending transfer requests:', error);
            transferRequestsTableBody.innerHTML = `<tr><td colspan="8" class="text-center text-danger">Error loading requests: ${error.message}</td></tr>`;
            requestCountSpan.textContent = 'Error';
        }
    }

    function displayTransferRequests(transactions) {
        transferRequestsTableBody.innerHTML = ''; // Clear existing rows
        if (transactions.length === 0) {
            transferRequestsTableBody.innerHTML = `<tr><td colspan="8" class="text-center">No pending transfer requests found.</td></tr>`;
            requestCountSpan.textContent = '0 requests';
            return;
        }

        transactions.forEach(transaction => {
            const row = transferRequestsTableBody.insertRow();
            row.innerHTML = `
                <td>${transaction.id || 'N/A'}</td>
                <td>${transaction.landId || 'N/A'}</td>
                <td>${transaction.landTitle || 'N/A'}</td>
                <td>${transaction.fromUserEmail || 'N/A'}</td>
                <td>${transaction.toUserEmail || 'N/A'}</td>
                <td><span class="badge bg-warning">${transaction.status || 'N/A'}</span></td>
                <td>${new Date(transaction.transactionDate).toLocaleString() || 'N/A'}</td>
                <td>
                    <button class="btn btn-sm btn-info view-details-btn" data-transaction-id="${transaction.id}">View Details</button>
                    <button class="btn btn-sm btn-success approve-btn" data-transaction-id="${transaction.id}">Approve</button>
                    <button class="btn btn-sm btn-primary view-712-btn" data-land-id="${transaction.landId}">Analyze for Dispute</button>
                </td>
            `;
            // Add event listener for the approve button
            row.querySelector('.approve-btn').addEventListener('click', async (event) => {
                const transactionId = event.target.dataset.transactionId;
                await approveTransferRequest(transactionId);
            });

            // Add event listener for the analyze button
            row.querySelector('.view-712-btn').addEventListener('click', async (event) => {
                const landId = event.target.dataset.landId;
                await analyzeForDispute(landId);
            });
        });
        requestCountSpan.textContent = `${transactions.length} requests`;
    }

    async function approveTransferRequest(transactionId) {
        try {
            const response = await fetch(`${API_BASE_URL}/transactions/verify/${transactionId}`, {
                method: 'PUT', // Or POST, depending on backend design
                headers: {
                    'Content-Type': 'application/json',
                    // Add any necessary authorization headers here
                },
                // body: JSON.stringify({ status: 'verified' }) // If backend expects a body
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            alert('Transfer request approved successfully!');
            fetchPendingTransferRequests(); // Re-fetch to update the table
        } catch (error) {
            console.error('Error approving transfer request:', error);
            alert(`Failed to approve transfer request: ${error.message}`);
        }
    }

    async function analyzeForDispute(landId) {
        try {
            // This is a placeholder for getting the file. 
            // In a real application, you would get the file from the transaction data or a file input.
            const file = new File([""], "empty.txt", { type: "text/plain" }); 

            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch(`${ML_API_BASE_URL}/predict`, {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            alert(`Dispute Analysis Result: ${result.result}`);

        } catch (error) {
            console.error('Error analyzing for dispute:', error);
            alert(`Failed to analyze for dispute: ${error.message}`);
        }
    }

    // Initial fetch when the page loads
    fetchPendingTransferRequests();
});
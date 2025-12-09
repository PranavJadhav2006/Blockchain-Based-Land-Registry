document.addEventListener('DOMContentLoaded', async () => {
    const disputeListDiv = document.getElementById('dispute-list');

    try {
        console.log('Attempting to fetch disputes...');
        const response = await fetch('http://localhost:8081/api/disputes/active');
        console.log('Response received:', response);

        if (!response.ok) {
            console.error(`HTTP error! status: ${response.status}`);
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        console.log('Data received:', data);

        if (data.success && Array.isArray(data.disputes) && data.disputes.length > 0) {
            disputeListDiv.innerHTML = ''; // Clear loading message
            data.disputes.forEach(dispute => {
                const disputeCard = document.createElement('div');
                disputeCard.className = 'dispute-card';
                disputeCard.innerHTML = `
                    <h3>Dispute for Survey Number: ${dispute.surveyNumber}</h3>
                    <p><strong>Reporter:</strong> ${dispute.reporter}</p>
                    <p><strong>Reason:</strong> ${dispute.reason}</p>
                    ${dispute.sevenTwelveDoc ? `<p><strong>7/12 Document:</strong> <a href="${dispute.sevenTwelveDoc}" target="_blank">View Document</a></p>` : ''}
                    ${dispute.courtCaseDoc ? `<p><strong>Court Case Document:</strong> <a href="${dispute.courtCaseDoc}" target="_blank">View Document</a></p>` : ''}
                    <p><strong>Flagged On:</strong> ${new Date(dispute.timestamp).toLocaleDateString()}</p>
                    <hr>
                `;
                disputeListDiv.appendChild(disputeCard);
            });
        } else {
            disputeListDiv.innerHTML = '<p>No active disputes found.</p>';
        }

    } catch (error) {
        console.error('Error fetching disputes:', error);
        disputeListDiv.innerHTML = `<p>Error loading disputes: ${error.message}</p>`;
    }
});
document.addEventListener('DOMContentLoaded', () => {
    const chatbotBtn = document.getElementById('chatbotBtn');
    const chatbotWindow = document.getElementById('chatbotWindow');
    const chatClose = document.getElementById('chatClose');
    const chatSend = document.getElementById('chatSend');
    const chatInput = document.getElementById('chatInput');
    const chatBody = document.getElementById('chatbotBody');

    // Safely add event listeners only if the elements exist
    if (chatbotBtn && chatbotWindow) {
        chatbotBtn.addEventListener('click', () => {
            chatbotWindow.classList.toggle('open');
            chatbotWindow.setAttribute('aria-hidden', !chatbotWindow.classList.contains('open'));
        });
    }

    if (chatClose && chatbotWindow) {
        chatClose.addEventListener('click', () => {
            chatbotWindow.classList.remove('open');
            chatbotWindow.setAttribute('aria-hidden', 'true');
        });
    }

    function sendMessage() {
        if (!chatInput || !chatBody) return;
        const message = chatInput.value.trim();
        if (!message) return;

        // Append user message
        appendUserMessage(message);
        chatInput.value = '';

        // Show thinking indicator and call API
        const thinkingMsg = appendBotMessage('Thinking...');

        fetch("http://localhost:8081/api/ai/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ chatPrompt: message })
        })
        .then(res => res.json()) // Expect a JSON response
        .then(data => {
            // Extract the message from the nested JSON structure
            const aiMessage = data.choices[0].message.content;
            thinkingMsg.innerHTML = `<i class="fas fa-robot"></i><span>${aiMessage}</span>`;
            chatBody.scrollTop = chatBody.scrollHeight;
        })
        .catch(err => {
            thinkingMsg.innerHTML = `<i class="fas fa-robot"></i><span style="color:red;">Error: Could not connect to the AI service.</span>`;
            console.error('Chatbot API error:', err);
        });
    }

    if (chatSend && chatInput) {
        chatSend.addEventListener('click', sendMessage);
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendMessage();
        });
    }

    function appendUserMessage(text) {
        if (!chatBody) return;
        const userMsg = document.createElement("div");
        userMsg.classList.add("user-message");
        userMsg.innerHTML = `<i class="fas fa-user"></i><span>${text}</span>`;
        chatBody.appendChild(userMsg);
        chatBody.scrollTop = chatBody.scrollHeight;
    }

    function appendBotMessage(text) {
        if (!chatBody) return null;
        const botMsg = document.createElement("div");
        botMsg.classList.add("bot-message");
        botMsg.innerHTML = `<i class="fas fa-robot"></i><span>${text}</span>`;
        chatBody.appendChild(botMsg);
        chatBody.scrollTop = chatBody.scrollHeight;
        return botMsg.querySelector('span'); // Return the span to be updated later
    }
});
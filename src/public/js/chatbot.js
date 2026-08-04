// Mở / Đóng cửa sổ Chat
document.getElementById('chatButton').addEventListener('click', function () {
    const widget = document.getElementById('chatWidget');
    widget.style.display = widget.style.display === 'flex' ? 'none' : 'flex';
});

document.getElementById('chatCloseBtn').addEventListener('click', function () {
    document.getElementById('chatWidget').style.display = 'none';
});

// Sự kiện gửi tin nhắn
document.getElementById('chatSendBtn').addEventListener('click', sendChat);
document.getElementById('chatInput').addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
        sendChat();
    }
});

// Hàm xử lý gửi tin nhắn
function sendChat() {
    const input = document.getElementById('chatInput');
    const sendBtn = document.getElementById('chatSendBtn');
    const messageText = input.value.trim();

    if (messageText === "") return;

    // 1. Hiển thị tin nhắn người dùng
    displayMessage(messageText, "user");
    input.value = '';

    // 2. Vô hiệu hóa input trong khi chờ AI
    input.disabled = true;
    sendBtn.disabled = true;

    // 3. Hiển thị hiệu ứng Loading (...)
    const loadingId = showLoadingIndicator();

    // 4. Gửi Request tới Server
    fetch("/gemini/chatbot", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: messageText })
    })
        .then(res => res.json())
        .then(data => {
            removeLoadingIndicator(loadingId);

            if (data.result) {
                displayMessage(data.message.trim(), "chatbot");
            } else {
                displayMessage("Vui lòng đăng nhập hệ thống để tiếp tục!", "chatbot");
            }
        })
        .catch(err => {
            console.error("Lỗi Chatbot:", err);
            removeLoadingIndicator(loadingId);
            displayMessage("Hệ thống đang gặp sự cố, vui lòng thử lại sau!", "chatbot");
        })
        .finally(() => {
            input.disabled = false;
            sendBtn.disabled = false;
            input.focus();
        });
}

// Hàm hiển thị tin nhắn
function displayMessage(messageText, typeUser) {
    const chatMessages = document.getElementById('chatMessages');
    const msgDiv = document.createElement('div');

    msgDiv.className = typeUser === 'user' ? 'chat-message user-message' : 'chat-message bot-message';
    msgDiv.innerHTML = cleanHtml(messageText);

    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Tạo hiệu ứng 3 chấm nhấp nháy
function showLoadingIndicator() {
    const chatMessages = document.getElementById('chatMessages');
    const loadingDiv = document.createElement('div');
    const uniqueId = 'loading-' + Date.now();

    loadingDiv.id = uniqueId;
    loadingDiv.className = 'loading-dots';
    loadingDiv.innerHTML = `
                <div class="dot"></div>
                <div class="dot"></div>
                <div class="dot"></div>
            `;

    chatMessages.appendChild(loadingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return uniqueId;
}

// Xóa hiệu ứng 3 chấm
function removeLoadingIndicator(loadingId) {
    const loadingElem = document.getElementById(loadingId);
    if (loadingElem) {
        loadingElem.remove();
    }
}

// Clean & Render Markdown
function cleanHtml(htmlString) {
    let cleaned = htmlString.replace(/```html|```/g, '');

    if (typeof marked !== 'undefined') {
        return marked.parse(cleaned);
    }
    return cleaned;
}
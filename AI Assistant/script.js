const assistant = document.getElementById("aiAssistant");
const openBtn = document.getElementById("openBtn");
const closeBtn = document.getElementById("closeBtn");

const chatArea = document.getElementById("chatArea");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");


// ==============================
// OPEN AI
// ==============================

openBtn.addEventListener("click", () => {

    assistant.classList.add("active");

    setTimeout(() => {
        userInput.focus();
    }, 100);

});


// ==============================
// CLOSE AI
// ==============================

closeBtn.addEventListener("click", () => {

    assistant.classList.remove("active");

});


// ==============================
// SEND MESSAGE
// ==============================

function sendMessage() {

    const message = userInput.value.trim();

    if (!message) return;

    addUserMessage(message);

    userInput.value = "";

    generateResponse(message);

}


sendBtn.addEventListener("click", sendMessage);


userInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {

        event.preventDefault();

        sendMessage();

    }

});


// ==============================
// QUICK QUESTIONS
// ==============================

function sendQuickMessage(message) {

    assistant.classList.add("active");

    addUserMessage(message);

    generateResponse(message);

}


// ==============================
// USER MESSAGE
// ==============================

function addUserMessage(message) {

    const messageElement =
        document.createElement("div");

    messageElement.className =
        "message user-message";


    messageElement.innerHTML = `
        <div class="message-content">
            ${escapeHTML(message)}
        </div>
    `;


    chatArea.appendChild(messageElement);

    scrollToBottom();

}


// ==============================
// AI RESPONSE
// ==============================

async function generateResponse(message) {

    // Show thinking
    addAIMessage("Thinking...");


    try {

        const response = await fetch(
            "http://localhost:3000/api/chat",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    message: message
                })
            }
        );


        if (!response.ok) {

            throw new Error(
                `Server returned ${response.status}`
            );

        }


        const data = await response.json();


        // ==============================
        // REMOVE THINKING MESSAGE
        // ==============================

        const messages =
            chatArea.querySelectorAll(".ai-message");

        const lastMessage =
            messages[messages.length - 1];


        if (lastMessage) {

            lastMessage.remove();

        }


        // ==============================
        // AI RESPONSE
        // ==============================

        if (data.success && data.reply) {

            addAIMessage(data.reply);

        } else {

            addAIMessage(
                "Sorry, AI service is currently unavailable."
            );

        }


    } catch (error) {

        console.error("AI Error:", error);


        // Remove Thinking message
        const messages =
            chatArea.querySelectorAll(".ai-message");

        const lastMessage =
            messages[messages.length - 1];


        if (lastMessage) {

            lastMessage.remove();

        }


        addAIMessage(
            "Unable to connect to Satyam AI server."
        );

    }

}


// ==============================
// AI MESSAGE
// ==============================

function addAIMessage(message) {

    const messageElement =
        document.createElement("div");


    messageElement.className =
        "message ai-message";


    messageElement.innerHTML = `
        <div class="message-avatar">
            ✦
        </div>

        <div class="message-content">
            ${formatAIResponse(message)}
        </div>
    `;


    chatArea.appendChild(messageElement);

    scrollToBottom();

}


// ==============================
// FORMAT AI RESPONSE
// ==============================

function formatAIResponse(text) {

    // First escape HTML for security
    let safeText = escapeHTML(text);


    // ==============================
    // BOLD
    // **text**
    // ==============================

    safeText = safeText.replace(
        /\*\*(.*?)\*\*/g,
        "<strong>$1</strong>"
    );


    // ==============================
    // BULLET POINTS
    // * text
    // ==============================

    safeText = safeText.replace(
        /^\s*\*\s+(.*)$/gm,
        "<li>$1</li>"
    );


    // Convert consecutive list items
    safeText = safeText.replace(
        /(<li>.*?<\/li>(?:\s*<br>)?)+/gs,
        function (match) {

            const cleanList =
                match.replace(/<br>/g, "");

            return `<ul>${cleanList}</ul>`;

        }
    );


    // ==============================
    // NUMBERED LISTS
    // 1. text
    // ==============================

    safeText = safeText.replace(
        /^\s*(\d+)\.\s+(.*)$/gm,
        "<li>$2</li>"
    );


    // ==============================
    // HEADINGS
    // ==============================

    safeText = safeText.replace(
        /^###\s+(.*)$/gm,
        "<h4>$1</h4>"
    );


    safeText = safeText.replace(
        /^##\s+(.*)$/gm,
        "<h3>$1</h3>"
    );


    safeText = safeText.replace(
        /^#\s+(.*)$/gm,
        "<h3>$1</h3>"
    );


    // ==============================
    // CODE
    // ==============================

    safeText = safeText.replace(
        /`([^`]+)`/g,
        "<code>$1</code>"
    );


    // ==============================
    // LINE BREAKS
    // ==============================

    safeText = safeText.replace(
        /\n\n/g,
        "<br><br>"
    );


    safeText = safeText.replace(
        /\n/g,
        "<br>"
    );


    return `
        <div class="ai-response">
            ${safeText}
        </div>
    `;

}


// ==============================
// SCROLL
// ==============================

function scrollToBottom() {

    chatArea.scrollTop =
        chatArea.scrollHeight;

}


// ==============================
// SECURITY
// ==============================

function escapeHTML(text) {

    const div =
        document.createElement("div");


    div.textContent = text;


    return div.innerHTML;

}
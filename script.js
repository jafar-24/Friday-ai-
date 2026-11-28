/* ==========================================
   F.R.I.D.A.Y. 1.0
   Creator: Jafar Muhammad Lawal
   AI: Groq
   Web Search: Tavily
========================================== */

const FRIDAY = {
    name: "F.R.I.D.A.Y.",
    version: "1.0",
    creator: "Jafar Muhammad Lawal",
    address: "Boss",

    apiUrl:
        "https://friday-ai-bridge.jafarmuhammadlawal7.workers.dev/chat"
};


/* ==========================================
   ELEMENTS
========================================== */

const commandInput =
    document.getElementById("commandInput");

const sendButton =
    document.getElementById("sendButton");

const voiceButton =
    document.getElementById("voiceButton");

const chatArea =
    document.getElementById("chatArea");

const commandHint =
    document.getElementById("commandHint");

const coreDescription =
    document.getElementById("coreDescription");


/* ==========================================
   CONVERSATION MEMORY
========================================== */

// Stores recent messages during this browser session.
// This is not permanent memory.
// Only the last 6 messages are sent to the AI.

const conversationHistory = [];

const MAX_HISTORY_MESSAGES = 6;


/* ==========================================
   MESSAGE DISPLAY
========================================== */

function addMessage(sender, message) {

    const messageBox = document.createElement("div");

    messageBox.className =
        sender === "You"
            ? "message user-message"
            : "message friday-message";

    const label = document.createElement("span");

    label.className = "message-label";
    label.textContent = sender;

    const text = document.createElement("p");

    text.textContent = message;

    messageBox.appendChild(label);
    messageBox.appendChild(text);

    chatArea.appendChild(messageBox);

    chatArea.scrollTop = chatArea.scrollHeight;
}


/* ==========================================
   SYSTEM STATUS
========================================== */

function updateStatus(message) {

    commandHint.textContent =
        message.toUpperCase();
}


/* ==========================================
   CONNECT TO FRIDAY AI
========================================== */

async function getAIResponse(command) {

    // Add the user's message
    conversationHistory.push({
        role: "user",
        content: command
    });

    // Keep only the most recent 6 messages
    while (
        conversationHistory.length >
        MAX_HISTORY_MESSAGES
    ) {
        conversationHistory.shift();
    }

    const response = await fetch(
        FRIDAY.apiUrl,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                messages: conversationHistory
            })
        }
    );

    let data;

    try {

        data = await response.json();

    } catch (error) {

        throw new Error(
            "The AI server returned an invalid response."
        );

    }

    if (!response.ok) {

        throw new Error(
            data.error ||
            "The AI service returned an error."
        );

    }

    if (!data.reply) {

        throw new Error(
            "F.R.I.D.A.Y. received an empty response."
        );

    }

    // Save Friday's reply for conversation context
    conversationHistory.push({
        role: "assistant",
        content: data.reply
    });

    // Keep history within the limit after the reply
    while (
        conversationHistory.length >
        MAX_HISTORY_MESSAGES
    ) {
        conversationHistory.shift();
    }

    // Display search sources in the browser console
    if (
        Array.isArray(data.sources) &&
        data.sources.length > 0
    ) {

        console.log(
            "Tavily search sources:",
            data.sources
        );

    }

    return data.reply;
}


/* ==========================================
   PROCESS COMMAND
========================================== */

async function processCommand() {

    const command =
        commandInput.value.trim();

    if (!command) {

        updateStatus(
            "Please enter a command"
        );

        return;
    }

    // Prevent multiple requests at the same time
    if (sendButton.disabled) {
        return;
    }

    addMessage("You", command);

    commandInput.value = "";

    sendButton.disabled = true;
    voiceButton.disabled = true;

    updateStatus("Connecting to AI");

    coreDescription.textContent =
        "F.R.I.D.A.Y. is processing your request, Boss...";

    try {

        const reply =
            await getAIResponse(command);

        addMessage(
            "F.R.I.D.A.Y.",
            reply
        );

        coreDescription.textContent =
            reply;

        updateStatus(
            "AI system online"
        );

        speak(reply);

    } catch (error) {

        console.error(
            "F.R.I.D.A.Y. error:",
            error
        );

        const errorMessage =
            "I'm unable to connect to my AI brain right now, Boss. " +
            error.message;

        addMessage(
            "F.R.I.D.A.Y.",
            errorMessage
        );

        coreDescription.textContent =
            "AI connection error. Please check the system.";

        updateStatus(
            "Connection error"
        );

    } finally {

        sendButton.disabled = false;
        voiceButton.disabled = false;

        commandInput.focus();
    }
}


/* ==========================================
   VOICE OUTPUT
========================================== */

function speak(message) {

    if (!("speechSynthesis" in window)) {
        return;
    }

    window.speechSynthesis.cancel();

    const speech =
        new SpeechSynthesisUtterance(message);

    speech.rate = 1;
    speech.pitch = 1;
    speech.volume = 1;

    window.speechSynthesis.speak(speech);
}


/* ==========================================
   SEND BUTTON
========================================== */

sendButton.addEventListener(
    "click",
    processCommand
);


/* ==========================================
   ENTER KEY
========================================== */

commandInput.addEventListener(
    "keydown",
    function (event) {

        if (event.key === "Enter") {

            event.preventDefault();

            processCommand();
        }

    }
);


/* ==========================================
   VOICE INPUT
========================================== */

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

if (SpeechRecognition) {

    const recognition =
        new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    voiceButton.addEventListener(
        "click",
        function () {

            try {

                recognition.start();

                updateStatus("Listening");

            } catch (error) {

                updateStatus(
                    "Voice is already active"
                );

            }

        }
    );

    recognition.onresult = function (event) {

        const spokenText =
            event.results[0][0].transcript;

        commandInput.value =
            spokenText;

        processCommand();
    };

    recognition.onerror = function () {

        updateStatus(
            "Voice recognition unavailable"
        );

    };

    recognition.onend = function () {

        if (
            commandHint.textContent === "LISTENING"
        ) {

            updateStatus(
                "System ready"
            );

        }

    };

} else {

    voiceButton.addEventListener(
        "click",
        function () {

            updateStatus(
                "Voice recognition not supported"
            );

        }
    );

}


/* ==========================================
   NAVIGATION
========================================== */

const navLinks =
    document.querySelectorAll(".nav-link");

navLinks.forEach(function (link) {

    link.addEventListener(
        "click",
        function () {

            navLinks.forEach(function (item) {

                item.classList.remove("active");

            });

            link.classList.add("active");

        }
    );

});


/* ==========================================
   INITIALIZATION
========================================== */

updateStatus(
    "AI system ready"
);

coreDescription.textContent =
    "F.R.I.D.A.Y. 1.0 is online. Awaiting your command, Boss.";

console.log(
    "F.R.I.D.A.Y. 1.0 initialized by " +
    FRIDAY.creator
);
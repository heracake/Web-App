// --- AUTH CHECK ---
const loggedInUser = sessionStorage.getItem('loggedInUser');
if (!loggedInUser) {
    window.location.href = 'login.html';
}

// --- CONFIG ---
const API_URL = 'http://localhost:3000/api/parts';
const CRITICAL_QTY = 5;
const WARNING_QTY = 15;

let parts = []; 
let selectedPartName = null;

// --- CORE RENDERING LOGIC ---

function getStatus(quantity) {
    if (quantity <= CRITICAL_QTY) {
        return { status: "Critical", class: "status-critical", color: "#e74c3c" };
    } else if (quantity <= WARNING_QTY) {
        return { status: "Warning", class: "status-warning", color: "#f1c40f" };
    } else {
        return { status: "Good", class: "status-good", color: "#2ecc71" };
    }
}

async function fetchInventory() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to fetch inventory');
        parts = await response.json();
        renderInventory(document.getElementById("inventory-filter").value);
    } catch (error) {
        console.error('Error:', error);
        document.getElementById("inventory-list").innerHTML = `<p style="color:red">Error connecting to database. Ensure server is running.</p>`;
    }
}

function selectPart(partName) {
    selectedPartName = partName;
    document.querySelectorAll('.item').forEach(item => item.classList.remove('selected'));
    
    const selectedElement = document.querySelector(`.item[data-name="${partName}"]`);
    if (selectedElement) selectedElement.classList.add('selected');

    const controls = document.getElementById('controls');
    const itemNameSpan = document.getElementById('current-item-name');
    const part = parts.find(p => p.name === partName);

    if (part) {
        controls.style.display = 'block';
        itemNameSpan.textContent = part.name.charAt(0).toUpperCase() + part.name.slice(1);
        document.getElementById('control-message').textContent = ''; 
        controls.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function renderInventory(filterText = "") {
    const inventoryList = document.getElementById("inventory-list");
    inventoryList.innerHTML = "";

    const filter = filterText.toLowerCase();
    const filteredParts = parts.filter(part => part.name.toLowerCase().includes(filter));

    if (filteredParts.length === 0) {
        inventoryList.innerHTML = "<p>No inventory parts found.</p>";
        return;
    }

    filteredParts.forEach(part => {
        const statusInfo = getStatus(part.qty);
        const div = document.createElement("div");
        div.className = "item";
        div.setAttribute('data-name', part.name);
        div.addEventListener('click', () => selectPart(part.name));
        div.style.borderLeft = `8px solid ${statusInfo.color}`;

        const neatName = part.name.charAt(0).toUpperCase() + part.name.slice(1);

        div.innerHTML = `
            <h3>${neatName}</h3>
            <p>Quantity Left: <strong>${part.qty}</strong></p>
            <div class="status-label ${statusInfo.class}">${statusInfo.status}</div>
        `;
        inventoryList.appendChild(div);

        if (part.name === selectedPartName) {
            div.classList.add('selected');
        }
    });
}

async function updateStock(change) {
    const part = parts.find(p => p.name === selectedPartName);
    const messageDisplay = document.getElementById('control-message');
    if (!part) return;

    const newQty = part.qty + change;
    if (newQty < 0) {
        messageDisplay.textContent = `Error: Not enough stock. Only ${part.qty} available.`;
        messageDisplay.style.color = 'red';
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${part.name}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ qty: newQty })
        });

        if (!response.ok) throw new Error('Update failed');

        messageDisplay.textContent = `Success: Stock updated. New Quantity: ${newQty}`;
        messageDisplay.style.color = change > 0 ? 'green' : 'blue';
        await fetchInventory(); 
    } catch (error) {
        messageDisplay.textContent = "Error updating database.";
        messageDisplay.style.color = 'red';
    }
}

async function addComponent(name, qty) {
    const messageDisplay = document.getElementById('management-message');
    const lowerName = name.toLowerCase().trim();

    if (!lowerName || qty < 0) {
        messageDisplay.textContent = "Invalid input.";
        messageDisplay.style.color = 'red';
        return;
    }

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: lowerName, qty: qty })
        });

        const data = await response.json();
        if (!response.ok) {
            messageDisplay.textContent = `Error: ${data.error}`;
            messageDisplay.style.color = 'red';
        } else {
            messageDisplay.textContent = `Success: '${lowerName}' added.`;
            messageDisplay.style.color = 'green';
            document.getElementById('new-part-name-input').value = '';
            document.getElementById('new-part-qty-input').value = '1';
            await fetchInventory();
        }
    } catch (error) {
        console.error(error);
    }
}

async function deleteComponent() {
    const messageDisplay = document.getElementById('management-message');
    if (!selectedPartName) return;

    try {
        const response = await fetch(`${API_URL}/${selectedPartName}`, {
            method: 'DELETE'
        });
        if (!response.ok) throw new Error('Delete failed');

        messageDisplay.textContent = `Success: '${selectedPartName}' deleted.`;
        messageDisplay.style.color = 'blue';
        selectedPartName = null;
        document.getElementById('controls').style.display = 'none';
        await fetchInventory();
    } catch (error) {
        messageDisplay.textContent = "Error deleting from database.";
    }
}

// --- EVENT LISTENERS ---

document.getElementById("inventory-filter").addEventListener("input", (e) => renderInventory(e.target.value));
document.getElementById('use-button').addEventListener('click', () => {
    const qty = parseInt(document.getElementById('qty-input').value, 10);
    if (qty > 0) updateStock(-qty);
});
document.getElementById('restock-button').addEventListener('click', () => {
    const qty = parseInt(document.getElementById('qty-input').value, 10);
    if (qty > 0) updateStock(qty);
});
document.getElementById('add-part-button').addEventListener('click', () => {
    const name = document.getElementById('new-part-name-input').value;
    const qty = parseInt(document.getElementById('new-part-qty-input').value, 10);
    addComponent(name, qty);
});
document.getElementById('delete-part-button').addEventListener('click', deleteComponent);

// --- CHAT BOT LOGIC ---
const chatPanel = document.getElementById('chat-panel');
const chatToggleBtn = document.getElementById('chat-toggle-btn');
const chatCloseBtn = document.getElementById('chat-close-btn');
const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const chatSendBtn = document.getElementById('chat-send-btn');

const greetings = ["Hello there!", "Hi! Ready to track stock?", "Welcome!"];
const statusResponses = ["Green = Good, Yellow = Warning (<16), Red = Critical (<6)."];
const addPartResponses = ["Use the 'Inventory Management' section at the bottom to add parts."];
const defaultResponses = ["I can help with Status, Adding parts, or basic commands."];

function getRandomResponse(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function toggleChatPanel() {
    chatPanel.classList.toggle('hidden');
    if (!chatPanel.classList.contains('hidden')) chatInput.focus();
}

function displayMessage(text, sender) {
    const div = document.createElement('div');
    div.className = `message ${sender}-message`;
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function handleSendMessage() {
    const txt = chatInput.value.trim();
    if (!txt) return;
    displayMessage(txt, 'user');
    
    let botResponse = getRandomResponse(defaultResponses);
    const low = txt.toLowerCase();
    if (low.includes("status")) botResponse = getRandomResponse(statusResponses);
    else if (low.includes("add")) botResponse = getRandomResponse(addPartResponses);
    else if (low.includes("hello")) botResponse = getRandomResponse(greetings);

    setTimeout(() => displayMessage(botResponse, 'bot'), 800);
    chatInput.value = '';
}

chatToggleBtn.addEventListener('click', toggleChatPanel);
chatCloseBtn.addEventListener('click', toggleChatPanel);
chatSendBtn.addEventListener('click', handleSendMessage);
chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleSendMessage(); });

// --- LOGOUT ---
document.getElementById('logout-btn').addEventListener('click', () => {
    sessionStorage.removeItem('loggedInUser');
    window.location.href = 'login.html';
});

// INIT
document.addEventListener("DOMContentLoaded", () => {
    // Show welcome message
    const welcomeEl = document.getElementById('welcome-user');
    if (welcomeEl && loggedInUser) {
        welcomeEl.textContent = `Welcome, ${loggedInUser}`;
    }
    fetchInventory();
    document.getElementById('controls').style.display = 'none';
    chatPanel.classList.add('hidden');
});
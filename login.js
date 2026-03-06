const API_BASE = 'http://localhost:3000/api';

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const toggleLink = document.getElementById('toggle-link');
const toggleText = document.getElementById('toggle-text');

// If already logged in, go straight to inventory
if (sessionStorage.getItem('loggedInUser')) {
    window.location.href = 'index.html';
}

// Toggle between Login and Register forms
toggleLink.addEventListener('click', (e) => {
    e.preventDefault();
    const showingLogin = loginForm.style.display !== 'none';

    if (showingLogin) {
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
        toggleText.innerHTML = 'Already have an account? <a href="#" id="toggle-link">Sign in</a>';
    } else {
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
        toggleText.innerHTML = 'Don\'t have an account? <a href="#" id="toggle-link">Create one</a>';
    }

    // Re-attach listener to new link element
    document.getElementById('toggle-link').addEventListener('click', arguments.callee.bind(null, e));
});

// Handle LOGIN
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('login-message');
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;

    if (!username || !password) {
        msg.textContent = 'Please fill in both fields.';
        msg.style.color = '#e74c3c';
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();

        if (!res.ok) {
            msg.textContent = data.error;
            msg.style.color = '#e74c3c';
        } else {
            msg.textContent = 'Login successful! Redirecting...';
            msg.style.color = '#2ecc71';
            sessionStorage.setItem('loggedInUser', data.username);
            setTimeout(() => { window.location.href = 'index.html'; }, 800);
        }
    } catch (err) {
        msg.textContent = 'Could not connect to server. Is it running?';
        msg.style.color = '#e74c3c';
    }
});

// Handle REGISTER
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('register-message');
    const username = document.getElementById('reg-username').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-password-confirm').value;

    if (!username || !password || !confirm) {
        msg.textContent = 'Please fill in all fields.';
        msg.style.color = '#e74c3c';
        return;
    }
    if (password !== confirm) {
        msg.textContent = 'Passwords do not match.';
        msg.style.color = '#e74c3c';
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();

        if (!res.ok) {
            msg.textContent = data.error;
            msg.style.color = '#e74c3c';
        } else {
            msg.textContent = 'Account created! You can now sign in.';
            msg.style.color = '#2ecc71';
            // Switch back to login form after short delay
            setTimeout(() => {
                registerForm.style.display = 'none';
                loginForm.style.display = 'block';
                toggleText.innerHTML = 'Don\'t have an account? <a href="#" id="toggle-link">Create one</a>';
            }, 1500);
        }
    } catch (err) {
        msg.textContent = 'Could not connect to server. Is it running?';
        msg.style.color = '#e74c3c';
    }
});

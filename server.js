const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const db = require('./db');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('.')); // Serves index.html, login.html, etc.

// ========================
// AUTH ROUTES
// ========================

// REGISTER a new user
app.post('/api/register', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required.' });
    }
    if (username.length < 3 || username.length > 50) {
        return res.status(400).json({ error: 'Username must be 3-50 characters.' });
    }
    if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    try {
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        const sql = 'INSERT INTO users (username, password_hash) VALUES (?, ?)';
        db.query(sql, [username, passwordHash], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ error: 'Username already taken.' });
                }
                return res.status(500).json({ error: 'Registration failed.' });
            }
            res.json({ message: 'Account created successfully!' });
        });
    } catch (err) {
        res.status(500).json({ error: 'Server error during registration.' });
    }
});

// LOGIN an existing user
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required.' });
    }

    const sql = 'SELECT * FROM users WHERE username = ?';
    db.query(sql, [username], async (err, results) => {
        if (err) return res.status(500).json({ error: 'Login failed.' });

        if (results.length === 0) {
            return res.status(401).json({ error: 'Invalid username or password.' });
        }

        const user = results[0];
        const isMatch = await bcrypt.compare(password, user.password_hash);

        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid username or password.' });
        }

        res.json({ message: 'Login successful!', username: user.username });
    });
});

// ========================
// INVENTORY ROUTES
// ========================

// GET all parts
app.get('/api/parts', (req, res) => {
    db.query('SELECT * FROM components ORDER BY name ASC', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// ADD new part
app.post('/api/parts', (req, res) => {
    const { name, qty } = req.body;
    const sql = 'INSERT INTO components (name, qty) VALUES (?, ?)';
    db.query(sql, [name, qty], (err, result) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'Part already exists.' });
            }
            return res.status(500).json({ error: err.message });
        }
        res.json({ message: 'Part added', id: result.insertId });
    });
});

// UPDATE part quantity
app.put('/api/parts/:name', (req, res) => {
    const { qty } = req.body;
    const name = req.params.name;
    
    const sql = 'UPDATE components SET qty = ? WHERE name = ?';
    db.query(sql, [qty, name], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Stock updated' });
    });
});

// DELETE part
app.delete('/api/parts/:name', (req, res) => {
    const name = req.params.name;
    const sql = 'DELETE FROM components WHERE name = ?';
    db.query(sql, [name], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Part deleted' });
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
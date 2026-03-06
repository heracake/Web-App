const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',       // CHANGE THIS
    password: 'qweqwe123',       // CHANGE THIS
    database: 'university_inventory'
});

connection.connect(error => {
    if (error) {
        console.error("Database connection failed: " + error.stack);
        return;
    }
    console.log("Connected to MySQL database.");
});

module.exports = connection;
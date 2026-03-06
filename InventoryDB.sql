-- 1. DELETE and Recreate the database for a clean, correct start
DROP DATABASE IF EXISTS university_inventory;

-- 2. Create the new database
CREATE DATABASE university_inventory;
USE university_inventory;

-- 3. Create the table with the CORRECT 'qty' column
CREATE TABLE components (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    qty INT NOT NULL DEFAULT 0 CHECK (qty >= 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Insert the data using the correct 'qty' column name
INSERT INTO components (name, qty) VALUES 
    ('bearing', 25), ('motor', 3), ('filter', 18), ('pump', 8), ('gearbox', 1),
    ('valve', 22), ('compressor', 14), ('belt', 30), ('sensor', 4), ('coupling', 10),
    ('seal', 45), ('relay', 6), ('actuator', 0), ('fuse', 50), ('switch', 12);
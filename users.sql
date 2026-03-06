-- Run this in MySQL Workbench AFTER running InventoryDB.sql
-- This adds a users table to your existing database

USE university_inventory;

-- Create the users table for login/registration
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

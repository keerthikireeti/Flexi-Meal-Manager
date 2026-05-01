require('dotenv').config();
const mysql = require('mysql2/promise');

async function setupDatabase() {
  try {
    console.log('Connecting to MySQL Server...');
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'keerthi',
      multipleStatements: true // allow running multiple queries
    });

    console.log('Successfully connected to MySQL Server!');
    
    const dbName = process.env.DB_NAME || 'flexi_meal';
    console.log(`Creating database ${dbName}...`);

    const sql = `
CREATE DATABASE IF NOT EXISTS \`${dbName}\`;
USE \`${dbName}\`;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS meals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    type ENUM('Breakfast', 'Lunch', 'Dinner') NOT NULL,
    date DATE NOT NULL,
    menu_items TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    meal_type ENUM('Breakfast', 'Lunch', 'Dinner') NOT NULL,
    date DATE NOT NULL,
    status ENUM('booked', 'cancelled') DEFAULT 'booked',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_booking (user_id, meal_type, date)
);

CREATE TABLE IF NOT EXISTS payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('success', 'failed') DEFAULT 'success',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

INSERT IGNORE INTO users (id, name, email, password, role) VALUES 
(1, 'Admin', 'admin@fleximeal.com', '$2a$10$X8O9.W1U6J41.bT3sZzFfeD4z22c.E5O79B9XyI63i3l1J5Z0/iZq', 'admin');
    `;

    await connection.query(sql);
    console.log(`Database "${dbName}" and tables created successfully!`);
    
    await connection.end();
  } catch (error) {
    console.error('Failed to setup database:', error);
  }
}

setupDatabase();

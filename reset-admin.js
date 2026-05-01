norequire('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function resetAdmin() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'keerthi',
      database: process.env.DB_NAME || 'flexi_meal',
    });

    console.log('Resetting Admin credentials...');

    const email = 'admin@fleximeal.com';
    const password = 'admin123';
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Delete existing admin if any to avoid conflict with INSERT IGNORE or duplicate keys
    await connection.query('DELETE FROM users WHERE email = ?', [email]);

    // Insert fresh admin
    await connection.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      ['Admin', email, hashedPassword, 'admin']
    );

    console.log('Admin account has been reset/created successfully!');
    console.log('Email: admin@fleximeal.com');
    console.log('Password: admin123');

    await connection.end();
  } catch (error) {
    console.error('Failed to reset admin:', error);
  }
}

resetAdmin();

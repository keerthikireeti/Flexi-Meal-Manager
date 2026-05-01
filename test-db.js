require('dotenv').config();
const mysql = require('mysql2/promise');

async function testConnection() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'fleximeal',
    });
    console.log('Successfully connected to the database.');
    
    const [rows] = await connection.query('SHOW TABLES');
    console.log('Tables:', rows);
    
    await connection.end();
  } catch (error) {
    console.error('Database connection failed:');
    console.error(error);
  }
}

testConnection();

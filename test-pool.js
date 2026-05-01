require('dotenv').config();
const pool = require('./config/db');

async function testPool() {
  try {
    const connection = await pool.getConnection();
    console.log('Successfully connected to the database through the pool!');
    connection.release();
    process.exit(0);
  } catch (error) {
    console.error('Database connection failed:', error.message);
    process.exit(1);
  }
}

testPool();

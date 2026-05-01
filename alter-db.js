require('dotenv').config();
const mysql = require('mysql2/promise');

async function alterDatabase() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'keerthi',
      database: process.env.DB_NAME || 'flexi_meal',
    });
    
    console.log('Adding new columns to meals table...');
    
    const queries = [
      "ALTER TABLE meals ADD COLUMN price DECIMAL(10,2) NOT NULL DEFAULT 0.00",
      "ALTER TABLE meals ADD COLUMN available_spots INT NOT NULL DEFAULT 50",
      "ALTER TABLE meals ADD COLUMN is_available BOOLEAN NOT NULL DEFAULT TRUE"
    ];
    
    for (let q of queries) {
      try {
        await connection.query(q);
        console.log("Executed:", q);
      } catch (err) {
        if (err.code === 'ER_DUP_FIELDNAME') {
          console.log("Column already exists, skipping...");
        } else {
          throw err;
        }
      }
    }
    
    console.log('Database updated successfully!');
    await connection.end();
  } catch (error) {
    console.error('Failed to alter database:', error);
  }
}

alterDatabase();

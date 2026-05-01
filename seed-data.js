require('dotenv').config();
const mysql = require('mysql2/promise');

async function seedData() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'keerthi',
      database: process.env.DB_NAME || 'flexi_meal',
    });

    console.log('Seeding Indian meal data...');

    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

    const sampleMeals = [
      ['Breakfast', today, 'Masala Dosa, Sambar, Coconut Chutney', 80.00, 45, true],
      ['Lunch', today, 'North Indian Thali (Dal, Paneer, Roti, Rice, Sweet)', 150.00, 30, true],
      ['Dinner', today, 'Butter Chicken with Garlic Naan', 220.00, 25, true],
      ['Breakfast', tomorrow, 'Idli Vada with Sambar', 60.00, 50, true],
      ['Lunch', tomorrow, 'Hyderabadi Chicken Biryani with Raita', 180.00, 40, true],
      ['Dinner', tomorrow, 'Dal Tadka, Jeera Rice, Mixed Veg', 120.00, 35, true],
    ];

    const query = 'INSERT IGNORE INTO meals (type, date, menu_items, price, available_spots, is_available) VALUES (?, ?, ?, ?, ?, ?)';

    for (const meal of sampleMeals) {
      await connection.query(query, meal);
    }

    console.log('Sample data seeded successfully!');
    await connection.end();
  } catch (error) {
    console.error('Failed to seed data:', error);
  }
}

seedData();

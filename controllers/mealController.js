const pool = require('../config/db');

// @desc    Get all menu items
// @route   GET /api/meals
// @access  Public
const getMeals = async (req, res) => {
  try {
    const [meals] = await pool.query('SELECT * FROM meals ORDER BY date ASC');
    res.json(meals);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create a menu item
// @route   POST /api/meals
// @access  Private/Admin
const createMeal = async (req, res) => {
  const { type, date, menu_items, price, available_spots, is_available } = req.body;
  try {
    const [result] = await pool.query(
      'INSERT INTO meals (type, date, menu_items, price, available_spots, is_available) VALUES (?, ?, ?, ?, ?, ?)',
      [type, date, menu_items, price || 0.00, available_spots || 50, is_available !== undefined ? is_available : true]
    );
    res.status(201).json({ id: result.insertId, type, date, menu_items, price, available_spots, is_available });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update a menu item
// @route   PUT /api/meals/:id
// @access  Private/Admin
const updateMeal = async (req, res) => {
  const { type, date, menu_items, price, available_spots, is_available } = req.body;
  try {
    await pool.query(
      'UPDATE meals SET type = ?, date = ?, menu_items = ?, price = ?, available_spots = ?, is_available = ? WHERE id = ?',
      [type, date, menu_items, price, available_spots, is_available, req.params.id]
    );
    res.json({ message: 'Meal updated' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete a menu item
// @route   DELETE /api/meals/:id
// @access  Private/Admin
const deleteMeal = async (req, res) => {
  try {
    await pool.query('DELETE FROM meals WHERE id = ?', [req.params.id]);
    res.json({ message: 'Meal removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getMeals, createMeal, updateMeal, deleteMeal };

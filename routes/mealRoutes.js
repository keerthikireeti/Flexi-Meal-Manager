const express = require('express');
const router = express.Router();
const { getMeals, createMeal, updateMeal, deleteMeal } = require('../controllers/mealController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').get(getMeals).post(protect, admin, createMeal);
router.route('/:id').put(protect, admin, updateMeal).delete(protect, admin, deleteMeal);

module.exports = router;

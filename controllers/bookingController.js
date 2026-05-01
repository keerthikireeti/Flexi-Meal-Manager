const pool = require('../config/db');

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Private
const createBooking = async (req, res) => {
  const { meal_type, date } = req.body;
  const user_id = req.user.id;

  try {
    // 1. Check if the meal exists and is available
    const [meals] = await pool.query(
      'SELECT * FROM meals WHERE type = ? AND date = ?',
      [meal_type, date]
    );

    if (meals.length === 0) {
      return res.status(404).json({ message: 'Meal not found for this date' });
    }

    const meal = meals[0];

    if (!meal.is_available) {
      return res.status(400).json({ message: 'This meal is currently not available for booking' });
    }

    if (meal.available_spots <= 0) {
      return res.status(400).json({ message: 'This meal is sold out' });
    }

    // 2. Create the booking
    const [result] = await pool.query(
      'INSERT INTO bookings (user_id, meal_type, date) VALUES (?, ?, ?)',
      [user_id, meal_type, date]
    );

    // 3. Decrement available spots
    await pool.query(
      'UPDATE meals SET available_spots = available_spots - 1 WHERE id = ?',
      [meal.id]
    );

    res.status(201).json({ id: result.insertId, user_id, meal_type, date, status: 'booked' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'You have already booked this meal type on this date' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get user bookings
// @route   GET /api/bookings/mybookings
// @access  Private
const getMyBookings = async (req, res) => {
  try {
    const [bookings] = await pool.query(
      'SELECT * FROM bookings WHERE user_id = ? ORDER BY date DESC',
      [req.user.id]
    );
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Cancel a booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
const cancelBooking = async (req, res) => {
  try {
    const [bookingResults] = await pool.query('SELECT * FROM bookings WHERE id = ?', [req.params.id]);
    
    if (bookingResults.length === 0) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const booking = bookingResults[0];

    if (booking.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ message: 'Not authorized to cancel this booking' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking is already cancelled' });
    }

    // 1. Cancel the booking
    await pool.query('UPDATE bookings SET status = "cancelled" WHERE id = ?', [req.params.id]);

    // 2. Increment available spots
    await pool.query(
      'UPDATE meals SET available_spots = available_spots + 1 WHERE type = ? AND date = ?',
      [booking.meal_type, booking.date]
    );

    res.json({ message: 'Booking cancelled' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get all bookings (Admin report)
// @route   GET /api/bookings
// @access  Private/Admin
const getAllBookings = async (req, res) => {
  try {
    const [bookings] = await pool.query(
      `SELECT b.id, b.meal_type, b.date, b.status, u.name as user_name, u.email as user_email
       FROM bookings b
       JOIN users u ON b.user_id = u.id
       ORDER BY b.date DESC`
    );
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { createBooking, getMyBookings, cancelBooking, getAllBookings };

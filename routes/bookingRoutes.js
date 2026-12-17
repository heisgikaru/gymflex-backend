const express = require('express');
const router = express.Router();

// Import the exact function names we defined in bookingController.js
const { 
    createBooking, 
    getUserBookings, 
    cancelBooking 
} = require('../controllers/bookingController');

// Import the authentication middleware
const { protect } = require('../middleware/authMiddleware');

// @route   POST /api/bookings
// @desc    Create a new booking
router.post('/', protect, createBooking);

// @route   GET /api/bookings/my-bookings
// @desc    Get all bookings for the logged-in user
router.get('/my-bookings', protect, getUserBookings);

// @route   DELETE /api/bookings/:id
// @desc    Cancel a specific booking
router.delete('/:id', protect, cancelBooking);
// 4. CLIENT BOOKINGS: Fetch all passes booked by the logged-in client with live approval status
router.get('/my-bookings', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('gym', 'name description dayPassPrice')
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);
  } catch (error) {
    console.error('Fetch Client Bookings Error:', error.message);
    res.status(500).json({ message: 'Failed to load your bookings' });
  }
});
module.exports = router;
const Booking = require('../models/Booking');
const Gym = require('../models/Gym');

// @desc    Create a new pass booking
// @route   POST /api/bookings
// @access  Private (Client only)
const createBooking = async (req, res) => {
    try {
        const { gymId, bookingDate, passPrice } = req.body;

        if (!gymId || !bookingDate) {
            return res.status(400).json({ message: 'Gym ID and booking date are required.' });
        }

        const gym = await Gym.findById(gymId);
        if (!gym) {
            return res.status(404).json({ message: 'Gym not found' });
        }

        // 1. Check if gym is already fully booked
        if (gym.capacityLimit <= 0) {
            return res.status(400).json({ message: 'Sorry, this gym is completely fully booked!' });
        }

        const finalPrice = Number(passPrice ?? gym.dayPassPrice ?? 0);

        // 2. Create the booking document
        const booking = new Booking({
            user: req.user._id || req.user.id,
            gym: gymId,
            bookingDate: new Date(bookingDate),
            passPrice: finalPrice
        });

        await booking.save();
        

        // 3. REDUCE THE GYM'S CAPACITY BY 1 AND SAVE
        if (gym.capacityLimit > 0) {
             gym.capacityLimit -= 1;
             await gym.save();
        }

        res.status(201).json({
            message: 'Booking successful!',
            booking,
            remainingCapacity: gym.capacityLimit
        });
    } catch (error) {
        console.error('Error creating booking:', error);
        res.status(400).json({ message: error.message || 'Error creating booking' });
    }
};

// @desc    Get bookings for logged-in user
// @route   GET /api/bookings/my-bookings
// @access  Private
const getUserBookings = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        const bookings = await Booking.find({ user: userId }).populate('gym', 'name location dayPassPrice');
        res.status(200).json(bookings);
    } catch (error) {
        console.error('Error fetching bookings:', error);
        res.status(500).json({ message: 'Server error fetching bookings' });
    }
};

// @desc    Cancel a booking
// @route   DELETE /api/bookings/:id
// @access  Private
const cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        if (booking.user.toString() !== (req.user._id || req.user.id).toString()) {
            return res.status(403).json({ message: 'Not authorized to cancel this booking' });
        }

        booking.status = 'cancelled';
        await booking.save();

        res.status(200).json({ message: 'Booking cancelled successfully' });
    } catch (error) {
        console.error('Error cancelling booking:', error);
        res.status(500).json({ message: 'Server error cancelling booking' });
    }
};

module.exports = {
    createBooking,
    getUserBookings,
    cancelBooking
};
const express = require('express');
const axios = require('axios');
const Booking = require('../models/Booking');
const Gym = require('../models/Gym');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();
const PAYSTACK_BASE = 'https://api.paystack.co';

// 1. Verify paystack payment & Que for Host Approval
router.post('/verify', protect, async (req, res) => {
  try {
    const { reference, gymId, passType, bookingDate, amountKES, paymentMethod } = req.body;

    const gym = await Gym.findById(gymId);
    if (!gym) return res.status(404).json({ message: 'Gym not found' });
    if (gym.capacityLimit !== undefined && gym.capacityLimit <= 0) {
      return res.status(400).json({ message: 'Gym is currently at full capacity' });
    }

    const verifyRes = await axios.get(`${PAYSTACK_BASE}/transaction/verify/${reference}`, {
      headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` }
    });

    if (verifyRes.data?.data?.status !== 'success') {
      return res.status(400).json({ message: 'Transaction could not be verified' });
    }

    const existingBooking = await Booking.findOne({ paymentReference: reference });
    if (existingBooking) return res.status(200).json({ pass: existingBooking });

    const newBooking = await Booking.create({
      user: req.user._id,
      gym: gymId,
      passType: passType || 'Day Pass',
      bookingDate: bookingDate || new Date(),
      amountKES,
      paymentMethod,
      paymentReference: reference,
      paymentStatus: 'PAID',
      hostApprovalStatus: 'PENDING_HOST_APPROVAL',
      status: 'INACTIVE'
    });

    res.status(201).json({
      message: 'Payment verified! Sent to Gym Host for approval.',
      pass: newBooking
    });
  } catch (error) {
    console.error('Paystack Verify Error:', error.response?.data || error.message);
    res.status(500).json({ message: error.message || 'Payment verification failed' });
  }
});

// 2. Host Prompt Polling: Fetch incoming paid bookings waiting for Host confirmation
router.get('/host/pending', protect, authorize('host'), async (req, res) => {
  try {
    const hostGyms = await Gym.find({
      $or: [{ host: req.user._id }, { owner: req.user._id }, { user: req.user._id }]
    }).select('_id');
    const gymIds = hostGyms.map((g) => g._id);

    const pendingBookings = await Booking.find({
      gym: { $in: gymIds },
      paymentStatus: 'PAID',
      hostApprovalStatus: 'PENDING_HOST_APPROVAL'
    })
      .populate('user', 'name email')
      .populate('gym', 'name capacityLimit')
      .sort({ createdAt: -1 });

    res.status(200).json(pendingBookings);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load pending host approvals' });
  }
});

// 3. Host Action: Approve (Activate Pass + Reduce Available Capacity) or Decline
router.patch('/host/respond/:passId', protect, authorize('host'), async (req, res) => {
  try {
    const { action } = req.body;
    const booking = await Booking.findById(req.params.passId).populate('gym');

    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    if (action === 'APPROVED') {
      if (booking.gym.capacityLimit !== undefined && booking.gym.capacityLimit <= 0) {
        return res.status(400).json({ message: 'Cannot approve: Gym is at full capacity' });
      }

      const daysMap = { 'Day Pass': 1, '1 Month': 30, '6 Months': 180, '1 Year': 365 };
      const expiry = new Date();
      expiry.setDate(expiry.getDate() + (daysMap[booking.passType] || 1));

      booking.hostApprovalStatus = 'APPROVED';
      booking.status = 'ACTIVE';
      booking.expiresAt = expiry;
      await booking.save();

      await Gym.findByIdAndUpdate(booking.gym._id, { $inc: { capacityLimit: -1 } });

      return res.status(200).json({ message: 'Pass approved and capacity updated!', pass: booking });
    }

    booking.hostApprovalStatus = 'DECLINED';
    booking.paymentStatus = 'REFUNDED';
    booking.status = 'INACTIVE';
    await booking.save();

    return res.status(200).json({ message: 'Booking declined and marked for refund.', pass: booking });
  } catch (error) {
    res.status(500).json({ message: 'Failed to process host response' });
  }
});

// 4. Client Bookings: Fetch all passes booked by the logged-in client with live approval status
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
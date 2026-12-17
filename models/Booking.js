const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  gym: { type: mongoose.Schema.Types.ObjectId, ref: 'Gym', required: true },
  bookingDate: { type: Date, required: true },
  passType: {
    type: String,
    enum: ['Day Pass', '1 Month', '6 Months', '1 Year'],
    default: 'Day Pass'
  },
  amountKES: { type: Number, required: true },
  paymentMethod: {
    type: String,
    enum: ['mpesa', 'card'],
    required: true
  },
  paymentReference: { type: String, unique: true, required: true },
  paymentStatus: {
    type: String,
    enum: ['PENDING', 'PAID', 'FAILED', 'REFUNDED'],
    default: 'PENDING'
  },
  hostApprovalStatus: {
    type: String,
    enum: ['PENDING_HOST_APPROVAL', 'APPROVED', 'DECLINED'],
    default: 'PENDING_HOST_APPROVAL'
  },
  status: {
    type: String,
    enum: ['INACTIVE', 'ACTIVE', 'EXPIRED'],
    default: 'INACTIVE'
  },
  expiresAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
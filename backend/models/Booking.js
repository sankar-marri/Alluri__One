const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  bookingId: { type: String, required: true, unique: true },
  userPhone: { type: String, required: true },
  userName: { type: String, default: 'Passenger' },
  from: { type: String, default: 'Paderu' },
  to: { type: String, required: true },
  fare: { type: Number, required: true },
  isFree: { type: Boolean, default: false },
  qr: { type: String },
  status: { type: String, enum: ['Active', 'Used', 'Cancelled'], default: 'Active' },
  busNo: { type: String, default: 'AP-31-Z-1234' },
  journeyDate: { type: String, default: () => new Date().toISOString().split('T')[0] },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Booking || mongoose.model('Booking', BookingSchema);

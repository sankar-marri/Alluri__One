const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
  bookingId: { type: String, required: true },
  userPhone: { type: String },
  method: { type: String, default: 'UPI' },
  amount: { type: Number, required: true },
  status: { type: String, default: 'SUCCESS' },
  transactionId: { type: String, default: () => 'TXN-' + Date.now() },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Payment || mongoose.model('Payment', PaymentSchema);

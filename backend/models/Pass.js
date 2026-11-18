const mongoose = require('mongoose');

const PassSchema = new mongoose.Schema({
  passId: { type: String, required: true, unique: true },
  userPhone: { type: String, required: true },
  userName: { type: String, required: true },
  passType: { type: String, enum: ['Student Pass', 'Monthly Pass'], default: 'Monthly Pass' },
  from: { type: String, default: 'Paderu' },
  to: { type: String, required: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  status: { type: String, default: 'Active' },
  qr: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Pass || mongoose.model('Pass', PassSchema);

const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true, unique: true },
  aadhaarLast4: { type: String, required: true },
  gender: { type: String, enum: ['Female', 'Male', 'Other'], default: 'Female' },
  language: { type: String, default: 'telugu' },
  emergencyContact: { type: String, required: true },
  role: { type: String, enum: ['passenger', 'conductor', 'admin'], default: 'passenger' },
  assignedBus: { type: String, default: '' },
  staffId: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.User || mongoose.model('User', UserSchema);

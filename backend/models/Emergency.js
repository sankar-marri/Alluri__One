const mongoose = require('mongoose');

const EmergencySchema = new mongoose.Schema({
  userPhone: { type: String, default: 'Anonymous / Guest' },
  type: { type: String, default: 'SOS Distress' },
  lat: { type: Number, default: 18.0821 },
  lng: { type: Number, default: 82.6700 },
  calledNumber: { type: String, default: '112' },
  status: { type: String, default: 'DISPATCHED' },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Emergency || mongoose.model('Emergency', EmergencySchema);

const mongoose = require('mongoose');

const BusSchema = new mongoose.Schema({
  busNo: { type: String, required: true, unique: true },
  route: { type: String, required: true },
  driver: { type: String, default: 'Ramu Naidu' },
  liveLat: { type: Number, default: 18.0821 },
  liveLng: { type: Number, default: 82.6700 },
  speed: { type: Number, default: 38 },
  nextStop: { type: String, default: 'Minumuluru' },
  etaMinutes: { type: Number, default: 10 },
  status: { type: String, default: 'En Route' },
  stops: [{ type: String }],
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Bus || mongoose.model('Bus', BusSchema);

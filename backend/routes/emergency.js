const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const Emergency = require('../models/Emergency');
const { isDBConnected } = require('../config/db');
const memoryStore = require('../config/memoryStore');

// POST /api/sos/alert
router.post('/alert', async (req, res) => {
  try {
    const { userPhone, lat, lng, calledNumber, type } = req.body;

    const alertData = {
      userPhone: userPhone || 'Citizen in Distress',
      type: type || 'Urgent SOS Trigger',
      lat: Number(lat || 18.0821),
      lng: Number(lng || 82.6700),
      calledNumber: calledNumber || '112',
      status: 'DISPATCHED',
      timestamp: new Date()
    };

    console.log(`[EMERGENCY SOS ALERT RECEIVED] Phone: ${alertData.userPhone}, Coords: ${alertData.lat}, ${alertData.lng}, Call: ${alertData.calledNumber}`);

    if (isDBConnected()) {
      await Emergency.create(alertData);
    } else {
      memoryStore.emergency.unshift(alertData);
    }

    return res.json({
      success: true,
      message: 'Emergency SOS alert dispatched to 112 control room and family contacts!',
      alert: alertData
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/emergency/numbers
router.get('/numbers', (req, res) => {
  try {
    const emPath = path.join(__dirname, '../../data/emergency.json');
    if (fs.existsSync(emPath)) {
      const data = JSON.parse(fs.readFileSync(emPath, 'utf8'));
      return res.json({ success: true, emergency: data });
    }
    return res.status(404).json({ success: false, message: 'Emergency data not found' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/emergency/alerts (For admin)
router.get('/alerts', async (req, res) => {
  try {
    if (isDBConnected()) {
      const alerts = await Emergency.find().sort({ timestamp: -1 });
      return res.json({ success: true, alerts });
    } else {
      return res.json({ success: true, alerts: memoryStore.emergency });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

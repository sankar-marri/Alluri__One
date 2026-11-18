const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Pass = require('../models/Pass');
const { isDBConnected } = require('../config/db');
const memoryStore = require('../config/memoryStore');

let counter = 100;

// POST /api/booking/create
router.post('/create', async (req, res) => {
  try {
    const { userPhone, userName, from, to, fare, gender, busNo, journeyDate } = req.body;

    if (!to) {
      return res.status(400).json({ success: false, message: 'Destination is required.' });
    }

    counter++;
    const bookingId = `ALLURI-${String(counter).padStart(3, '0')}`;
    const isFemale = (gender && gender.toLowerCase() === 'female');
    const finalFare = isFemale ? 0 : Number(fare || 40);
    const assignedBus = busNo || 'AP-31-Z-1234';
    const dateStr = journeyDate || new Date().toISOString().split('T')[0];

    const qrData = `TICKET:${bookingId}|FROM:${from || 'Paderu'}|TO:${to}|BUS:${assignedBus}|FARE:${finalFare}|DATE:${dateStr}`;

    const bookingData = {
      bookingId,
      userPhone: userPhone || '9876543210',
      userName: userName || 'Passenger',
      from: from || 'Paderu',
      to,
      fare: finalFare,
      isFree: isFemale,
      qr: qrData,
      status: 'Active',
      busNo: assignedBus,
      journeyDate: dateStr,
      createdAt: new Date()
    };

    if (isDBConnected()) {
      const doc = await Booking.create(bookingData);
      return res.json({ success: true, booking: doc, message: 'Ticket booked successfully!' });
    } else {
      memoryStore.bookings.unshift(bookingData);
      return res.json({ success: true, booking: bookingData, message: 'Ticket booked successfully (Local Mode)!' });
    }
  } catch (err) {
    console.error('Booking create error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/booking/my-tickets
router.get('/my-tickets', async (req, res) => {
  try {
    const { phone } = req.query;

    if (isDBConnected()) {
      const query = phone ? { userPhone: phone } : {};
      const tickets = await Booking.find(query).sort({ createdAt: -1 });
      return res.json({ success: true, tickets });
    } else {
      let tickets = memoryStore.bookings;
      if (phone) {
        tickets = tickets.filter(t => t.userPhone === phone);
      }
      return res.json({ success: true, tickets });
    }
  } catch (err) {
    console.error('My-tickets error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/booking/scan-verify (Bus OTP Demo)
router.post('/scan-verify', async (req, res) => {
  try {
    const { bookingId, busOtp, busNo } = req.body;

    if (busOtp !== '1234') {
      return res.status(400).json({ success: false, message: 'Invalid Bus OTP! Use Demo OTP: 1234' });
    }

    if (isDBConnected()) {
      const booking = await Booking.findOne({ bookingId });
      if (booking) {
        booking.status = 'Used';
        await booking.save();
        return res.json({ success: true, message: `Ticket ${bookingId} verified and validated on Bus ${busNo || 'AP-31-Z-1234'}!` });
      }
    } else {
      const b = memoryStore.bookings.find(item => item.bookingId === bookingId);
      if (b) {
        b.status = 'Used';
      }
      return res.json({ success: true, message: `Ticket ${bookingId || 'DEMO'} validated on Bus ${busNo || 'AP-31-Z-1234'}!` });
    }

    return res.json({ success: true, message: 'Bus OTP 1234 accepted! Ticket validated.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/booking/pass/create
router.post('/pass/create', async (req, res) => {
  try {
    const { passType, from, to, startDate, userPhone, userName } = req.body;

    const start = startDate ? new Date(startDate) : new Date();
    const end = new Date(start);
    end.setDate(end.getDate() + 30);

    const passId = `PASS-ASR-${Date.now().toString().slice(-6)}`;
    const passData = {
      passId,
      userPhone: userPhone || '9876543210',
      userName: userName || 'Pass Holder',
      passType: passType || 'Monthly Pass',
      from: from || 'Paderu',
      to: to || 'Araku',
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0],
      status: 'Active',
      qr: `PASS:${passId}|${from || 'Paderu'}|${to || 'Araku'}|VALID:${end.toISOString().split('T')[0]}`,
      createdAt: new Date()
    };

    if (isDBConnected()) {
      const doc = await Pass.create(passData);
      return res.json({ success: true, pass: doc });
    } else {
      memoryStore.passes.unshift(passData);
      return res.json({ success: true, pass: passData });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

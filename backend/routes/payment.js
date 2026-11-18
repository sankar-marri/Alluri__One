const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');
const { isDBConnected } = require('../config/db');
const memoryStore = require('../config/memoryStore');

// POST /api/payment/verify
router.post('/verify', async (req, res) => {
  try {
    const { bookingId, method, amount, userPhone } = req.body;

    const txnId = `TXN-UPI-${Date.now().toString().slice(-8)}`;
    const paymentRecord = {
      bookingId: bookingId || 'ALLURI-DEMO',
      userPhone: userPhone || '9876543210',
      method: method || 'UPI',
      amount: Number(amount || 0),
      status: 'SUCCESS',
      transactionId: txnId,
      createdAt: new Date()
    };

    if (isDBConnected()) {
      await Payment.create(paymentRecord);
    } else {
      memoryStore.payments.push(paymentRecord);
    }

    return res.json({
      success: true,
      message: 'Payment verified successfully via UPI!',
      transaction: paymentRecord
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

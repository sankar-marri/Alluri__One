const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { isDBConnected } = require('../config/db');
const memoryStore = require('../config/memoryStore');

// Pre-seeded Demo Accounts for RBAC Roles
const DEMO_ACCOUNTS = {
  '9876543210': {
    name: 'Sita Kumari',
    phone: '9876543210',
    aadhaarLast4: '5678',
    gender: 'Female',
    language: 'telugu',
    emergencyContact: '9123456780',
    role: 'passenger',
    staffId: '',
    assignedBus: ''
  },
  '9876543201': {
    name: 'K. Raju (APSRTC Conductor)',
    phone: '9876543201',
    aadhaarLast4: '4321',
    gender: 'Male',
    language: 'telugu',
    emergencyContact: '08935252222',
    role: 'conductor',
    staffId: 'RTC-COND-1234',
    assignedBus: 'AP-31-Z-1234'
  },
  '9876543200': {
    name: 'P. Venkata Rao (Depot Manager)',
    phone: '9876543200',
    aadhaarLast4: '8888',
    gender: 'Male',
    language: 'telugu',
    emergencyContact: '08935252222',
    role: 'admin',
    staffId: 'PAD-DEPOT-CHIEF',
    assignedBus: ''
  }
};

// GET /api/auth/roles (Returns pre-seeded demo role accounts)
router.get('/roles', (req, res) => {
  return res.json({
    success: true,
    roles: [
      { role: 'passenger', label: '👤 Passenger (ప్రయాణికుడు)', phone: '9876543210', name: 'Sita Kumari', desc: 'Books tickets, rooms, Stree Shakti free passes' },
      { role: 'conductor', label: '🚍 Bus Conductor (కండక్టర్)', phone: '9876543201', name: 'K. Raju', desc: 'Bus AP-31-Z-1234 scanner & boarding console' },
      { role: 'admin', label: '👑 Depot Chief Admin (డిపో మేనేజర్)', phone: '9876543200', name: 'P. Venkata Rao', desc: 'Paderu fleet metrics, subsidies & revenue audit' }
    ]
  });
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, phone, aadhaarLast4, gender, language, emergencyContact, role } = req.body;

    if (!name || !phone || !aadhaarLast4 || !gender || !emergencyContact) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    const assignedRole = role || 'passenger';
    const userData = {
      name,
      phone,
      aadhaarLast4: aadhaarLast4.replace(/\D/g, '').slice(-4),
      gender: gender || 'Female',
      language: language || 'telugu',
      emergencyContact,
      role: assignedRole,
      assignedBus: assignedRole === 'conductor' ? 'AP-31-Z-1234' : '',
      staffId: assignedRole === 'admin' ? 'PAD-DEPOT-CHIEF' : (assignedRole === 'conductor' ? 'RTC-COND-1234' : ''),
      createdAt: new Date()
    };

    if (isDBConnected()) {
      let user = await User.findOne({ phone });
      if (user) {
        Object.assign(user, userData);
        await user.save();
      } else {
        user = await User.create(userData);
      }
      return res.json({ success: true, user, message: 'Registration successful!' });
    } else {
      // Memory Store fallback
      const existingIdx = memoryStore.users.findIndex(u => u.phone === phone);
      if (existingIdx >= 0) {
        memoryStore.users[existingIdx] = userData;
      } else {
        memoryStore.users.push(userData);
      }
      return res.json({ success: true, user: userData, message: 'Registration successful (Local Mode)!' });
    }
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/login
// Demo OTP is always "1234". Accept 1234 only.
router.post('/login', async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone) {
      return res.status(400).json({ success: false, message: 'Phone number is required.' });
    }

    if (otp !== '1234') {
      return res.status(400).json({ success: false, message: 'Invalid OTP! Use Demo OTP: 1234' });
    }

    let user = null;
    if (isDBConnected()) {
      user = await User.findOne({ phone });
    } else {
      user = memoryStore.users.find(u => u.phone === phone);
    }

    if (!user) {
      // Check pre-seeded demo accounts
      if (DEMO_ACCOUNTS[phone]) {
        user = DEMO_ACCOUNTS[phone];
      } else {
        // Create a default session profile if first-time quick login
        user = {
          name: 'Alluri Citizen',
          phone,
          aadhaarLast4: '1234',
          gender: 'Female',
          language: 'telugu',
          emergencyContact: '112',
          role: 'passenger',
          assignedBus: '',
          staffId: ''
        };
      }

      if (isDBConnected()) {
        user = await User.create(user);
      } else {
        memoryStore.users.push(user);
      }
    }

    return res.json({
      success: true,
      message: `Login successful as ${user.role.toUpperCase()}!`,
      user
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/auth/language (Update active user session language)
router.put('/language', async (req, res) => {
  try {
    const { phone, language } = req.body;
    if (!phone || !language) {
      return res.status(400).json({ success: false, message: 'Phone and language are required.' });
    }

    if (isDBConnected()) {
      await User.updateOne({ phone }, { $set: { language } });
    } else {
      const u = memoryStore.users.find(x => x.phone === phone);
      if (u) u.language = language;
    }

    // Also update in demo accounts if active
    if (DEMO_ACCOUNTS[phone]) {
      DEMO_ACCOUNTS[phone].language = language;
    }

    return res.json({ success: true, message: `Session language updated to ${language}` });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;


const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { connectDB } = require('./config/db');

// Route handlers
const authRoutes = require('./routes/auth');
const bookingRoutes = require('./routes/booking');
const busRoutes = require('./routes/bus');
const paymentRoutes = require('./routes/payment');
const emergencyRoutes = require('./routes/emergency');
const aiRoutes = require('./routes/ai');
const adminRoutes = require('./routes/admin');
const roomRoutes = require('./routes/rooms');

const app = express();
const PORT = process.env.PORT || 5500;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend and data
app.use(express.static(path.join(__dirname, '../public')));
app.use('/data', express.static(path.join(__dirname, '../data')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/booking', bookingRoutes);
app.use('/api/buses', busRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/sos', emergencyRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/rooms', roomRoutes);

// Language helper API: GET /api/language/:code
const langMap = {
  te: 'telugu',
  telugu: 'telugu',
  en: 'english',
  english: 'english',
  ta: 'tamil',
  tamil: 'tamil',
  ml: 'malayalam',
  malayalam: 'malayalam',
  or: 'oriya',
  oriya: 'oriya',
  kn: 'kannada',
  kannada: 'kannada',
  bn: 'bengali',
  bengali: 'bengali'
};

app.get('/api/language/:code', (req, res) => {
  const code = (req.params.code || 'telugu').toLowerCase();
  const fileName = langMap[code] || 'telugu';
  const filePath = path.join(__dirname, `../data/languages/${fileName}.json`);

  if (fs.existsSync(filePath)) {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      return res.json(JSON.parse(content));
    } catch (e) {
      return res.status(500).json({ error: 'Failed to parse language file' });
    }
  }
  return res.status(404).json({ error: `Language ${code} not found` });
});

// Admin shortcut route
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Fallback to index.html for SPA client-side routing
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API endpoint not found' });
  }
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Initialize server
const startServer = () => {
  const server = app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`🚀 ALLURI ONE Website running at http://localhost:${PORT}`);
    console.log(`📍 Location: Paderu, Alluri Sitharama Raju District - 531024`);
    console.log(`🚍 "Welcome to ALLURI ONE - From Paderu to Every Village"`);
    console.log(`=======================================================`);
  });

  // Attempt database connection in background with fallback
  connectDB().catch(() => {});
};

startServer();

const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

// Simulation state for moving bus
let stepIndex = 0;
const waypointPath = [
  { lat: 18.0821, lng: 82.6700, stop: "Paderu Depot", nextStop: "Minumuluru", eta: 12, speed: 32 },
  { lat: 18.0980, lng: 82.6820, stop: "Talari Singi Ghat", nextStop: "Minumuluru", eta: 9, speed: 36 },
  { lat: 18.1250, lng: 82.7010, stop: "Minumuluru Waterfalls Turn", nextStop: "Gudem Junction", eta: 7, speed: 40 },
  { lat: 18.1500, lng: 82.7200, stop: "Minumuluru Centre", nextStop: "Chaparai", eta: 5, speed: 38 },
  { lat: 18.1820, lng: 82.7530, stop: "Matsyapuram Forest Road", nextStop: "Chaparai", eta: 3, speed: 42 },
  { lat: 18.2100, lng: 82.7900, stop: "Chaparai Valley", nextStop: "Pedabayalu Cross", eta: 2, speed: 35 },
  { lat: 18.2560, lng: 82.5230, stop: "Pedabayalu Terminal", nextStop: "Terminal Arrived", eta: 0, speed: 0 }
];

// GET /api/buses/live
router.get('/live', (req, res) => {
  const currentPoint = waypointPath[stepIndex % waypointPath.length];
  stepIndex = (stepIndex + 1) % waypointPath.length;

  const busInfo = {
    busNo: "AP-31-Z-1234",
    route: "Paderu - Minumuluru - Pedabayalu",
    driver: "Ramu Naidu",
    liveLat: currentPoint.lat,
    liveLng: currentPoint.lng,
    speed: currentPoint.speed,
    currentStop: currentPoint.stop,
    nextStop: currentPoint.nextStop,
    etaMinutes: currentPoint.eta,
    status: currentPoint.eta === 0 ? "Arrived" : "On Time",
    lastUpdated: new Date().toLocaleTimeString()
  };

  return res.json({ success: true, bus: busInfo });
});

// GET /api/buses/routes
router.get('/routes', (req, res) => {
  try {
    const routesPath = path.join(__dirname, '../../data/routes.json');
    if (fs.existsSync(routesPath)) {
      const data = JSON.parse(fs.readFileSync(routesPath, 'utf8'));
      return res.json({ success: true, routes: data });
    }
    return res.status(404).json({ success: false, message: 'Routes file not found' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

// Path to rooms.json
const roomsFilePath = path.join(__dirname, '../../data/rooms.json');

// Helper to get rooms
function getRooms() {
  if (fs.existsSync(roomsFilePath)) {
    try {
      return JSON.parse(fs.readFileSync(roomsFilePath, 'utf8'));
    } catch (e) {
      console.error("Error reading rooms.json:", e);
    }
  }
  return [];
}

// 1. GET /api/rooms - Get all available rooms & resorts
router.get('/', (req, res) => {
  const rooms = getRooms();
  res.json({ success: true, count: rooms.length, rooms });
});

// 2. GET /api/rooms/:id - Get specific room details
router.get('/:id', (req, res) => {
  const rooms = getRooms();
  const room = rooms.find(r => r.id === req.params.id);
  if (!room) {
    return res.status(404).json({ success: false, error: "Room not found" });
  }
  res.json({ success: true, room });
});

// 3. POST /api/rooms/book - Book a room
router.post('/book', (req, res) => {
  const { roomId, guestName, guestPhone, checkIn, checkOut, guests, paymentMethod } = req.body;

  if (!roomId || !guestName || !guestPhone) {
    return res.status(400).json({ success: false, error: "Room, guest name and phone are required" });
  }

  const rooms = getRooms();
  const room = rooms.find(r => r.id === roomId);

  if (!room) {
    return res.status(404).json({ success: false, error: "Room not found" });
  }

  const bookingId = `ASR-ROOM-${Date.now().toString().slice(-5)}`;
  const booking = {
    bookingId,
    roomId: room.id,
    roomName: room.name,
    roomType: room.typeLabel,
    location: room.location,
    address: room.address,
    guestName,
    guestPhone,
    checkIn: checkIn || new Date().toISOString().split('T')[0],
    checkOut: checkOut || new Date(Date.now() + 86400000).toISOString().split('T')[0],
    guests: guests || 2,
    pricePerNight: room.price,
    totalFare: room.price,
    paymentMethod: paymentMethod || "UPI",
    paymentStatus: "CONFIRMED",
    bookingDate: new Date().toISOString(),
    hostPhone: room.phone
  };

  res.json({
    success: true,
    message: "Room successfully booked!",
    booking
  });
});

module.exports = router;

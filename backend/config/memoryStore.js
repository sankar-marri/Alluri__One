// Fallback in-memory storage when MongoDB is not connected
const memoryStore = {
  users: [
    {
      name: "Sita Kumari",
      phone: "9876543210",
      aadhaarLast4: "5678",
      gender: "Female",
      language: "telugu",
      emergencyContact: "9440123456",
      createdAt: new Date()
    }
  ],
  bookings: [
    {
      bookingId: "ALLURI-001",
      userPhone: "9876543210",
      userName: "Sita Kumari",
      from: "Paderu",
      to: "Araku",
      fare: 0,
      isFree: true,
      qr: "ALLURI-001-PADERU-ARAKU-FREE",
      status: "Active",
      busNo: "AP-31-Z-1234",
      journeyDate: new Date().toISOString().split('T')[0],
      createdAt: new Date()
    }
  ],
  buses: [
    {
      busNo: "AP-31-Z-1234",
      route: "Paderu to Araku",
      driver: "Ramu Naidu",
      liveLat: 18.0821,
      liveLng: 82.6700,
      speed: 38,
      nextStop: "Minumuluru",
      etaMinutes: 10,
      status: "En Route",
      stops: ["Paderu Depot", "Minumuluru", "Chaparai", "Borra Road", "Araku Valley"]
    },
    {
      busNo: "AP-31-Z-1045",
      route: "Paderu to Pedabayalu",
      driver: "K. Appala Swamy",
      liveLat: 18.1500,
      liveLng: 82.6100,
      speed: 34,
      nextStop: "Matsyapuram",
      etaMinutes: 15,
      status: "En Route",
      stops: ["Paderu Depot", "Minumuluru", "Gudem Junction", "Matsyapuram", "Pedabayalu"]
    }
  ],
  payments: [],
  emergency: [
    {
      userPhone: "9876543210",
      type: "SOS Distress Drill",
      lat: 18.0821,
      lng: 82.6700,
      calledNumber: "112",
      status: "RESOLVED",
      timestamp: new Date(Date.now() - 3600000)
    }
  ],
  passes: []
};

module.exports = memoryStore;

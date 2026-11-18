# ALLURI ONE - Paderu Smart Transport, Tourism & Emergency Website

> **Tagline:** *"Welcome to ALLURI ONE - From Paderu to Every Village"*  
> **Location:** Paderu, Alluri Sitharama Raju District, Andhra Pradesh - 531024  
> **Type:** Full-Stack Responsive Web Application (Desktop + Mobile Browser)

---

## 🚀 Overview

**ALLURI ONE** is a unified web portal for the tribal agency region of Alluri Sitharama Raju (ASR) District, centered in Paderu. It integrates:
1. **APSRTC Bus Ticketing** across 20+ village routes with interactive Leaflet maps.
2. **AP Government Stree Shakti (Mahalakshmi) Scheme** with Rs 0 Free Ticket generation for women.
3. **Real-time Bus Tracking** with live polyline updates every 3 seconds and multilingual speech announcements.
4. **Emergency SOS System (Priority 1)** featuring one-click 112 calling, live GPS coordinate capture, family SMS simulations, and complete offline emergency directory.
5. **Bus Pass Management** for students and monthly commuters.
6. **ASR District Tourism Guide** (Araku, Borra Caves, Chaparai, Ananthagiri, Lambasingi) with 1-click bus booking.
7. **Alluri AI Assistant** with contextual keyword assistance in 7 regional languages.
8. **Admin Control Dashboard** for ticket analytics, revenue, and SOS alert monitoring.

---

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (Zero Framework, High Performance, Mobile Responsive).
- **Backend:** Node.js + Express.js.
- **Database:** MongoDB + Mongoose (with automated in-memory and `localStorage` fallback so the website runs seamlessly even without a running MongoDB daemon).
- **Map Engine:** Leaflet.js (OpenStreetMap - Free, No API key required).
- **QR Code:** QRCode.js (CDN).
- **Typography & Icons:** Google Fonts (Poppins / Inter), Emojis, Native SVG.

---

## 📁 Project Structure

```
ALLURI-ONE-WEBSITE/
├── public/
│   ├── index.html
│   ├── css/style.css
│   ├── js/main.js
│   ├── js/language.js
│   ├── js/booking.js
│   ├── js/tracking.js
│   ├── js/sos.js
│   └── js/ai.js
├── data/
│   ├── languages/
│   │   ├── telugu.json     (Default)
│   │   ├── english.json
│   │   ├── tamil.json
│   │   ├── malayalam.json
│   │   ├── oriya.json
│   │   ├── kannada.json
│   │   └── bengali.json
│   ├── routes.json
│   └── emergency.json
├── backend/
│   ├── server.js
│   ├── config/
│   │   ├── db.js
│   │   └── memoryStore.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Bus.js
│   │   ├── Booking.js
│   │   ├── Payment.js
│   │   ├── Emergency.js
│   │   └── Pass.js
│   └── routes/
│       ├── auth.js
│       ├── booking.js
│       ├── bus.js
│       ├── payment.js
│       ├── emergency.js
│       ├── ai.js
│       └── admin.js
├── package.json
└── README.md
```

---

## 🌐 7 Regional Language System

Supported Languages:
- **Telugu (తెలుగు)** (Default): *"ALLURI ONE ki Swagatam"*
- **English**: *"Welcome to ALLURI ONE"*
- **Tamil (தமிழ்)**: *"ALLURI ONE-kku Vanakkam"*
- **Malayalam (മലയാളം)**: *"ALLURI ONE-ilekku Swagatam"*
- **Oriya (ଓଡ଼ିଆ)**: *"ALLURI ONE ku Swagat"*
- **Kannada (ಕನ್ನಡ)**: *"ALLURI ONE-ge Swagata"*
- **Bengali (বাংলা)**: *"ALLURI ONE-e Swagoto"*

Language preference is automatically saved in `localStorage.getItem('alluri_language')` and persisted across reloads.

---

## ⚡ Quick Start & Run Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Application
```bash
npm start
```

### 3. Open Website in Browser
```
http://localhost:5500
```

---

## 🔑 Demo Credentials

- **Demo OTP:** `1234` (Used for citizen login and bus conductor boarding verification).
- **Demo Aadhaar Last 4 Digits:** `1234` or any 4 digits.
- **Admin Access:** Navigate to `#admin` or click **అడ్మిన్** in the top navigation bar.

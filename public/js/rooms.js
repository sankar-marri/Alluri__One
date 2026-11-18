/**
 * ALLURI ONE - Room & Resort Booking System
 * Covers Paderu, Araku Valley, Lambasingi, Tyda, Minumuluru & Chaparai.
 * Features: Destination & Type Filters, Live Price Calculation, Instant Booking Modal,
 * UPI / Pay-at-Property checkout, QR Digital Check-in Voucher, and LocalStorage persistence.
 */

let allRooms = [];
let filteredRooms = [];
let selectedRoomForBooking = null;

// Initialize Rooms Module
async function initRoomsModule() {
  await loadRoomsData();
  setupRoomFilters();
  setupRoomBookingEvents();
  renderRoomsList();
  renderMyRoomBookings();
}

// Load Rooms from backend API or local JSON
async function loadRoomsData() {
  try {
    const res = await fetch('/api/rooms');
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.rooms) {
        allRooms = data.rooms;
        filteredRooms = [...allRooms];
        return;
      }
    }
  } catch (err) {
    // Backend offline, fallback to static JSON
  }

  try {
    const res = await fetch('data/rooms.json');
    if (res.ok) {
      allRooms = await res.json();
      filteredRooms = [...allRooms];
    }
  } catch (err) {
    console.warn("Failed to load rooms.json", err);
  }
}

// Setup Filters & Search
function setupRoomFilters() {
  const destSelect = document.getElementById('roomFilterDest');
  const typeSelect = document.getElementById('roomFilterType');
  const priceSelect = document.getElementById('roomFilterPrice');
  const checkInInput = document.getElementById('roomCheckInDate');
  const checkOutInput = document.getElementById('roomCheckOutDate');

  // Default dates: Today & Tomorrow
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (checkInInput && !checkInInput.value) {
    checkInInput.value = today.toISOString().split('T')[0];
    checkInInput.min = today.toISOString().split('T')[0];
  }
  if (checkOutInput && !checkOutInput.value) {
    checkOutInput.value = tomorrow.toISOString().split('T')[0];
    checkOutInput.min = tomorrow.toISOString().split('T')[0];
  }

  if (destSelect) destSelect.addEventListener('change', applyRoomFilters);
  if (typeSelect) typeSelect.addEventListener('change', applyRoomFilters);
  if (priceSelect) priceSelect.addEventListener('change', applyRoomFilters);
  if (checkInInput) checkInInput.addEventListener('change', () => {
    if (checkOutInput && checkOutInput.value <= checkInInput.value) {
      const nextDay = new Date(checkInInput.value);
      nextDay.setDate(nextDay.getDate() + 1);
      checkOutInput.value = nextDay.toISOString().split('T')[0];
    }
  });
}

// Apply Filter Criteria
function applyRoomFilters() {
  const dest = document.getElementById('roomFilterDest')?.value || 'all';
  const type = document.getElementById('roomFilterType')?.value || 'all';
  const priceRange = document.getElementById('roomFilterPrice')?.value || 'all';

  filteredRooms = allRooms.filter(room => {
    // Destination match
    if (dest !== 'all' && room.location.toLowerCase() !== dest.toLowerCase()) {
      return false;
    }
    // Type match
    if (type !== 'all' && room.type.toLowerCase() !== type.toLowerCase()) {
      return false;
    }
    // Price match
    if (priceRange === 'budget' && room.price > 1000) return false;
    if (priceRange === 'mid' && (room.price <= 1000 || room.price > 2000)) return false;
    if (priceRange === 'luxury' && room.price <= 2000) return false;

    return true;
  });

  renderRoomsList();
}

// Render Room Cards Grid
function renderRoomsList() {
  const container = document.getElementById('roomsListContainer');
  if (!container) return;

  if (filteredRooms.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align:center; padding: 40px; background: rgba(15, 23, 42, 0.55); border-radius:20px; border:1.5px solid rgba(255,255,255,0.25); backdrop-filter:blur(16px); color:#ffffff;">
        <span style="font-size:2.5rem;">🏨</span>
        <h4 style="margin:10px 0; color:#ffffff; font-weight:800;">No accommodations found for selected filters</h4>
        <p style="color:#cbd5e1; font-size:0.92rem;">Try selecting "All Destinations" or a different room type.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filteredRooms.map(room => {
    const amenitiesHtml = room.amenities.slice(0, 4).map(a => `<span class="room-amenity-tag">${a}</span>`).join('');
    const navUrl = `https://www.google.com/maps/dir/?api=1&destination=${room.lat},${room.lng}&travelmode=driving`;

    return `
      <div class="room-card" data-room-id="${room.id}">
        <div class="room-card-image-wrap">
          <img src="${room.image}" alt="${room.name}" class="room-card-image" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&auto=format&fit=crop&q=80'" />
          <span class="room-badge">${room.badge}</span>
          <span class="room-type-pill">${room.typeLabel}</span>
        </div>
        <div class="room-card-content">
          <div class="room-card-header">
            <h3 class="room-title">${room.name}</h3>
            <div class="room-rating">⭐ ${room.rating} <small>(${room.reviews})</small></div>
          </div>
          <p class="room-location">📍 ${room.address}</p>
          <p class="room-desc">${room.description}</p>
          
          <div class="room-amenities-row">
            ${amenitiesHtml}
          </div>

          <div class="room-card-footer">
            <div class="room-price-box">
              <span class="room-price-label">Price per Night</span>
              <strong class="room-price-val">₹${room.price.toLocaleString('en-IN')}</strong>
              <small class="room-tax-note">+ ₹0 Extra Taxes</small>
            </div>
            <div class="room-card-actions">
              <a href="${navUrl}" target="_blank" rel="noopener noreferrer" class="btn-room-map" title="View location on Google Maps">
                🗺️ Location
              </a>
              <button type="button" class="btn-book-room" onclick="window.openRoomBookingModal('${room.id}')">
                🏨 Book Room
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Open Booking Modal for Selected Room
function openRoomBookingModal(roomId) {
  const room = allRooms.find(r => r.id === roomId);
  if (!room) return;

  selectedRoomForBooking = room;

  const modal = document.getElementById('roomBookingModal');
  if (!modal) return;

  // Pre-fill modal data
  const checkInDate = document.getElementById('roomCheckInDate')?.value || new Date().toISOString().split('T')[0];
  const checkOutDate = document.getElementById('roomCheckOutDate')?.value || new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const d1 = new Date(checkInDate);
  const d2 = new Date(checkOutDate);
  const diffTime = Math.abs(d2 - d1);
  const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  const totalFare = room.price * nights;

  document.getElementById('modalRoomName').textContent = room.name;
  document.getElementById('modalRoomType').textContent = room.typeLabel;
  document.getElementById('modalRoomLocation').textContent = room.address;
  document.getElementById('modalRoomPricePerNight').textContent = `₹${room.price.toLocaleString('en-IN')}`;
  document.getElementById('modalRoomNights').textContent = `${nights} Night(s)`;
  document.getElementById('modalRoomTotalFare').textContent = `₹${totalFare.toLocaleString('en-IN')}`;
  
  // Set dates in modal
  const mCheckIn = document.getElementById('modalCheckIn');
  const mCheckOut = document.getElementById('modalCheckOut');
  if (mCheckIn) mCheckIn.value = checkInDate;
  if (mCheckOut) mCheckOut.value = checkOutDate;

  // Pre-fill user if logged in
  const currentUser = window.getCurrentUser ? window.getCurrentUser() : null;
  const nameInput = document.getElementById('modalGuestName');
  const phoneInput = document.getElementById('modalGuestPhone');
  if (currentUser) {
    if (nameInput) nameInput.value = currentUser.name || '';
    if (phoneInput) phoneInput.value = currentUser.phone || '';
  }

  modal.style.display = 'flex';
}

function closeRoomBookingModal() {
  const modal = document.getElementById('roomBookingModal');
  if (modal) modal.style.display = 'none';
}

// Setup Event Listeners for Booking Form
function setupRoomBookingEvents() {
  const closeBtn = document.getElementById('btnCloseRoomModal');
  if (closeBtn) closeBtn.addEventListener('click', closeRoomBookingModal);

  const modal = document.getElementById('roomBookingModal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeRoomBookingModal();
    });
  }

  const bookingForm = document.getElementById('roomBookingForm');
  if (bookingForm) {
    bookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      await executeRoomBooking();
    });
  }

  // UPI / Payment selector in modal
  const payRadios = document.querySelectorAll('input[name="roomPayMethod"]');
  payRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      const upiRow = document.getElementById('modalUpiOptionsRow');
      if (upiRow) {
        upiRow.style.display = (radio.value === 'upi' && radio.checked) ? 'flex' : 'none';
      }
    });
  });
}

// Execute Room Booking
async function executeRoomBooking() {
  if (!selectedRoomForBooking) return;

  const guestName = document.getElementById('modalGuestName')?.value.trim();
  const guestPhone = document.getElementById('modalGuestPhone')?.value.trim();
  const guests = parseInt(document.getElementById('modalGuestCount')?.value || "2");
  const checkIn = document.getElementById('modalCheckIn')?.value;
  const checkOut = document.getElementById('modalCheckOut')?.value;
  const payMethod = document.querySelector('input[name="roomPayMethod"]:checked')?.value || 'upi';

  if (!guestName || !guestPhone) {
    alert("Please enter guest name and valid mobile number.");
    return;
  }

  const d1 = new Date(checkIn);
  const d2 = new Date(checkOut);
  const nights = Math.max(1, Math.ceil(Math.abs(d2 - d1) / (1000 * 60 * 60 * 24)));
  const totalAmount = selectedRoomForBooking.price * nights;
  const bookingId = `ASR-ROOM-${Date.now().toString().slice(-5)}`;

  const booking = {
    bookingId,
    roomId: selectedRoomForBooking.id,
    roomName: selectedRoomForBooking.name,
    roomType: selectedRoomForBooking.typeLabel,
    location: selectedRoomForBooking.location,
    address: selectedRoomForBooking.address,
    guestName,
    guestPhone,
    checkIn,
    checkOut,
    nights,
    guests,
    pricePerNight: selectedRoomForBooking.price,
    totalFare: totalAmount,
    paymentMethod: payMethod === 'upi' ? 'UPI (PhonePe / GPay)' : 'Pay at Hotel',
    paymentStatus: payMethod === 'upi' ? 'PAID ONLINE' : 'DUE ON CHECK-IN',
    bookingDate: new Date().toISOString(),
    hostPhone: selectedRoomForBooking.phone,
    lat: selectedRoomForBooking.lat,
    lng: selectedRoomForBooking.lng
  };

  // Try saving to backend API
  try {
    const res = await fetch('/api/rooms/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(booking)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.booking) {
        saveRoomBookingLocally(data.booking);
        closeRoomBookingModal();
        displayRoomBookingVoucher(data.booking);
        renderMyRoomBookings();
        return;
      }
    }
  } catch (e) {
    console.warn("Backend room booking offline, using local confirmation.");
  }

  // Local fallback
  saveRoomBookingLocally(booking);
  closeRoomBookingModal();
  displayRoomBookingVoucher(booking);
  renderMyRoomBookings();
}

// Local Storage Helper
function saveRoomBookingLocally(booking) {
  let list = [];
  try {
    list = JSON.parse(localStorage.getItem('alluri_room_bookings') || '[]');
  } catch(e) {}
  list.unshift(booking);
  localStorage.setItem('alluri_room_bookings', JSON.stringify(list));
}

let currentDisplayedRoomBooking = null;

// Standalone Printable Room Voucher Generator (Voucher Only)
function generateRoomVoucherStandaloneHTML(booking) {
  const b = booking || currentDisplayedRoomBooking;
  if (!b) return '';

  const qrContainer = document.getElementById('roomVoucherQr');
  let qrImgSrc = '';
  if (qrContainer) {
    const canvas = qrContainer.querySelector('canvas');
    const img = qrContainer.querySelector('img');
    if (canvas) qrImgSrc = canvas.toDataURL('image/png');
    else if (img) qrImgSrc = img.src;
  }
  if (!qrImgSrc) {
    const qrData = `ALLURI_ONE|ROOM|${b.bookingId}|${b.guestName}|${b.roomName}|${b.checkIn}|PAID`;
    qrImgSrc = `https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(qrData)}`;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>ALLURI ONE Hotel Voucher - ${b.bookingId}</title>
  <style>
    @page { size: auto; margin: 10mm; }
    body {
      font-family: 'Segoe UI', -apple-system, Roboto, sans-serif;
      margin: 0;
      padding: 24px;
      background: #f1f5f9;
      color: #0f172a;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
    }
    .voucher-container {
      max-width: 620px;
      width: 100%;
      background: #ffffff;
      border: 2px solid #0284c7;
      border-radius: 18px;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0,0,0,0.12);
    }
    .v-header {
      background: linear-gradient(135deg, #0284c7 0%, #0d9488 100%);
      color: #ffffff;
      padding: 20px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .v-header h2 { margin: 0; font-size: 1.35rem; font-weight: 800; letter-spacing: 0.3px; }
    .v-header p { margin: 4px 0 0; font-size: 0.82rem; opacity: 0.92; }
    .v-badge {
      background: #ffffff;
      color: #0f172a;
      font-weight: 900;
      font-size: 0.8rem;
      padding: 6px 14px;
      border-radius: 20px;
      white-space: nowrap;
    }
    .v-body {
      padding: 24px;
      display: flex;
      gap: 20px;
      align-items: center;
    }
    .v-info { flex: 1; }
    .v-row { margin-bottom: 12px; }
    .v-label { font-size: 0.72rem; color: #64748b; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; }
    .v-val { font-size: 1rem; font-weight: 800; color: #0f172a; margin-top: 2px; }
    .v-val.highlight { font-size: 1.25rem; color: #0284c7; }
    .v-qr {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 12px;
      background: #f8fafc;
      border-radius: 14px;
      border: 1px solid #e2e8f0;
      text-align: center;
    }
    .v-qr img { width: 130px; height: 130px; }
    .v-qr span { font-size: 0.7rem; font-weight: 800; color: #0f172a; margin-top: 6px; letter-spacing: 0.5px; }
    .v-footer {
      background: #f8fafc;
      padding: 14px 24px;
      border-top: 1px solid #e2e8f0;
      font-size: 0.78rem;
      color: #64748b;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    @media print {
      body { background: #ffffff; padding: 0; }
      .voucher-container { box-shadow: none; border: 2px solid #000000; width: 100%; max-width: 100%; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="voucher-container">
    <div class="v-header">
      <div>
        <h2>🏨 ${b.roomName}</h2>
        <p>${b.roomType} • Alluri Sitharama Raju Tourism & Hospitality</p>
      </div>
      <div class="v-badge">${b.paymentStatus || 'CONFIRMED'}</div>
    </div>
    <div class="v-body">
      <div class="v-info">
        <div class="v-row">
          <div class="v-label">BOOKING ID</div>
          <div class="v-val highlight">${b.bookingId}</div>
        </div>
        <div class="v-row">
          <div class="v-label">GUEST NAME & CONTACT</div>
          <div class="v-val">${b.guestName} (${b.guests} Guests) • 📞 ${b.guestPhone}</div>
        </div>
        <div class="v-row">
          <div class="v-label">CHECK-IN / CHECK-OUT</div>
          <div class="v-val">📅 ${b.checkIn} to ${b.checkOut} (${b.nights} Night)</div>
        </div>
        <div class="v-row">
          <div class="v-label">HOTEL ADDRESS</div>
          <div class="v-val" style="font-size:0.9rem; font-weight:600;">📍 ${b.address}</div>
        </div>
        <div class="v-row">
          <div class="v-label">TOTAL AMOUNT PAID</div>
          <div class="v-val" style="color:#059669; font-size:1.15rem;">₹${Number(b.totalFare).toLocaleString('en-IN')}</div>
        </div>
      </div>
      <div class="v-qr">
        <img src="${qrImgSrc}" alt="Check-in QR" />
        <span>RECEPTION CHECK-IN</span>
      </div>
    </div>
    <div class="v-footer">
      <div>📍 PADERU / ARAKU VALLEY, ALLURI SITHARAMA RAJU (531024)</div>
      <div>Official Digital Room Voucher</div>
    </div>
  </div>
</body>
</html>`;
}

// 1. Download Room Voucher Only (Instant .html file)
function downloadRoomVoucher(booking) {
  const b = booking || currentDisplayedRoomBooking;
  if (!b) {
    alert("No active room voucher found to download!");
    return;
  }
  const htmlContent = generateRoomVoucherStandaloneHTML(b);
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `AlluriOne_RoomVoucher_${b.bookingId}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// 2. Print Room Voucher Only (Opens dedicated isolated print popup)
function printRoomVoucher(booking) {
  const b = booking || currentDisplayedRoomBooking;
  if (!b) {
    window.print();
    return;
  }
  const htmlContent = generateRoomVoucherStandaloneHTML(b);
  const printWindow = window.open('', '_blank', 'width=680,height=780');
  if (printWindow) {
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 350);
  } else {
    window.print();
  }
}

// Close Room Voucher
function closeRoomVoucher() {
  const container = document.getElementById('roomVoucherContainer');
  if (container) {
    container.innerHTML = '';
  }
}

// 3. Share Room Voucher on WhatsApp
function shareRoomVoucherOnWhatsApp(booking) {
  const b = booking || currentDisplayedRoomBooking;
  if (!b) {
    alert("No active voucher found to share!");
    return;
  }
  const text = `🏨 *ALLURI ONE • HOTEL BOOKING VOUCHER*
━━━━━━━━━━━━━━━━━━━━━━
🎫 *Booking ID:* ${b.bookingId}
🏨 *Hotel / Resort:* ${b.roomName} (${b.roomType})
👤 *Guest:* ${b.guestName} (${b.guests} Guests) • 📞 ${b.guestPhone}
📅 *Dates:* ${b.checkIn} to ${b.checkOut} (${b.nights} Night)
📍 *Address:* ${b.address}
💰 *Total Amount:* ₹${Number(b.totalFare).toLocaleString('en-IN')} (${b.paymentStatus || 'CONFIRMED'})
📞 *Reception Contact:* ${b.hostPhone}
━━━━━━━━━━━━━━━━━━━━━━
📍 *ALLURI SITHARAMA RAJU DISTRICT (PADERU / ARAKU VALLEY)*`;

  const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
}

// Display Confirmation Digital Voucher with QR Code
function displayRoomBookingVoucher(booking) {
  currentDisplayedRoomBooking = booking;
  const container = document.getElementById('roomVoucherContainer');
  if (!container) return;

  const navUrl = `https://www.google.com/maps/dir/?api=1&destination=${booking.lat},${booking.lng}&travelmode=driving`;
  const qrData = `ALLURI_ONE|ROOM|${booking.bookingId}|${booking.guestName}|${booking.roomName}|${booking.checkIn}|PAID`;

  container.innerHTML = `
    <div class="room-voucher-card">
      <div class="voucher-header">
        <div class="voucher-brand">
          <span class="v-icon">🏨</span>
          <div>
            <h3>${booking.roomName}</h3>
            <span>${booking.roomType} • ALLURI SITHARAMA RAJU REGION</span>
          </div>
        </div>
        <div class="voucher-id-pill">
          <span>BOOKING ID</span>
          <strong>${booking.bookingId}</strong>
        </div>
      </div>

      <div class="voucher-body">
        <div class="v-info-col">
          <div class="v-detail-group">
            <span class="v-label">GUEST NAME</span>
            <strong class="v-val">${booking.guestName} (${booking.guests} Guests)</strong>
          </div>
          <div class="v-detail-group">
            <span class="v-label">CONTACT PHONE</span>
            <strong class="v-val">📞 ${booking.guestPhone}</strong>
          </div>
          <div class="v-detail-group">
            <span class="v-label">CHECK-IN & CHECK-OUT</span>
            <strong class="v-val">📅 ${booking.checkIn} to ${booking.checkOut} (${booking.nights} Night)</strong>
          </div>
          <div class="v-detail-group">
            <span class="v-label">HOTEL ADDRESS</span>
            <span class="v-val-sub">📍 ${booking.address}</span>
          </div>
          <div class="v-detail-group">
            <span class="v-label">PAYMENT DETAILS</span>
            <strong class="v-val" style="color:#34d399;">₹${Number(booking.totalFare).toLocaleString('en-IN')} (${booking.paymentStatus})</strong>
          </div>
        </div>

        <div class="v-qr-col">
          <div id="roomVoucherQr" class="v-qr-box"></div>
          <small class="v-qr-note">Scan at Reception for Check-in</small>
        </div>
      </div>

      <div class="voucher-actions">
        <button type="button" class="btn-v-action btn-print-v" onclick="window.printRoomVoucher()">
          🖨️ Print Voucher Only
        </button>
        <button type="button" class="btn-v-action btn-download-v" onclick="window.downloadRoomVoucher()">
          ⬇️ Download Voucher Only
        </button>
        <button type="button" class="btn-v-action btn-whatsapp-v" onclick="window.shareRoomVoucherOnWhatsApp()">
          📲 WhatsApp Voucher
        </button>
        <a href="${navUrl}" target="_blank" rel="noopener noreferrer" class="btn-v-action btn-nav-v">
          🧭 Navigate (Maps)
        </a>
        <a href="tel:${booking.hostPhone}" class="btn-v-action btn-call-v">
          📞 Call Reception
        </a>
        <button type="button" class="btn-v-action btn-close-v" onclick="window.closeRoomVoucher()">
          ✖ Close
        </button>
      </div>
    </div>
  `;

  container.scrollIntoView({ behavior: 'smooth', block: 'start' });

  // Generate QR Code inside voucher
  const qrBox = document.getElementById('roomVoucherQr');
  if (qrBox && window.QRCode) {
    new QRCode(qrBox, {
      text: qrData,
      width: 120,
      height: 120,
      colorDark: "#0f172a",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.M
    });
  } else if (qrBox) {
    qrBox.innerHTML = `<img src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(qrData)}" alt="Check-in QR" style="width:120px;height:120px;" />`;
  }
}

// Render "My Room Bookings" List
function renderMyRoomBookings() {
  const container = document.getElementById('myRoomBookingsList');
  if (!container) return;

  let list = [];
  try {
    list = JSON.parse(localStorage.getItem('alluri_room_bookings') || '[]');
  } catch (e) {}

  if (list.length === 0) {
    container.innerHTML = `<p style="color:#cbd5e1; font-size:0.88rem; padding:14px; background:rgba(15,23,42,0.45); border-radius:12px; border:1px solid rgba(255,255,255,0.15);">No room bookings made yet.</p>`;
    return;
  }

  container.innerHTML = list.map(b => `
    <div class="my-room-item">
      <div style="flex:1;">
        <div style="display:flex; align-items:center; gap:8px;">
          <strong style="color:#ffffff; font-size:1rem; font-weight:800;">${b.roomName}</strong>
          <span style="background:rgba(56,189,248,0.2); color:#38bdf8; border:1px solid rgba(56,189,248,0.4); font-size:0.72rem; font-weight:800; padding:2px 8px; border-radius:8px;">${b.bookingId}</span>
        </div>
        <div style="font-size:0.82rem; color:#cbd5e1; margin-top:4px;">
          📅 ${b.checkIn} to ${b.checkOut} • 👤 ${b.guestName} (${b.guests} Guests) • <strong style="color:#34d399;">₹${b.totalFare}</strong>
        </div>
      </div>
      <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn-sm-view" onclick='window.displayRoomBookingVoucher(${JSON.stringify(b)})' title="View Voucher">
          📄 View
        </button>
        <button type="button" class="btn-sm-view btn-sm-print" onclick='window.printRoomVoucher(${JSON.stringify(b)})' title="Print Voucher Only">
          🖨️ Print
        </button>
        <button type="button" class="btn-sm-view btn-sm-download" onclick='window.downloadRoomVoucher(${JSON.stringify(b)})' title="Download Voucher Only">
          ⬇️ Download
        </button>
        <button type="button" class="btn-sm-view btn-sm-whatsapp" onclick='window.shareRoomVoucherOnWhatsApp(${JSON.stringify(b)})' title="Share on WhatsApp">
          📲 Share
        </button>
      </div>
    </div>
  `).join('');
}

// Window Global Exports
window.initRoomsModule = initRoomsModule;
window.openRoomBookingModal = openRoomBookingModal;
window.closeRoomBookingModal = closeRoomBookingModal;
window.displayRoomBookingVoucher = displayRoomBookingVoucher;
window.printRoomVoucher = printRoomVoucher;
window.downloadRoomVoucher = downloadRoomVoucher;
window.shareRoomVoucherOnWhatsApp = shareRoomVoucherOnWhatsApp;
window.closeRoomVoucher = closeRoomVoucher;

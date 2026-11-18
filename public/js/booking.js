let currentDisplayedBooking = null;
/**
 * ALLURI ONE - Booking System
 * Dynamic Village Routes, Interactive Leaflet Route Map, Stree Shakti Fare Rules,
 * UPI Demo Checkout, QR Code generation (qrcode.js), LocalStorage & Backend sync.
 */

let bookingMap = null;
let bookingPolyline = null;
let bookingMarkers = [];
let allRoutes = [];
let selectedRoute = null;
let selectedUpi = 'phonepe';

// 20+ Default Villages & Routes Fallback
const DEFAULT_ROUTES = [
  { id: "paderu-araku", from: "Paderu", to: "Araku", distance: "68 km", time: "2h 30m", fare: 49, busNo: "AP-31-Z-1234", stops: ["Paderu Depot", "Minumuluru", "Chaparai", "Borra Road", "Araku Valley"], coordinates: [[18.0821, 82.6700], [18.1500, 82.7200], [18.2800, 82.8300], [18.3273, 82.8775]] },
  { id: "paderu-pedabayalu", from: "Paderu", to: "Pedabayalu", distance: "45 km", time: "1h 30m", fare: 35, busNo: "AP-31-Z-1045", stops: ["Paderu Depot", "Minumuluru", "Gudem Junction", "Matsyapuram", "Pedabayalu"], coordinates: [[18.0821, 82.6700], [18.1500, 82.7200], [18.2100, 82.6200], [18.2560, 82.5230]] },
  { id: "paderu-chintapalli", from: "Paderu", to: "Chintapalli", distance: "60 km", time: "2h 00m", fare: 45, busNo: "AP-31-Z-2211", stops: ["Paderu Depot", "Tajangi Reservoir", "Lammasingi Cross", "Chintapalli Centre"], coordinates: [[18.0821, 82.6700], [17.9800, 82.6000], [17.9100, 82.5200], [17.8732, 82.3551]] },
  { id: "paderu-vizag", from: "Paderu", to: "Vizag", distance: "110 km", time: "3h 30m", fare: 120, busNo: "AP-31-Z-9988", stops: ["Paderu Depot", "Vaddadi", "Chodavaram", "Anakapalle", "Vizag RTC Complex"], coordinates: [[18.0821, 82.6700], [17.9200, 82.8500], [17.7800, 83.0000], [17.6868, 83.2185]] },
  { id: "paderu-borra", from: "Paderu", to: "Borra", distance: "55 km", time: "1h 45m", fare: 40, busNo: "AP-31-Z-3055", stops: ["Paderu Depot", "Minumuluru", "Ananthagiri", "Borra Caves"], coordinates: [[18.0821, 82.6700], [18.1500, 82.7200], [18.2300, 82.9000], [18.2800, 83.0400]] },
  { id: "paderu-gmadugula", from: "Paderu", to: "G.Madugula", distance: "32 km", time: "1h 10m", fare: 28, busNo: "AP-31-Z-1032", stops: ["Paderu Depot", "Bheemavaram", "Sagara", "G.Madugula"], coordinates: [[18.0821, 82.6700], [18.0200, 82.6000], [17.9700, 82.5200]] },
  { id: "paderu-chodavaram", from: "Paderu", to: "Chodavaram", distance: "70 km", time: "2h 15m", fare: 65, busNo: "AP-31-Z-4070", stops: ["Paderu Depot", "Ghat Road", "Vaddadi", "Chodavaram"], coordinates: [[18.0821, 82.6700], [17.9800, 82.8000], [17.8300, 82.9300]] },
  { id: "paderu-narsipatnam", from: "Paderu", to: "Narsipatnam", distance: "85 km", time: "2h 45m", fare: 80, busNo: "AP-31-Z-5085", stops: ["Paderu Depot", "Chintapalli Cross", "Downuru", "Narsipatnam"], coordinates: [[18.0821, 82.6700], [17.8800, 82.4800], [17.6700, 82.6100]] },
  { id: "paderu-tuni", from: "Paderu", to: "Tuni", distance: "125 km", time: "4h 00m", fare: 130, busNo: "AP-31-Z-6125", stops: ["Paderu Depot", "Chintapalli", "Narsipatnam", "Kotananduru", "Tuni RTC"], coordinates: [[18.0821, 82.6700], [17.8700, 82.3500], [17.3500, 82.5500]] },
  { id: "paderu-hukumpeta", from: "Paderu", to: "Hukumpeta", distance: "22 km", time: "45m", fare: 20, busNo: "AP-31-Z-7022", stops: ["Paderu Depot", "Gonthevanipalem", "Hukumpeta Centre"], coordinates: [[18.0821, 82.6700], [18.1200, 82.6900], [18.1700, 82.7100]] },
  { id: "paderu-munchingputtu", from: "Paderu", to: "Munchingputtu", distance: "75 km", time: "2h 50m", fare: 60, busNo: "AP-31-Z-8075", stops: ["Paderu Depot", "Pedabayalu Junction", "Jolaput Road", "Munchingputtu"], coordinates: [[18.0821, 82.6700], [18.2500, 82.5200], [18.4200, 82.5000]] },
  { id: "paderu-gkveedhi", from: "Paderu", to: "G.K.Veedhi", distance: "90 km", time: "3h 10m", fare: 75, busNo: "AP-31-Z-9090", stops: ["Paderu Depot", "Chintapalli", "Lammasingi", "Sileru Road", "G.K.Veedhi"], coordinates: [[18.0821, 82.6700], [17.8700, 82.3500], [17.8000, 82.2000]] },
  { id: "paderu-ananthagiri", from: "Paderu", to: "Ananthagiri", distance: "48 km", time: "1h 35m", fare: 38, busNo: "AP-31-Z-1048", stops: ["Paderu Depot", "Minumuluru Coffee Plantations", "Tyda", "Ananthagiri Coffee Estate"], coordinates: [[18.0821, 82.6700], [18.1500, 82.7200], [18.2300, 82.9000]] },
  { id: "paderu-koyyuru", from: "Paderu", to: "Koyyuru", distance: "78 km", time: "2h 40m", fare: 65, busNo: "AP-31-Z-1078", stops: ["Paderu Depot", "G.Madugula", "Mampa", "Koyyuru"], coordinates: [[18.0821, 82.6700], [17.9700, 82.5200], [17.7500, 82.2500]] },
  { id: "paderu-kakinada", from: "Paderu", to: "Kakinada", distance: "165 km", time: "5h 15m", fare: 180, busNo: "AP-31-Z-1165", stops: ["Paderu Depot", "Chintapalli", "Narsipatnam", "Tuni", "Kakinada Port Bus Stand"], coordinates: [[18.0821, 82.6700], [17.8700, 82.3500], [17.3500, 82.5500], [16.9891, 82.2475]] },
  { id: "paderu-minumuluru", from: "Paderu", to: "Minumuluru", distance: "12 km", time: "25m", fare: 15, busNo: "AP-31-Z-1012", stops: ["Paderu Depot", "Kothavalasa", "Minumuluru Waterfalls & Coffee"], coordinates: [[18.0821, 82.6700], [18.1200, 82.7000], [18.1500, 82.7200]] },
  { id: "paderu-chaparai", from: "Paderu", to: "Chaparai", distance: "52 km", time: "1h 40m", fare: 42, busNo: "AP-31-Z-1052", stops: ["Paderu Depot", "Minumuluru", "Chaparai Waterfalls Cascades"], coordinates: [[18.0821, 82.6700], [18.1500, 82.7200], [18.2800, 82.8300]] },
  { id: "paderu-dumbriguda", from: "Paderu", to: "Dumbriguda", distance: "62 km", time: "2h 10m", fare: 48, busNo: "AP-31-Z-1062", stops: ["Paderu Depot", "Minumuluru", "Chaparai", "Dumbriguda Tribal Centre"], coordinates: [[18.0821, 82.6700], [18.2000, 82.7800], [18.2700, 82.8500]] },
  { id: "paderu-skota", from: "Paderu", to: "S.Kota", distance: "82 km", time: "2h 35m", fare: 75, busNo: "AP-31-Z-1082", stops: ["Paderu Depot", "Ananthagiri", "Bowdara Ghat Road", "Srungavarapukota (S.Kota)"], coordinates: [[18.0821, 82.6700], [18.2300, 82.9000], [18.1100, 83.1500]] },
  { id: "paderu-lambasingi", from: "Paderu", to: "Lambasingi", distance: "50 km", time: "1h 35m", fare: 40, busNo: "AP-31-Z-1050", stops: ["Paderu Depot", "Tajangi Water Reservoir", "Cheruvupakalu", "Lambasingi Hill Station"], coordinates: [[18.0821, 82.6700], [17.9800, 82.6000], [17.9100, 82.5200]] },
  { id: "paderu-vanjangi", from: "Paderu", to: "Vanjangi", distance: "6 km", time: "15m", fare: 15, busNo: "AP-31-Z-2006", stops: ["Paderu Depot", "Kothavalasa", "Vanjangi Hills Sunrise Viewpoint"], coordinates: [[18.0821, 82.6700], [18.0750, 82.7200]] },
  { id: "paderu-seethammaparvatham", from: "Paderu", to: "Seethamma Parvatham", distance: "8 km", time: "20m", fare: 15, busNo: "AP-31-Z-2008", stops: ["Paderu Depot", "Paderu Agency Ghat", "Seethamma Parvatham Peak"], coordinates: [[18.0821, 82.6700], [18.0950, 82.6850]] },
  { id: "paderu-katiki", from: "Paderu", to: "Katiki", distance: "58 km", time: "1h 50m", fare: 45, busNo: "AP-31-Z-2058", stops: ["Paderu Depot", "Minumuluru", "Borra Junction", "Katiki Waterfalls"], coordinates: [[18.0821, 82.6700], [18.2300, 82.9000], [18.2950, 83.0200]] },
  { id: "paderu-kothapalli", from: "Paderu", to: "Kothapalli", distance: "42 km", time: "1h 20m", fare: 35, busNo: "AP-31-Z-2042", stops: ["Paderu Depot", "G.Madugula Road", "Kothapalli Waterfalls Nature Park"], coordinates: [[18.0821, 82.6700], [17.9500, 82.5500]] },
  { id: "paderu-galikonda", from: "Paderu", to: "Galikonda", distance: "54 km", time: "1h 45m", fare: 42, busNo: "AP-31-Z-2054", stops: ["Paderu Depot", "Minumuluru", "Galikonda Highest Viewpoint (5000 ft)"], coordinates: [[18.0821, 82.6700], [18.2600, 82.8800]] },
  { id: "paderu-matsyagundam", from: "Paderu", to: "Matsyagundam", distance: "28 km", time: "55m", fare: 25, busNo: "AP-31-Z-2028", stops: ["Paderu Depot", "Hukumpeta", "Matsyagundam Sacred Fish Stream"], coordinates: [[18.0821, 82.6700], [18.1700, 82.7100], [18.2100, 82.7300]] }
];

async function initBookingModule() {
  await loadRoutes();
  populateDestinationDropdown();
  setupBookingEvents();
  initBookingMap();
  renderMyTickets();
}

async function loadRoutes() {
  try {
    let res = await fetch('data/routes.json').catch(() => null);
    if (!res || !res.ok) {
      res = await fetch('/data/routes.json').catch(() => null);
    }
    if (!res || !res.ok) {
      res = await fetch('../data/routes.json').catch(() => null);
    }
    if (res && res.ok) {
      allRoutes = await res.json();
    } else {
      allRoutes = DEFAULT_ROUTES;
    }
  } catch (e) {
    allRoutes = DEFAULT_ROUTES;
  }
}

function populateDestinationDropdown() {
  const select = document.getElementById('bookingDestination');
  if (!select) return;

  const currentVal = select.value;
  select.innerHTML = '<option value="">-- ' + (window.getI18nText ? window.getI18nText('select_destination', 'Select Destination') : 'Select Destination') + ' --</option>';

  allRoutes.forEach(r => {
    const opt = document.createElement('option');
    opt.value = r.to;
    const destKey = 'opt_dest_' + (r.to ? r.to.toLowerCase().replace(/[^a-z]/g, '') : '');
    const localizedName = window.getI18nText ? window.getI18nText(destKey, r.to) : r.to;
    opt.textContent = `${localizedName} (${r.distance} - ₹${r.fare})`;
    select.appendChild(opt);
  });

  if (currentVal) select.value = currentVal;
}

let currentBookingGoogleLayer = null;

function initBookingMap() {
  const mapEl = document.getElementById('bookingMap');
  if (!mapEl || bookingMap) return;

  bookingMap = L.map('bookingMap').setView([18.0821, 82.6700], 10);

  // Initialize with Google Roadmap layer
  currentBookingGoogleLayer = L.tileLayer('https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
    subdomains: '0123',
    maxZoom: 20,
    attribution: '&copy; Google Maps | ALLURI ONE'
  }).addTo(bookingMap);

  // Setup Google Layer Switcher Pills for Booking Map
  const pills = document.querySelectorAll('.bmap-btn[data-blayer]');
  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      const mode = pill.getAttribute('data-blayer');
      pills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      if (currentBookingGoogleLayer) {
        bookingMap.removeLayer(currentBookingGoogleLayer);
      }

      let lyrs = 'm';
      if (mode === 'hybrid') lyrs = 'y';
      else if (mode === 'terrain') lyrs = 'p';

      currentBookingGoogleLayer = L.tileLayer(`https://mt{s}.google.com/vt/lyrs=${lyrs}&x={x}&y={y}&z={z}`, {
        subdomains: '0123',
        maxZoom: 20,
        attribution: '&copy; Google Maps'
      }).addTo(bookingMap);
    });
  });
}

function updateBookingMapForRoute(route) {
  if (!bookingMap) return;

  // Clear old markers & polylines
  if (bookingPolyline) bookingMap.removeLayer(bookingPolyline);
  bookingMarkers.forEach(m => bookingMap.removeLayer(m));
  bookingMarkers = [];

  if (!route || !route.coordinates || route.coordinates.length === 0) return;

  bookingPolyline = L.polyline(route.coordinates, {
    color: '#16a34a',
    weight: 5,
    opacity: 0.95
  }).addTo(bookingMap);

  // Start pin (Paderu)
  const startMarker = L.marker(route.coordinates[0]).addTo(bookingMap)
    .bindPopup(`<b>Start: Paderu Central Depot (531024)</b>`);
  bookingMarkers.push(startMarker);

  // End pin
  const endCoord = route.coordinates[route.coordinates.length - 1];
  const endMarker = L.marker(endCoord).addTo(bookingMap)
    .bindPopup(`<b>Destination: ${route.to}</b><br>Fare: ₹${route.fare}<br>Distance: ${route.distance}`).openPopup();
  bookingMarkers.push(endMarker);

  bookingMap.fitBounds(bookingPolyline.getBounds(), { padding: [30, 30] });

  // Update Google Maps Live Navigation Button
  const gmapActionWrap = document.getElementById('bookingGmapAction');
  const btnGmapNav = document.getElementById('btnBookingGmapNav');
  if (gmapActionWrap && btnGmapNav) {
    gmapActionWrap.style.display = 'block';
    btnGmapNav.href = `https://www.google.com/maps/dir/?api=1&origin=Paderu+Depot+531024&destination=${encodeURIComponent(route.to + ' Alluri Sitharama Raju District Andhra Pradesh')}&travelmode=driving`;
  }
}

function handleDestinationChange(destName) {
  selectedRoute = allRoutes.find(r => r.to.toLowerCase() === destName.toLowerCase());
  const summaryBox = document.getElementById('routeSummaryBox');
  const femaleBadge = document.getElementById('streeShaktiBadge');
  const payBtn = document.getElementById('btnSubmitBooking');

  if (!selectedRoute) {
    if (summaryBox) summaryBox.style.display = 'none';
    if (femaleBadge) femaleBadge.style.display = 'none';
    return;
  }

  // Check user gender for Stree Shakti Rule
  const currentUser = getCurrentUser();
  const isFemale = (currentUser && currentUser.gender && currentUser.gender.toLowerCase() === 'female');

  // Fill stats
  document.getElementById('statDistance').textContent = selectedRoute.distance;
  document.getElementById('statTime').textContent = selectedRoute.time;

  const fareEl = document.getElementById('statFare');
  if (isFemale) {
    fareEl.innerHTML = '<span style="text-decoration:line-through; font-size:0.85rem; color:#94a3b8;">₹' + selectedRoute.fare + '</span> <b style="color:#f472b6;">₹0 FREE</b>';
    if (femaleBadge) {
      femaleBadge.style.display = 'flex';
      femaleBadge.innerHTML = '🌸 <span>' + (window.getI18nText ? window.getI18nText('women_free_eligible', 'Eligible for FREE Ticket under Stree Shakti! Fare: Rs 0') : 'Stree Shakti Free Ticket: Rs 0') + '</span>';
    }
  } else {
    fareEl.textContent = `₹${selectedRoute.fare}`;
    if (femaleBadge) femaleBadge.style.display = 'none';
  }

  // Stops list
  const stopsEl = document.getElementById('routeStopsText');
  if (stopsEl && selectedRoute.stops) {
    stopsEl.textContent = selectedRoute.stops.join(' ➔ ');
  }

  if (summaryBox) summaryBox.style.display = 'block';

  // Update Map
  updateBookingMapForRoute(selectedRoute);

  // Update button text
  if (payBtn) {
    if (isFemale) {
      const freeText = window.getI18nText ? window.getI18nText('generate_free_pass', 'Generate Free Pass (Rs 0)') : 'Generate Free Pass (Rs 0)';
      payBtn.textContent = `🌸 ${freeText}`;
    } else {
      const payNowText = window.getI18nText ? window.getI18nText('pay_now', 'Pay & Book Ticket') : 'Pay & Book Ticket';
      payBtn.textContent = `🎫 ₹${selectedRoute.fare} - ${payNowText}`;
    }
  }
}

function setupBookingEvents() {
  const destSelect = document.getElementById('bookingDestination');
  if (destSelect) {
    destSelect.addEventListener('change', (e) => {
      handleDestinationChange(e.target.value);
    });
  }

  // UPI method selection
  const upiButtons = document.querySelectorAll('.upi-btn');
  upiButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      upiButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedUpi = btn.dataset.method || 'phonepe';
    });
  });

  // Submit Booking
  const bookForm = document.getElementById('bookingForm');
  if (bookForm) {
    bookForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      await executeBooking();
    });
  }

  // Scan Bus OTP Verification Demo
  const btnScanOtp = document.getElementById('btnVerifyBusOtp');
  if (btnScanOtp) {
    btnScanOtp.addEventListener('click', () => {
      verifyBusOtp();
    });
  }
}

async function executeBooking() {
  if (!selectedRoute) {
    alert("Please select a destination first!");
    return;
  }

  const currentUser = getCurrentUser() || {
    name: 'Citizen Passenger',
    phone: '9876543210',
    gender: 'Female'
  };

  const isFemale = (currentUser.gender && currentUser.gender.toLowerCase() === 'female');
  const finalFare = isFemale ? 0 : selectedRoute.fare;
  const bookingId = `ALLURI-${Date.now().toString().slice(-4)}`;
  const journeyDate = new Date().toISOString().split('T')[0];

  const bookingPayload = {
    bookingId,
    userPhone: currentUser.phone,
    userName: currentUser.name,
    from: "Paderu",
    to: selectedRoute.to,
    fare: finalFare,
    gender: currentUser.gender,
    busNo: selectedRoute.busNo || "AP-31-Z-1234",
    journeyDate
  };

  // 1. Try sending to backend API
  try {
    const res = await fetch('/api/booking/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bookingPayload)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.booking) {
        saveBookingLocally(data.booking);
        displayGeneratedTicket(data.booking);
        return;
      }
    }
  } catch (err) {
    console.warn("Backend booking offline, proceeding with LocalStorage mode.", err);
  }

  // 2. Fallback to full client generation
  const localBooking = {
    ...bookingPayload,
    isFree: isFemale,
    qr: `TICKET:${bookingId}|FROM:Paderu|TO:${selectedRoute.to}|FARE:${finalFare}|DATE:${journeyDate}`,
    status: 'Active',
    createdAt: new Date().toISOString()
  };

  saveBookingLocally(localBooking);
  displayGeneratedTicket(localBooking);
}

function saveBookingLocally(booking) {
  let list = JSON.parse(localStorage.getItem('alluri_bookings') || '[]');
  list.unshift(booking);
  localStorage.setItem('alluri_bookings', JSON.stringify(list));
  renderMyTickets();
}

function displayGeneratedTicket(booking) {
  currentDisplayedBooking = booking;
  const container = document.getElementById('ticketDisplayContainer');
  if (!container) return;

  const tTitle = window.getI18nText ? window.getI18nText('ticket_alluri_title', '🚍 ALLURI ONE - APSRTC DIGITAL TICKET') : '🚍 ALLURI ONE - APSRTC DIGITAL TICKET';
  const tSub = window.getI18nText ? window.getI18nText('ticket_depot_subtitle', 'Paderu Depot - Agency Express Service') : 'Paderu Depot - Agency Express Service';
  const tScan = window.getI18nText ? window.getI18nText('ticket_scan_bus', 'SCAN ON BUS BOARDING') : 'SCAN ON BUS BOARDING';
  const tPrint = window.getI18nText ? window.getI18nText('ticket_print_btn', '🖨️ Print Ticket') : '🖨️ Print Ticket';
  const tView = window.getI18nText ? window.getI18nText('ticket_view_my_tickets', '📲 View in My Tickets') : '📲 View in My Tickets';
  const tBookId = window.getI18nText ? window.getI18nText('ticket_booking_id', 'BOOKING ID:') : 'BOOKING ID:';
  const tPass = window.getI18nText ? window.getI18nText('ticket_passenger_phone', 'PASSENGER NAME & PHONE:') : 'PASSENGER NAME & PHONE:';
  const tRoute = window.getI18nText ? window.getI18nText('ticket_route', 'ROUTE:') : 'ROUTE:';
  const tBusDate = window.getI18nText ? window.getI18nText('ticket_bus_date', 'ASSIGNED BUS & DATE:') : 'ASSIGNED BUS & DATE:';
  const tFare = window.getI18nText ? window.getI18nText('ticket_total_fare', 'TOTAL FARE:') : 'TOTAL FARE:';
  const tStatus = window.getI18nText ? window.getI18nText('ticket_status', 'STATUS:') : 'STATUS:';
  const fromName = window.getI18nText ? window.getI18nText('paderu_name', 'Paderu') : 'Paderu';
  const destKey = 'opt_dest_' + (booking.to ? booking.to.toLowerCase().replace(/[^a-z]/g, '') : '');
  const toName = window.getI18nText ? window.getI18nText(destKey, booking.to) : booking.to;

  container.innerHTML = `
    <div class="ticket-card" id="printableTicket">
      <div class="ticket-header" style="${booking.isFree ? 'background: linear-gradient(135deg, #d946ef, #ff1a53);' : ''}">
        <div>
          <h3>${tTitle}</h3>
          <span style="font-size:0.75rem; opacity:0.9;">${tSub}</span>
        </div>
        <span class="ticket-badge">${booking.isFree ? '🌸 STREE SHAKTI FREE' : 'PAID ' + (booking.fare ? '₹' + booking.fare : '₹0')}</span>
      </div>

      <div class="ticket-body">
        <div class="ticket-info-col">
          <div class="ticket-row">
            <span>${tBookId}</span>
            <strong style="color:#ff1a53; font-size:1.2rem;">${booking.bookingId}</strong>
          </div>
          <div class="ticket-row">
            <span>${tPass}</span>
            <strong>${booking.userName || 'Passenger'} (${booking.userPhone || 'Registered'})</strong>
          </div>
          <div class="ticket-row">
            <span>${tRoute}</span>
            <strong>${fromName} ➔ ${toName}</strong>
          </div>
          <div class="ticket-row">
            <span>${tBusDate}</span>
            <strong>${booking.busNo || 'AP-31-Z-1234'} | ${booking.journeyDate || new Date().toISOString().split('T')[0]}</strong>
          </div>
          <div class="ticket-row">
            <span>${tFare}</span>
            <strong style="font-size:1.2rem; color:${booking.isFree ? '#FF1493' : '#111'};">
              ${booking.isFree ? '₹0 (STREE SHAKTI MAHALAKSHMI FREE)' : '₹' + booking.fare}
            </strong>
          </div>
          <div class="ticket-row">
            <span>${tStatus}</span>
            <span style="color:#10b981; font-weight:800;">● ${booking.status || 'Active'}</span>
          </div>
        </div>

        <div class="ticket-qr-box">
          <div id="ticketQrElement"></div>
          <span>${tScan}</span>
        </div>
      </div>

      <div class="ticket-actions">
        <button class="btn-ticket-action btn-print-action" onclick="window.printTicket()">🖨️ ${tPrint}</button>
        <button class="btn-ticket-action btn-download-action" onclick="window.downloadTicket()">⬇️ Download Ticket Only</button>
        <button class="btn-ticket-action btn-whatsapp-action" onclick="window.shareTicketOnWhatsApp()">📲 Share on WhatsApp</button>
        <button class="btn-ticket-action" onclick="window.showSection('qr')">${tView}</button>
      </div>
    </div>
  `;

  // Render QR Code using qrcode.js CDN
  const qrContainer = document.getElementById('ticketQrElement');
  if (qrContainer && typeof QRCode !== 'undefined') {
    qrContainer.innerHTML = '';
    new QRCode(qrContainer, {
      text: booking.qr || `ALLURI:${booking.bookingId}:${booking.to}`,
      width: 130,
      height: 130,
      colorDark: "#111111",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.M
    });
  }

  // Scroll to ticket smoothly
  container.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function renderMyTickets() {
  const container = document.getElementById('myTicketsList');
  if (!container) return;

  const tickets = JSON.parse(localStorage.getItem('alluri_bookings') || '[]');

  if (tickets.length === 0) {
    const emptyMsg = window.getI18nText ? window.getI18nText('no_tickets_yet', 'No tickets booked yet. Book your first bus ticket now!') : 'No tickets booked yet. Book your first bus ticket now!';
    container.innerHTML = `<p style="color:#cbd5e1; font-weight:600; text-align:center; padding:20px; background:rgba(15,23,42,0.45); border-radius:12px; border:1px solid rgba(255,255,255,0.15);">${emptyMsg}</p>`;
    return;
  }

  container.innerHTML = tickets.map(t => `
    <div class="history-item ${t.status === 'Used' ? 'used' : ''}">
      <div class="history-info">
        <h5>${t.from} ➔ ${t.to} <small style="color:${t.isFree ? '#ec4899' : '#38bdf8'}; font-weight:800;">(${t.isFree ? '🌸 FREE' : '₹' + t.fare})</small></h5>
        <p>ID: <b>${t.bookingId}</b> | Bus: ${t.busNo || 'AP-31-Z-1234'} | ${t.journeyDate || 'Today'}</p>
      </div>
      <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
        <span style="font-size:0.8rem; font-weight:700; color:${t.status === 'Used' ? '#94a3b8' : '#10b981'};">
          ${t.status || 'Active'}
        </span>
        <button type="button" class="btn-sm-ticket btn-print-sm" onclick='window.printSingleTicket(${JSON.stringify(t)})' title="Print Ticket Only">🖨️ Print</button>
        <button type="button" class="btn-sm-ticket btn-download-sm" onclick='window.downloadSingleTicket(${JSON.stringify(t)})' title="Download Ticket Only">⬇️ Download</button>
        <button type="button" class="btn-sm-ticket btn-whatsapp-sm" onclick='window.shareTicketOnWhatsApp(${JSON.stringify(t)})' title="Share on WhatsApp">📲 Share</button>
      </div>
    </div>
  `).join('');
}

function verifyBusOtp() {
  const input = document.getElementById('busOtpInput');
  const resultEl = document.getElementById('busOtpResult');
  const otpVal = input ? input.value.trim() : '';

  if (otpVal !== '1234') {
    if (resultEl) {
      resultEl.innerHTML = `<span style="color:#ef4444; font-weight:700;">❌ Invalid Bus OTP! Demo OTP is 1234</span>`;
    }
    return;
  }

  // Mark latest active ticket as Used
  let list = JSON.parse(localStorage.getItem('alluri_bookings') || '[]');
  if (list.length > 0) {
    list[0].status = 'Used';
    localStorage.setItem('alluri_bookings', JSON.stringify(list));
  }

  if (resultEl) {
    resultEl.innerHTML = `<span style="color:#10b981; font-weight:700;">✅ Bus AP-31-Z-1234 OTP 1234 Verified! Passenger Boarded Successfully.</span>`;
  }

  renderMyTickets();
}

function selectDestinationAndJump(destName) {
  const select = document.getElementById('bookingDestination');
  if (select) {
    select.value = destName;
    handleDestinationChange(destName);
  }
  if (window.showSection) {
    window.showSection('booking');
  }
}

// Dedicated Standalone Printable Ticket Generator (Ticket Only)
function generateTicketStandaloneHTML(booking) {
  const b = booking || currentDisplayedBooking;
  if (!b) return '';

  const qrContainer = document.getElementById('ticketQrElement');
  let qrImgSrc = '';
  if (qrContainer) {
    const canvas = qrContainer.querySelector('canvas');
    const img = qrContainer.querySelector('img');
    if (canvas) qrImgSrc = canvas.toDataURL('image/png');
    else if (img) qrImgSrc = img.src;
  }
  if (!qrImgSrc) {
    qrImgSrc = `https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(b.qr || 'ALLURI:' + b.bookingId)}`;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>ALLURI ONE APSRTC Ticket - ${b.bookingId}</title>
  <style>
    @page { size: auto; margin: 10mm; }
    body {
      font-family: 'Segoe UI', -apple-system, Roboto, sans-serif;
      margin: 0;
      padding: 20px;
      background: #f1f5f9;
      color: #0f172a;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
    }
    .ticket-container {
      max-width: 580px;
      width: 100%;
      background: #ffffff;
      border: 2px dashed #0284c7;
      border-radius: 18px;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
    }
    .t-header {
      background: ${b.isFree ? 'linear-gradient(135deg, #d946ef, #ff1a53)' : 'linear-gradient(135deg, #0284c7, #059669)'};
      color: #ffffff;
      padding: 18px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .t-header h2 { margin: 0; font-size: 1.3rem; letter-spacing: 0.5px; }
    .t-header p { margin: 4px 0 0; font-size: 0.8rem; opacity: 0.9; }
    .t-badge {
      background: #ffffff;
      color: #0f172a;
      font-weight: 900;
      font-size: 0.78rem;
      padding: 6px 12px;
      border-radius: 20px;
      white-space: nowrap;
    }
    .t-body {
      padding: 24px;
      display: flex;
      gap: 20px;
      align-items: center;
    }
    .t-info { flex: 1; }
    .t-row { margin-bottom: 12px; }
    .t-label { font-size: 0.72rem; color: #64748b; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; }
    .t-val { font-size: 1rem; font-weight: 800; color: #0f172a; margin-top: 2px; }
    .t-val.highlight { font-size: 1.3rem; color: #0284c7; }
    .t-qr {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 12px;
      background: #f8fafc;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
      text-align: center;
    }
    .t-qr img { width: 130px; height: 130px; }
    .t-qr span { font-size: 0.68rem; font-weight: 800; color: #0f172a; margin-top: 6px; letter-spacing: 0.5px; }
    .t-footer {
      background: #f8fafc;
      padding: 14px 24px;
      border-top: 1px solid #e2e8f0;
      font-size: 0.75rem;
      color: #64748b;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    @media print {
      body { background: #ffffff; padding: 0; }
      .ticket-container { box-shadow: none; border: 2px solid #000000; width: 100%; max-width: 100%; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="ticket-container">
    <div class="t-header">
      <div>
        <h2>🚍 ALLURI ONE • APSRTC DIGITAL TICKET</h2>
        <p>పాడేరు డిపో (Paderu Depot - 531024) • Agency Express Service</p>
      </div>
      <div class="t-badge">${b.isFree ? '🌸 STREE SHAKTI FREE' : 'PAID ₹' + (b.fare || '0')}</div>
    </div>
    <div class="t-body">
      <div class="t-info">
        <div class="t-row">
          <div class="t-label">BOOKING ID</div>
          <div class="t-val highlight">${b.bookingId}</div>
        </div>
        <div class="t-row">
          <div class="t-label">PASSENGER NAME & PHONE</div>
          <div class="t-val">${b.userName || 'Passenger'} (${b.userPhone || 'Registered'})</div>
        </div>
        <div class="t-row">
          <div class="t-label">ROUTE</div>
          <div class="t-val">${b.from || 'Paderu'} ➔ ${b.to}</div>
        </div>
        <div class="t-row">
          <div class="t-label">ASSIGNED BUS & DATE</div>
          <div class="t-val">${b.busNo || 'AP-31-Z-1234'} • ${b.journeyDate || new Date().toISOString().split('T')[0]}</div>
        </div>
        <div class="t-row">
          <div class="t-label">TOTAL FARE</div>
          <div class="t-val" style="color:${b.isFree ? '#ec4899' : '#059669'}; font-size:1.15rem;">
            ${b.isFree ? '₹0 (STREE SHAKTI FREE)' : '₹' + b.fare}
          </div>
        </div>
        <div class="t-row">
          <div class="t-label">TICKET STATUS</div>
          <div class="t-val" style="color:#10b981;">● ${b.status || 'Active (Verified)'}</div>
        </div>
      </div>
      <div class="t-qr">
        <img src="${qrImgSrc}" alt="Scan QR" />
        <span>SCAN ON BOARDING</span>
      </div>
    </div>
    <div class="t-footer">
      <div>📍 ALLURI SITHARAMA RAJU DISTRICT (PADERU)</div>
      <div>Official APSRTC Digital Pass</div>
    </div>
  </div>
</body>
</html>`;
}

// 1. Download Ticket Only (Instant .html file download)
function downloadTicket(booking) {
  const b = booking || currentDisplayedBooking;
  if (!b) {
    alert("No active ticket found to download!");
    return;
  }
  const htmlContent = generateTicketStandaloneHTML(b);
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `AlluriOne_Ticket_${b.bookingId}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// 2. Print Ticket Only (Opens dedicated isolated print window with ticket only)
function printTicket(booking) {
  const b = booking || currentDisplayedBooking;
  if (!b) {
    window.print();
    return;
  }
  const htmlContent = generateTicketStandaloneHTML(b);
  const printWindow = window.open('', '_blank', 'width=650,height=750');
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

// Functions for History List
function printSingleTicket(ticketObj) {
  printTicket(ticketObj);
}

function downloadSingleTicket(ticketObj) {
  downloadTicket(ticketObj);
}

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('alluri_user')) || null;
  } catch (e) {
    return null;
  }
}

// Listen to language change to re-render dropdown and tickets
window.addEventListener('languageChanged', () => {
  populateDestinationDropdown();
  renderMyTickets();
  if (currentDisplayedBooking) {
    displayGeneratedTicket(currentDisplayedBooking);
  }
});

// 3. Share Ticket on WhatsApp (Zero Internet / Messenger forwarding)
function shareTicketOnWhatsApp(booking) {
  const b = booking || currentDisplayedBooking;
  if (!b) {
    alert("No active ticket found to share!");
    return;
  }
  const text = `🚍 *ALLURI ONE • APSRTC DIGITAL TICKET*
━━━━━━━━━━━━━━━━━━━━━━
🎫 *Booking ID:* ${b.bookingId}
👤 *Passenger:* ${b.userName || 'Passenger'} (${b.userPhone || 'Registered'})
📍 *Route:* ${b.from} ➔ ${b.to}
🚌 *Assigned Bus:* ${b.busNo || 'AP-31-Z-1234'}
📅 *Date:* ${b.journeyDate || new Date().toISOString().split('T')[0]}
💰 *Fare:* ${b.isFree ? '🌸 FREE (STREE SHAKTI)' : '₹' + b.fare}
✅ *Status:* ${b.status || 'Active (Verified)'}
━━━━━━━━━━━━━━━━━━━━━━
🚨 *24x7 Emergency Helpline:* 112 | Paderu Depot: 08935-252222
📍 *ALLURI SITHARAMA RAJU DISTRICT (PADERU - 531024)*`;

  const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
}

// 4. Voice Booking Assistant (Telugu & English)
function startVoiceBookingSearch() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert("Voice recognition is not supported in this browser. Please use Chrome or Edge.");
    return;
  }

  const voiceFeedback = document.getElementById('voiceSearchStatus');
  if (voiceFeedback) {
    voiceFeedback.style.display = 'block';
    voiceFeedback.innerHTML = '🎙️ <b>వింటున్నాము... మాట్లాడండి (Listening... speak your destination in Telugu or English)</b>';
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'te-IN';
  recognition.interimResults = false;
  recognition.maxAlternatives = 3;

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript.toLowerCase().trim();
    if (voiceFeedback) {
      voiceFeedback.innerHTML = `🗣️ వినిపించింది: <b>"${transcript}"</b>... శోధిస్తున్నాం`;
    }

    const destinationMap = {
      'అరకు': 'Araku', 'araku': 'Araku',
      'వనజాంగి': 'Vanjangi', 'vanjangi': 'Vanjangi', 'మేఘ': 'Vanjangi', 'clouds': 'Vanjangi',
      'సీతమ్మ': 'Seethamma Parvatham', 'seethamma': 'Seethamma Parvatham', 'sithamma': 'Seethamma Parvatham',
      'లంబసింగి': 'Lambasingi', 'lambasingi': 'Lambasingi', 'లమ్మసింగి': 'Lambasingi', 'కశ్మీర్': 'Lambasingi',
      'కటికి': 'Katiki', 'katiki': 'Katiki',
      'కొత్తపల్లి': 'Kothapalli', 'kothapalli': 'Kothapalli',
      'బొర్రా': 'Borra', 'borra': 'Borra', 'గుహలు': 'Borra',
      'చాపరాయి': 'Chaparai', 'chaparai': 'Chaparai',
      'అనంతగిరి': 'Ananthagiri', 'ananthagiri': 'Ananthagiri',
      'మినుములూరు': 'Minumuluru', 'minumuluru': 'Minumuluru',
      'గాలికొండ': 'Galikonda', 'galikonda': 'Galikonda',
      'మత్స్యగుండం': 'Matsyagundam', 'matsyagundam': 'Matsyagundam',
      'పెదబయలు': 'Pedabayalu', 'pedabayalu': 'Pedabayalu',
      'చింతపల్లి': 'Chintapalli', 'chintapalli': 'Chintapalli',
      'వైజాగ్': 'Vizag', 'vizag': 'Vizag', 'విశాఖ': 'Vizag',
      'జి.మాడుగుల': 'G.Madugula', 'madugula': 'G.Madugula',
      'హుకుంపేట': 'Hukumpeta', 'hukumpeta': 'Hukumpeta',
      'ముంచంగిపుట్టు': 'Munchingputtu', 'munchingputtu': 'Munchingputtu'
    };

    let matched = null;
    for (const [key, dest] of Object.entries(destinationMap)) {
      if (transcript.includes(key)) {
        matched = dest;
        break;
      }
    }

    if (matched) {
      if (voiceFeedback) {
        voiceFeedback.innerHTML = `✅ గమ్యస్థానం గుర్తించబడింది: <b>${matched}</b>`;
        setTimeout(() => { voiceFeedback.style.display = 'none'; }, 2500);
      }
      selectDestinationAndJump(matched);
      if ('speechSynthesis' in window) {
        try {
          const utter = new SpeechSynthesisUtterance(`${matched} ఎంపిక చేయబడింది`);
          utter.lang = 'te-IN';
          window.speechSynthesis.speak(utter);
        } catch (e) {}
      }
    } else {
      if (voiceFeedback) {
        voiceFeedback.innerHTML = `⚠️ గమ్యస్థానం గుర్తించలేకపోయాం: "${transcript}". దయచేసి డ్రాప్‌డౌన్ నుండి ఎంచుకోండి.`;
        setTimeout(() => { voiceFeedback.style.display = 'none'; }, 4000);
      }
    }
  };

  recognition.onerror = (e) => {
    if (voiceFeedback) {
      voiceFeedback.innerHTML = `❌ వాయిస్ రికగ్నిషన్ లోపం (${e.error}). మళ్ళీ ప్రయత్నించండి.`;
      setTimeout(() => { voiceFeedback.style.display = 'none'; }, 3000);
    }
  };

  recognition.start();
}

// Window exports
window.initBookingModule = initBookingModule;
window.handleDestinationChange = handleDestinationChange;
window.selectDestinationAndJump = selectDestinationAndJump;
window.printTicket = printTicket;
window.downloadTicket = downloadTicket;
window.shareTicketOnWhatsApp = shareTicketOnWhatsApp;
window.startVoiceBookingSearch = startVoiceBookingSearch;
window.printSingleTicket = printSingleTicket;
window.downloadSingleTicket = downloadSingleTicket;
window.renderMyTickets = renderMyTickets;

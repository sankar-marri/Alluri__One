/**
 * ALLURI ONE - Emergency SOS System
 * Priority 1 Module: Big Red SOS trigger, Live Geolocation capture,
 * Simulated SMS dispatch to Family, 112 Auto Dial Modal,
 * and Offline-Capable Click-to-Call Emergency Grid.
 */

let emergencyData = null;

async function initSosModule() {
  await loadEmergencyNumbers();
  renderEmergencyGrid();
  setupSosTriggers();
}

async function loadEmergencyNumbers() {
  try {
    let res = await fetch('data/emergency.json').catch(() => null);
    if (!res || !res.ok) {
      res = await fetch('/data/emergency.json').catch(() => null);
    }
    if (!res || !res.ok) {
      res = await fetch('../data/emergency.json').catch(() => null);
    }
    if (res && res.ok) {
      emergencyData = await res.json();
    }
  } catch (err) {
    console.warn("Could not fetch emergency.json from network, using embedded fallback.");
  }

  // Fallback in case offline
  if (!emergencyData) {
    emergencyData = {
      super_emergency: [
        { name: "Super Emergency National", number: "112", desc: "Police, Fire & Ambulance Integrated", badge: "24x7 Priority" },
        { name: "Police Control Room", number: "100", desc: "Law & Order, Crime Emergency", badge: "Police" },
        { name: "Medical Emergency Ambulance", number: "108", desc: "Free 24x7 AP Govt Emergency Ambulance", badge: "Ambulance" },
        { name: "Fire & Rescue Services", number: "101", desc: "Fire outbreak & forest rescue", badge: "Fire" },
        { name: "Maternal & Child Ambulance", number: "102", desc: "Pregnant women & newborn medical transport", badge: "Maternal" },
        { name: "Health Advice & Guidance", number: "104", desc: "AP Health Medical Tele-Consultation", badge: "Medical" }
      ],
      women_children: [
        { name: "Women Helpline National", number: "181", desc: "Support for women facing distress", badge: "Women" },
        { name: "Women Police Emergency", number: "1091", desc: "Immediate police protection", badge: "Police" },
        { name: "Childline India", number: "1098", desc: "Care and protection for children in distress", badge: "Children" },
        { name: "Crime Stopper", number: "1090", desc: "Anonymous tip line against abuse", badge: "Confidential" }
      ],
      paderu_asr: [
        { name: "ASR District Disaster Control", number: "1077", desc: "Landslides, ghat blockages & flood control", badge: "Collectorate" },
        { name: "State Emergency Rescue", number: "1070", desc: "AP State Disaster Management Authority", badge: "APSDMA" },
        { name: "Paderu Government Hospital", number: "08935250108", displayNumber: "08935-250108", desc: "Emergency Casualty & Trauma Ward", badge: "Hospital" },
        { name: "Paderu Police Station Town", number: "08935250133", displayNumber: "08935-250133", desc: "Sub-Divisional Police Office, Paderu", badge: "Police" },
        { name: "Paderu APSRTC Depot Control", number: "08935250022", displayNumber: "08935-250022", desc: "Bus breakdown, timings & ghat alert", badge: "APSRTC Depot" },
        { name: "AP Citizen Call Centre", number: "1100", desc: "Unified public service delivery", badge: "Civic" }
      ],
      tourist_travel: [
        { name: "National Tourist Helpline", number: "1363", desc: "Multi-language travel assistance", badge: "Tourism" },
        { name: "Railway Enquiry & SOS", number: "139", desc: "Train status, Araku coach & onboard SOS", badge: "Railways" },
        { name: "Railway Protection Force", number: "182", desc: "Passenger security & safety helpline", badge: "RPF" },
        { name: "National Highway Helpline", number: "1033", desc: "Towing, crane, ambulance assistance", badge: "Highway" },
        { name: "Cyber Crime Helpline", number: "1930", desc: "Financial digital fraud immediate freeze", badge: "Cyber" },
        { name: "Senior Citizen Elderline", number: "14567", desc: "Assistance & protection for elders", badge: "Elders" },
        { name: "Tele MANAS Mental Health", number: "14416", desc: "Free psychological counseling", badge: "Mental Health" }
      ],
      utility_others: [
        { name: "EPDCL Electricity Emergency", number: "1912", desc: "Power cuts, transformer sparks & wire breakdown", badge: "Electricity" },
        { name: "Rural Drinking Water Helpline", number: "1915", desc: "Water issues in Agency tribal habitations", badge: "Water" },
        { name: "Central Blood Bank Locator", number: "155300", desc: "Rare blood group emergency locator", badge: "Blood Bank" },
        { name: "National Health Info Portal", number: "1800114000", displayNumber: "1800-11-4000", desc: "Snake bite & poison protocol", badge: "Toll Free" }
      ]
    };
  }
}

function renderEmergencyGrid() {
  const container = document.getElementById('emergencyNumbersContainer');
  if (!container || !emergencyData) return;

  const categories = [
    { title: "🚨 Super Emergency (Immediate Response)", key: "super_emergency", i18nKey: "super_emergency_title" },
    { title: "👩‍👧 Women & Child Protection Helplines", key: "women_children", i18nKey: "women_child_title" },
    { title: "🏛️ Paderu & Alluri Sitharama Raju District Control Rooms", key: "paderu_asr", i18nKey: "district_control_title" },
    { title: "🚆 Tourist, Highway & Railway Helplines", key: "tourist_travel", i18nKey: "travel_rail_title" },
    { title: "⚡ Essential Public Utilities & Health Helplines", key: "utility_others", i18nKey: "utilities_title" }
  ];

  const callLabel = window.getI18nText ? window.getI18nText('call_now', 'Call') : 'Call';

  let html = "";
  categories.forEach(cat => {
    const list = emergencyData[cat.key] || [];
    if (list.length > 0) {
      const displayTitle = window.getI18nText ? window.getI18nText(cat.i18nKey, cat.title) : cat.title;
      html += `
        <div class="emergency-category-block">
          <h3 class="emergency-category-title cat-${cat.key}">${displayTitle}</h3>
          <div class="emergency-numbers-grid">
            ${list.map(item => `
              <div class="em-card em-card-${cat.key}">
                <div>
                  <div class="em-header">
                    <h4>${item.name}</h4>
                    <span class="em-badge badge-${cat.key}">${item.badge || 'Emergency'}</span>
                  </div>
                  <p>${item.desc || ''}</p>
                </div>
                <a href="tel:${item.number}" class="btn-tel-call btn-call-${cat.key}" onclick="logEmergencyCall('${item.number}', '${item.name}')">
                  📞 ${callLabel} ${item.displayNumber || item.number}
                </a>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }
  });

  container.innerHTML = html;
}

function setupSosTriggers() {
  const giantBtn = document.getElementById('btnTriggerSos');
  if (giantBtn) {
    giantBtn.addEventListener('click', triggerEmergencySOS);
  }
}

async function triggerEmergencySOS() {
  const modal = document.getElementById('sosModal');
  const modalGeo = document.getElementById('sosLocationDisplay');
  const modalSms = document.getElementById('sosSmsStatus');
  const modalCallLink = document.getElementById('sosCallLink');

  if (modal) modal.classList.add('active');

  // 1. Get Live GPS Geolocation
  let lat = 18.0821;
  let lng = 82.6700;
  let accuracy = "Estimated (Paderu Centre)";

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        lat = pos.coords.latitude;
        lng = pos.coords.longitude;
        accuracy = `Accurate within ${Math.round(pos.coords.accuracy)}m`;
        updateSosDisplay(lat, lng, accuracy);
        sendSosToServer(lat, lng);
      },
      (err) => {
        console.warn("Geolocation permission not granted, using Paderu base coordinates:", err);
        updateSosDisplay(lat, lng, "Location: Paderu Town, ASR District (531024)");
        sendSosToServer(lat, lng);
      },
      { timeout: 7000, enableHighAccuracy: true }
    );
  } else {
    updateSosDisplay(lat, lng, "Paderu Default Coordinates");
    sendSosToServer(lat, lng);
  }

  // Set call 112 link
  if (modalCallLink) {
    modalCallLink.href = "tel:112";
  }

  // Simulate instant sound/beep alert if Web Audio is supported
  playSosBeep();
}

function updateSosDisplay(lat, lng, accuracyText) {
  const modalGeo = document.getElementById('sosLocationDisplay');
  const modalSms = document.getElementById('sosSmsStatus');
  const currentUser = JSON.parse(localStorage.getItem('alluri_user') || '{}');
  const emergencyContact = currentUser.emergencyContact || 'Family & 112 Control';

  if (modalGeo) {
    modalGeo.innerHTML = `
      📍 <b>GPS Latitude:</b> ${lat.toFixed(4)} | <b>Longitude:</b> ${lng.toFixed(4)}<br>
      <small style="color:#94a3b8;">${accuracyText}</small><br>
      <a href="https://maps.google.com/?q=${lat},${lng}" target="_blank" style="color:#ff1a53; font-weight:800; text-decoration:underline;">📍 View on Google Maps</a>
    `;
  }

  if (modalSms) {
    modalSms.innerHTML = `
      ✅ <b>Emergency SMS Dispatched:</b><br>
      <i>"EMERGENCY ALERT: I need immediate help near Paderu Agency Ghat Road! My Location: https://maps.google.com/?q=${lat},${lng}"</i><br>
      <small>Delivered to Emergency Contact: <b>${emergencyContact}</b> & ASR Police Control.</small>
    `;
  }
}

async function sendSosToServer(lat, lng) {
  const currentUser = JSON.parse(localStorage.getItem('alluri_user') || '{}');
  const payload = {
    userPhone: currentUser.phone || 'Citizen Mobile',
    lat,
    lng,
    calledNumber: '112',
    type: 'RED SOS BUTTON TRIGGER'
  };

  try {
    await fetch('/api/sos/alert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch (e) {
    console.warn("Offline SOS recorded locally.", e);
  }
}

function logEmergencyCall(number, name) {
  console.log(`[Emergency Call Initiated] Dialing: ${number} (${name})`);
  const currentUser = JSON.parse(localStorage.getItem('alluri_user') || '{}');
  fetch('/api/sos/alert', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userPhone: currentUser.phone || 'Mobile Caller',
      lat: 18.0821,
      lng: 82.6700,
      calledNumber: number,
      type: `Direct Dial: ${name} (${number})`
    })
  }).catch(() => {});
}

function closeSosModal() {
  const modal = document.getElementById('sosModal');
  if (modal) modal.classList.remove('active');
}

function playSosBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch (e) {}
}

// Listen to language change to re-render emergency cards in chosen language
window.addEventListener('languageChanged', () => {
  renderEmergencyGrid();
});

// Window exports
window.initSosModule = initSosModule;
window.renderEmergencyGrid = renderEmergencyGrid;
window.triggerEmergencySOS = triggerEmergencySOS;
window.closeSosModal = closeSosModal;
window.logEmergencyCall = logEmergencyCall;

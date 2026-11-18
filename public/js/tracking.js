/**
 * ALLURI ONE - Live Bus Tracking System with Complete Google Maps Features Suite
 * Powered by Google Maps Live Layers, HTML5 Geolocation, Google Navigation & Street View APIs,
 * Live Ghat Telemetry HUD (Speed, Altitude, Weather), Search Places Autocomplete, and POI Layers.
 */

let trackingMap = null;
let currentGoogleLayer = null;
let trafficOverlayLayer = null;
let isTrafficActive = false;

let busMarker = null;
let routePolyline = null;
let liveInterval = null;
let userGpsMarker = null;
let userAccuracyCircle = null;
let userCoords = null;
let watchGpsId = null;
let searchResultMarker = null;

// Categorized POI Marker Layers
const poiMarkers = {
  bus: [],
  hospital: [],
  police: [],
  fuel: [],
  tourist: []
};

// Paderu coordinates
const PADERU_COORDS = [18.0821, 82.6700];

// Ghat Road Waypoints with Coordinates & Elevation Contours
const TRACKING_PATH = [
  { lat: 18.0821, lng: 82.6700, stop: "Paderu Central Depot", next: "Talari Singi", eta: 14, speed: 32, altitude: 904 },
  { lat: 18.0980, lng: 82.6820, stop: "Talari Singi Hairpin Curve", next: "Minumuluru", eta: 11, speed: 36, altitude: 945 },
  { lat: 18.1250, lng: 82.7010, stop: "Minumuluru Waterfalls Turn", next: "Gudem Junction", eta: 8, speed: 40, altitude: 980 },
  { lat: 18.1500, lng: 82.7200, stop: "Minumuluru Centre", next: "Matsyapuram", eta: 6, speed: 38, altitude: 1020 },
  { lat: 18.1820, lng: 82.7530, stop: "Matsyapuram Forest Road", next: "Chaparai", eta: 4, speed: 42, altitude: 980 },
  { lat: 18.2100, lng: 82.7900, stop: "Chaparai Valley Cascade", next: "Pedabayalu Cross", eta: 2, speed: 35, altitude: 915 },
  { lat: 18.2560, lng: 82.5230, stop: "Pedabayalu Tribal Terminal", next: "Terminal Arrived", eta: 0, speed: 0, altitude: 880 }
];

let currentWaypointIndex = 0;
let currentBusData = null;

// Prominent Points of Interest (POIs) across Alluri District
const ALLURI_POIS = [
  { name: "Paderu Central Bus Station", type: "bus", lat: 18.0821, lng: 82.6700, desc: "Main APSRTC Depot & Counter", phone: "08935-250022" },
  { name: "Talari Singi Ghat Bus Stop", type: "bus", lat: 18.0980, lng: 82.6820, desc: "Ghat road scenic passenger shelter", phone: "APSRTC Paderu" },
  { name: "Minumuluru Junction Stop", type: "bus", lat: 18.1500, lng: 82.7200, desc: "Passenger stop near waterfall entry", phone: "APSRTC Paderu" },
  { name: "Pedabayalu Tribal Bus Stand", type: "bus", lat: 18.2560, lng: 82.5230, desc: "Connecting deep agency habitations", phone: "APSRTC Paderu" },
  
  { name: "Paderu Area Government Hospital", type: "hospital", lat: 18.0795, lng: 82.6685, desc: "24/7 Trauma Care, ICU & Ambulance (108)", phone: "08935-250033" },
  { name: "Minumuluru Primary Health Centre", type: "hospital", lat: 18.1480, lng: 82.7180, desc: "First Aid & 24/7 Emergency Care", phone: "108 Emergency" },
  { name: "Pedabayalu Community Hospital", type: "hospital", lat: 18.2540, lng: 82.5210, desc: "Tribal Health Centre & Emergency Ward", phone: "108 Emergency" },
  
  { name: "Paderu District Police Station", type: "police", lat: 18.0835, lng: 82.6715, desc: "ASR District Police HQ & Control Room", phone: "112 / 08935-250044" },
  { name: "Talari Singi Forest Checkpost", type: "police", lat: 18.1020, lng: 82.6850, desc: "Ghat Road Safety & Vehicle Inspection", phone: "112 Police" },
  { name: "Pedabayalu Police Outpost", type: "police", lat: 18.2570, lng: 82.5250, desc: "Agency Area Law & Order Outpost", phone: "112 Police" },

  { name: "Bharat Petroleum Paderu Ghat Pump", type: "fuel", lat: 18.0860, lng: 82.6740, desc: "Petrol, Diesel & Free Air Check", phone: "24 Hours Open" },
  { name: "Indian Oil Agency Highway Pump", type: "fuel", lat: 18.0770, lng: 82.6640, desc: "High Speed Diesel & Engine Oil", phone: "Open 6AM - 10PM" },

  { name: "Minumuluru Waterfalls (Ghat Hairpin)", type: "tourist", lat: 18.1500, lng: 82.7200, desc: "Famous perennial hill cascade (980m MSL)", phone: "AP Tourism" },
  { name: "Matsyagundam Sacred Stream", type: "tourist", lat: 18.1820, lng: 82.7530, desc: "Ancient Sri Matsyalingeswara Swamy Temple", phone: "Temple Trust" },
  { name: "Chaparai Cascading Waterfalls", type: "tourist", lat: 18.2100, lng: 82.7900, desc: "Smooth rock water slide & picnic spot", phone: "AP Tourism" },
  { name: "Araku Valley Viewpoint", type: "tourist", lat: 18.3273, lng: 82.8775, desc: "Coffee plantations & tribal museum", phone: "AP Tourism" },
  { name: "Lambasingi (Kashmir of AP)", type: "tourist", lat: 17.8188, lng: 82.4939, desc: "Sub-zero mist, apple trees & hills", phone: "AP Tourism" }
];

// Google Maps Tile Layer Generator
function getGoogleTileLayer(lyrs) {
  return L.tileLayer(`https://mt{s}.google.com/vt/lyrs=${lyrs}&x={x}&y={y}&z={z}`, {
    subdomains: '0123',
    maxZoom: 20,
    attribution: '&copy; Google Maps | Alluri One Paderu'
  });
}

function initTrackingMap() {
  const mapElement = document.getElementById('trackingMap');
  if (!mapElement || trackingMap) return;

  // Initialize Map Centered on Paderu
  trackingMap = L.map('trackingMap', {
    zoomControl: false // We will add Google-style zoom control
  }).setView(PADERU_COORDS, 12);

  // Add Leaflet zoom control at bottom-right
  L.control.zoom({ position: 'bottomright' }).addTo(trackingMap);

  // Initialize Default Google Roadmap Layer
  currentGoogleLayer = getGoogleTileLayer('m').addTo(trackingMap);

  // Setup Telugu Velugu Bus Pin Icon with Radar Glow
  const teluguVeluguIcon = L.divIcon({
    className: 'custom-bus-pin-container',
    html: `
      <div class="custom-velugu-pin-wrap">
        <div class="velugu-radar-wave"></div>
        <div class="velugu-bus-badge-circle" title="APSRTC తెలుగు వెలుగు">
          🚌
        </div>
      </div>
    `,
    iconSize: [52, 52],
    iconAnchor: [26, 26]
  });

  // Polyline for Ghat Road Route
  const latLngs = TRACKING_PATH.map(p => [p.lat, p.lng]);
  routePolyline = L.polyline(latLngs, {
    color: '#16a34a', // Emerald green representing Telugu Velugu
    weight: 6,
    opacity: 0.95,
    dashArray: '8, 8'
  }).addTo(trackingMap);

  // Initial Bus Marker
  busMarker = L.marker(PADERU_COORDS, { icon: teluguVeluguIcon }).addTo(trackingMap);

  // Bind Google InfoWindow to Bus Marker
  bindBusInfoWindow({
    busNo: "AP-39-Z-4821",
    service: "APSRTC Telugu Velugu Ordinary Service",
    route: "Paderu - Minumuluru - Pedabayalu",
    currentStop: "Paderu Central Depot",
    nextStop: "Talari Singi",
    speed: 32,
    etaMinutes: 14,
    altitude: 904,
    liveLat: PADERU_COORDS[0],
    liveLng: PADERU_COORDS[1]
  });

  // Render Ghat Road Stop Markers
  renderGhatStops();

  // Render Alluri POIs (Hospitals, Police, Fuel, Waterfalls)
  renderPois();

  // Fit bounds nicely
  trackingMap.fitBounds(routePolyline.getBounds(), { padding: [50, 50] });

  // Setup Google Maps Controls & Events
  setupGmapControls();

  // Start polling / live move every 3 seconds
  startBusTrackingInterval();
}

// Bind Rich Google InfoWindow to Bus
function bindBusInfoWindow(data) {
  if (!busMarker) return;

  const gmapNavUrl = `https://www.google.com/maps/dir/?api=1&destination=${data.liveLat},${data.liveLng}&travelmode=driving`;
  const streetViewUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${data.liveLat},${data.liveLng}`;

  const content = `
    <div style="font-family:'Inter', sans-serif; min-width:240px; padding:4px;">
      <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:2px solid #16a34a; padding-bottom:6px; margin-bottom:8px;">
        <strong style="color:#15803d; font-size:1.05rem;">🚍 ${data.busNo}</strong>
        <span style="background:#fef08a; color:#854d0e; font-size:0.7rem; font-weight:800; padding:2px 6px; border-radius:10px;">TELUGU VELUGU</span>
      </div>
      <div style="font-size:0.8rem; color:#475569; margin-bottom:4px;">
        <b>Route:</b> ${data.route || "Paderu ➔ Pedabayalu"}
      </div>
      <div style="font-size:0.8rem; color:#0f172a; margin-bottom:4px;">
        <b>Current Stop:</b> 📍 ${data.currentStop}
      </div>
      <div style="font-size:0.8rem; color:#0f172a; margin-bottom:6px;">
        <b>Next Stop:</b> 🏁 ${data.nextStop} (ETA: <b>${data.etaMinutes} mins</b>)
      </div>
      <div style="display:flex; justify-content:space-between; background:#f1f5f9; padding:6px; border-radius:8px; font-size:0.78rem; margin-bottom:10px;">
        <span>Speed: <b style="color:#16a34a;">${data.speed} km/h</b></span>
        <span>Altitude: <b style="color:#0284c7;">${data.altitude || 910}m MSL</b></span>
      </div>
      <div style="display:flex; gap:6px;">
        <a href="${gmapNavUrl}" target="_blank" rel="noopener noreferrer" style="flex:1; text-align:center; background:#2563eb; color:#fff; text-decoration:none; padding:6px; border-radius:6px; font-size:0.75rem; font-weight:700;">
          🧭 Google Nav
        </a>
        <a href="${streetViewUrl}" target="_blank" rel="noopener noreferrer" style="flex:1; text-align:center; background:#0f172a; color:#fff; text-decoration:none; padding:6px; border-radius:6px; font-size:0.75rem; font-weight:700;">
          👁️ 360° View
        </a>
      </div>
    </div>
  `;

  busMarker.bindPopup(content);
}

// Render Waypoint Stop Pins
function renderGhatStops() {
  TRACKING_PATH.forEach((pt, index) => {
    const isTerminus = index === 0 || index === TRACKING_PATH.length - 1;
    const pinColor = index === 0 ? '#15803d' : (index === TRACKING_PATH.length - 1 ? '#dc2626' : '#2563eb');
    
    const stopIcon = L.divIcon({
      className: 'stop-pin',
      html: `
        <div style="background:${pinColor}; color:#fff; border-radius:14px; padding:3px 8px; font-size:10px; font-weight:800; white-space:nowrap; border:1.5px solid #fff; box-shadow:0 3px 8px rgba(0,0,0,0.3); display:flex; align-items:center; gap:4px;">
          <span>📍</span> ${pt.stop}
        </div>
      `,
      iconAnchor: [30, 20]
    });

    const marker = L.marker([pt.lat, pt.lng], { icon: stopIcon }).addTo(trackingMap);
    
    const navUrl = `https://www.google.com/maps/dir/?api=1&destination=${pt.lat},${pt.lng}&travelmode=driving`;
    const streetUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${pt.lat},${pt.lng}`;

    marker.bindPopup(`
      <div style="font-family:'Inter',sans-serif; padding:4px;">
        <strong style="color:${pinColor}; font-size:0.95rem;">🚏 ${pt.stop}</strong><br>
        <span style="font-size:0.8rem; color:#64748b;">Elevation: <b>${pt.altitude}m MSL</b></span><br>
        <div style="margin-top:8px; display:flex; gap:6px;">
          <a href="${navUrl}" target="_blank" style="padding:4px 8px; background:#2563eb; color:#fff; font-size:0.75rem; border-radius:4px; text-decoration:none; font-weight:700;">Directions</a>
          <a href="${streetUrl}" target="_blank" style="padding:4px 8px; background:#0f172a; color:#fff; font-size:0.75rem; border-radius:4px; text-decoration:none; font-weight:700;">Street View</a>
        </div>
      </div>
    `);
  });
}

// Render POIs on Map
function renderPois() {
  ALLURI_POIS.forEach(poi => {
    const iconClass = `gmap-poi-pin poi-pin-${poi.type}`;
    let iconEmoji = "📍";
    if (poi.type === "hospital") iconEmoji = "🏥";
    else if (poi.type === "police") iconEmoji = "🚓";
    else if (poi.type === "fuel") iconEmoji = "⛽";
    else if (poi.type === "tourist") iconEmoji = "📸";
    else if (poi.type === "bus") iconEmoji = "🚏";

    const poiIcon = L.divIcon({
      className: 'poi-custom-container',
      html: `
        <div class="${iconClass}">
          <span>${iconEmoji}</span> ${poi.name.split(' ')[0]}
        </div>
      `,
      iconAnchor: [30, 16]
    });

    const marker = L.marker([poi.lat, poi.lng], { icon: poiIcon }).addTo(trackingMap);

    const navUrl = `https://www.google.com/maps/dir/?api=1&destination=${poi.lat},${poi.lng}&travelmode=driving`;
    const streetUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${poi.lat},${poi.lng}`;

    marker.bindPopup(`
      <div style="font-family:'Inter', sans-serif; padding:4px;">
        <div style="font-size:0.75rem; color:#64748b; font-weight:700; text-transform:uppercase;">${poi.type}</div>
        <strong style="font-size:0.95rem; color:#0f172a;">${poi.name}</strong>
        <p style="font-size:0.8rem; color:#475569; margin:4px 0;">${poi.desc}</p>
        <div style="font-size:0.78rem; color:#059669; font-weight:700; margin-bottom:8px;">📞 ${poi.phone}</div>
        <div style="display:flex; gap:6px;">
          <a href="${navUrl}" target="_blank" style="padding:4px 10px; background:#2563eb; color:#fff; font-size:0.75rem; border-radius:4px; text-decoration:none; font-weight:700;">🧭 Navigate</a>
          <a href="${streetUrl}" target="_blank" style="padding:4px 10px; background:#0f172a; color:#fff; font-size:0.75rem; border-radius:4px; text-decoration:none; font-weight:700;">👁️ 360° View</a>
        </div>
      </div>
    `);

    if (poiMarkers[poi.type]) {
      poiMarkers[poi.type].push(marker);
    }
  });
}

// Setup Google Maps Toolbar, Layers & Search Controls
function setupGmapControls() {
  // 1. Google Layer Switcher
  const layerPills = document.querySelectorAll('.gmap-layer-pill[data-layer]');
  layerPills.forEach(pill => {
    pill.addEventListener('click', () => {
      const layerType = pill.getAttribute('data-layer');
      switchGoogleLayer(layerType, pill);
    });
  });

  // 2. Traffic Overlay Toggle
  const btnTraffic = document.getElementById('btnToggleTraffic');
  if (btnTraffic) {
    btnTraffic.addEventListener('click', toggleTrafficLayer);
  }

  // 3. Geolocation ("Locate Me / My GPS")
  const btnGps = document.getElementById('btnGpsLocate');
  if (btnGps) {
    btnGps.addEventListener('click', toggleUserGpsLocation);
  }

  // 4. Focus Bus Button
  const btnFocus = document.getElementById('btnFocusBus');
  if (btnFocus) {
    btnFocus.addEventListener('click', () => {
      if (currentBusData && trackingMap) {
        trackingMap.flyTo([currentBusData.liveLat, currentBusData.liveLng], 14, { duration: 1.2 });
        if (busMarker) busMarker.openPopup();
      }
    });
  }

  // 5. Toggle Fullscreen
  const btnFullscreen = document.getElementById('btnToggleFullscreen');
  if (btnFullscreen) {
    btnFullscreen.addEventListener('click', toggleMapFullscreen);
  }

  // 6. Toggle POI Filter Menu
  const btnPoiMenu = document.getElementById('btnTogglePoiMenu');
  const poiBar = document.getElementById('poiFilterBar');
  if (btnPoiMenu && poiBar) {
    btnPoiMenu.addEventListener('click', () => {
      poiBar.style.display = poiBar.style.display === 'none' ? 'flex' : 'none';
    });
  }

  // 7. POI Checkbox Filters
  ['Bus', 'Hospital', 'Police', 'Fuel', 'Tourist'].forEach(type => {
    const chk = document.getElementById(`chkPoi${type}`);
    if (chk) {
      chk.addEventListener('change', () => {
        const cat = type.toLowerCase();
        const isVisible = chk.checked;
        if (poiMarkers[cat]) {
          poiMarkers[cat].forEach(m => {
            if (isVisible) trackingMap.addLayer(m);
            else trackingMap.removeLayer(m);
          });
        }
      });
    }
  });

  // 8. Live Google Places Search & Geocoding
  setupSearchAutocomplete();
}

// Switch Google Maps Layer Modes
function switchGoogleLayer(layerType, clickedPill) {
  if (!trackingMap) return;

  // Remove existing base layer
  if (currentGoogleLayer) {
    trackingMap.removeLayer(currentGoogleLayer);
  }

  // Map layer code for Google tile server
  // m: standard roadmap
  // y: hybrid (satellite with road & village labels)
  // p: terrain (hillshading & elevation contours)
  // s: satellite only
  let lyrsCode = 'm';
  if (layerType === 'hybrid') lyrsCode = 'y';
  else if (layerType === 'terrain') lyrsCode = 'p';
  else if (layerType === 'satellite') lyrsCode = 's';

  currentGoogleLayer = getGoogleTileLayer(lyrsCode).addTo(trackingMap);

  // If traffic was enabled, ensure traffic is re-added on top
  if (isTrafficActive && trafficOverlayLayer) {
    trackingMap.removeLayer(trafficOverlayLayer);
    trafficOverlayLayer.addTo(trackingMap);
  }

  // Update active pill styling
  document.querySelectorAll('.gmap-layer-pill[data-layer]').forEach(p => p.classList.remove('active'));
  if (clickedPill) clickedPill.classList.add('active');
}

// Toggle Live Google Traffic Flow Layer
function toggleTrafficLayer() {
  if (!trackingMap) return;

  const btnTraffic = document.getElementById('btnToggleTraffic');
  const trafficText = document.getElementById('trafficPillText');

  isTrafficActive = !isTrafficActive;

  if (isTrafficActive) {
    if (!trafficOverlayLayer) {
      trafficOverlayLayer = getGoogleTileLayer('m,traffic');
    }
    trafficOverlayLayer.addTo(trackingMap);
    if (btnTraffic) btnTraffic.classList.add('active');
    if (trafficText) trafficText.textContent = "Traffic: LIVE";
  } else {
    if (trafficOverlayLayer && trackingMap.hasLayer(trafficOverlayLayer)) {
      trackingMap.removeLayer(trafficOverlayLayer);
    }
    if (btnTraffic) btnTraffic.classList.remove('active');
    if (trafficText) trafficText.textContent = "Traffic: OFF";
  }
}

// Live GPS Tracking
function toggleUserGpsLocation() {
  if (!('geolocation' in navigator)) {
    alert("Geolocation is not supported by your browser.");
    return;
  }

  const btnGps = document.getElementById('btnGpsLocate');

  if (watchGpsId) {
    // Stop tracking
    navigator.geolocation.clearWatch(watchGpsId);
    watchGpsId = null;
    if (userGpsMarker) trackingMap.removeLayer(userGpsMarker);
    if (userAccuracyCircle) trackingMap.removeLayer(userAccuracyCircle);
    if (btnGps) btnGps.classList.remove('gps-active');
    const distWrap = document.getElementById('hudUserDistWrap');
    if (distWrap) distWrap.style.display = 'none';
    return;
  }

  if (btnGps) btnGps.classList.add('gps-active');

  watchGpsId = navigator.geolocation.watchPosition(
    (pos) => {
      userCoords = [pos.coords.latitude, pos.coords.longitude];
      const accuracy = pos.coords.accuracy || 30;

      // Create or update user Google blue dot
      if (!userGpsMarker) {
        const userIcon = L.divIcon({
          className: 'user-gps-container',
          html: `<div class="gmap-user-pin" title="You are here"></div>`,
          iconSize: [20, 20],
          iconAnchor: [10, 10]
        });
        userGpsMarker = L.marker(userCoords, { icon: userIcon }).addTo(trackingMap);
        userAccuracyCircle = L.circle(userCoords, { radius: accuracy, color: '#3b82f6', fillOpacity: 0.15 }).addTo(trackingMap);
      } else {
        userGpsMarker.setLatLng(userCoords);
        userAccuracyCircle.setLatLng(userCoords);
        userAccuracyCircle.setRadius(accuracy);
      }

      // Compute Distance to Bus
      if (currentBusData) {
        const distKm = computeHaversineDistance(userCoords[0], userCoords[1], currentBusData.liveLat, currentBusData.liveLng);
        const distWrap = document.getElementById('hudUserDistWrap');
        const distVal = document.getElementById('hudUserDistVal');
        if (distWrap && distVal) {
          distWrap.style.display = 'flex';
          distVal.textContent = `${distKm.toFixed(1)} km`;
        }

        // Update Nav App Link
        const btnNav = document.getElementById('btnGmapNavApp');
        if (btnNav) {
          btnNav.href = `https://www.google.com/maps/dir/?api=1&origin=${userCoords[0]},${userCoords[1]}&destination=${currentBusData.liveLat},${currentBusData.liveLng}&travelmode=driving`;
        }
      }

      // Smooth pan on first locate
      trackingMap.setView(userCoords, 14, { animate: true });
    },
    (err) => {
      console.warn("GPS error:", err.message);
      if (btnGps) btnGps.classList.remove('gps-active');
    },
    { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
  );
}

// Compute Haversine distance in kilometers
function computeHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Google Places Search & Geocoding Autocomplete
function setupSearchAutocomplete() {
  const searchInput = document.getElementById('gmapSearchInput');
  const dropdown = document.getElementById('gmapSearchResults');
  const clearBtn = document.getElementById('gmapSearchClear');
  if (!searchInput || !dropdown) return;

  const SEARCH_ITEMS = [
    ...ALLURI_POIS,
    { name: "Paderu Town Centre", type: "town", lat: 18.0821, lng: 82.6700, desc: "Revenue Divisional Headquarters (531024)" },
    { name: "Araku Valley", type: "tourist", lat: 18.3273, lng: 82.8775, desc: "Famous Hill Station & Tribal Museum" },
    { name: "Borra Caves", type: "tourist", lat: 18.2804, lng: 83.0396, desc: "Historical Limestone Caves" },
    { name: "Lambasingi", type: "tourist", lat: 17.8188, lng: 82.4939, desc: "Kashmir of Andhra Pradesh" },
    { name: "Chintapalli", type: "town", lat: 17.8722, lng: 82.3528, desc: "Forest headquarters & Research Station" },
    { name: "G.Madugula", type: "town", lat: 18.0264, lng: 82.5028, desc: "Agency Mandal & Weekly Tribal Shandy" },
    { name: "Dumbriguda", type: "town", lat: 18.2714, lng: 82.8519, desc: "Enroute to Chaparai Waterfalls" },
    { name: "Ananthagiri", type: "tourist", lat: 18.2361, lng: 83.0117, desc: "Ghat road coffee plantations & viewpoints" },
    { name: "Munchingiputtu", type: "town", lat: 18.4231, lng: 82.5319, desc: "Jolaput Reservoir & Hydro Electric Project" },
    { name: "Hukumpeta", type: "town", lat: 18.1722, lng: 82.7222, desc: "Agricultural valley & tribal settlements" },
    { name: "Koyyuru", type: "town", lat: 17.6528, lng: 82.2389, desc: "Southern gateway to Alluri agency region" }
  ];

  searchInput.addEventListener('input', () => {
    const query = searchInput.value.trim().toLowerCase();
    if (clearBtn) clearBtn.style.display = query.length > 0 ? 'block' : 'none';

    if (query.length < 2) {
      dropdown.style.display = 'none';
      dropdown.innerHTML = '';
      return;
    }

    const matches = SEARCH_ITEMS.filter(item => 
      item.name.toLowerCase().includes(query) || (item.desc && item.desc.toLowerCase().includes(query))
    );

    if (matches.length === 0) {
      dropdown.innerHTML = `<div style="padding:10px 14px; font-size:0.82rem; color:#64748b;">No direct village match. Press Enter to search live Google/OSM Geocoder...</div>`;
      dropdown.style.display = 'block';
      return;
    }

    dropdown.innerHTML = matches.slice(0, 7).map(item => `
      <div class="gmap-search-item" data-lat="${item.lat}" data-lng="${item.lng}" data-name="${item.name}">
        <span>📍</span>
        <div style="flex:1;">
          <div><b>${item.name}</b></div>
          <small style="color:#64748b;">${item.desc || ""}</small>
        </div>
        <span class="item-type">${item.type}</span>
      </div>
    `).join('');

    dropdown.style.display = 'block';

    dropdown.querySelectorAll('.gmap-search-item').forEach(el => {
      el.addEventListener('click', () => {
        const lat = parseFloat(el.getAttribute('data-lat'));
        const lng = parseFloat(el.getAttribute('data-lng'));
        const name = el.getAttribute('data-name');
        
        searchInput.value = name;
        dropdown.style.display = 'none';

        flyToSearchResult(lat, lng, name);
      });
    });
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      clearBtn.style.display = 'none';
      dropdown.style.display = 'none';
      if (searchResultMarker && trackingMap) {
        trackingMap.removeLayer(searchResultMarker);
      }
    });
  }

  // Live online geocoder on Enter key
  searchInput.addEventListener('keydown', async (e) => {
    if (e.key === 'Enter') {
      const q = searchInput.value.trim();
      if (!q) return;
      dropdown.style.display = 'none';

      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q + ' Alluri Sitharama Raju Andhra Pradesh')}`);
        if (res.ok) {
          const list = await res.json();
          if (list && list.length > 0) {
            const first = list[0];
            flyToSearchResult(parseFloat(first.lat), parseFloat(first.lon), first.display_name.split(',')[0]);
          }
        }
      } catch (err) {
        console.warn("Live geocoder lookup error:", err);
      }
    }
  });

  // Close dropdown on click outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.gmap-search-wrap')) {
      dropdown.style.display = 'none';
    }
  });
}

function flyToSearchResult(lat, lng, name) {
  if (!trackingMap) return;

  if (searchResultMarker) {
    trackingMap.removeLayer(searchResultMarker);
  }

  const redPinIcon = L.divIcon({
    className: 'search-pin',
    html: `<div style="background:#dc2626; color:#fff; border-radius:50%; width:32px; height:32px; display:flex; align-items:center; justify-content:center; font-size:16px; border:2.5px solid #fff; box-shadow:0 0 14px rgba(220,38,38,0.8);">📍</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16]
  });

  searchResultMarker = L.marker([lat, lng], { icon: redPinIcon }).addTo(trackingMap);
  
  const navUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`;
  searchResultMarker.bindPopup(`
    <div style="font-family:'Inter', sans-serif;">
      <strong>📍 ${name}</strong><br>
      <small style="color:#64748b;">Coordinates: ${lat.toFixed(4)}, ${lng.toFixed(4)}</small><br>
      <a href="${navUrl}" target="_blank" style="display:inline-block; margin-top:6px; padding:4px 10px; background:#2563eb; color:#fff; font-size:0.75rem; border-radius:4px; text-decoration:none; font-weight:700;">Open in Google Maps</a>
    </div>
  `).openPopup();

  trackingMap.flyTo([lat, lng], 14, { duration: 1.4 });
}

// Toggle Fullscreen Map Mode
function toggleMapFullscreen() {
  const card = document.getElementById('trackingMapCard');
  if (!card) return;

  card.classList.toggle('gmap-fullscreen-active');
  const btnFullscreen = document.getElementById('btnToggleFullscreen');

  if (card.classList.contains('gmap-fullscreen-active')) {
    if (btnFullscreen) btnFullscreen.innerHTML = `✕ <span>Exit Fullscreen</span>`;
  } else {
    if (btnFullscreen) btnFullscreen.innerHTML = `⛶ <span>Fullscreen</span>`;
  }

  setTimeout(() => {
    if (trackingMap) trackingMap.invalidateSize();
  }, 250);
}

// Start polling / live move every 3 seconds
function startBusTrackingInterval() {
  if (liveInterval) clearInterval(liveInterval);

  liveInterval = setInterval(() => {
    updateBusLivePosition();
  }, 3000);
}

// Update Bus Position & Telemetry
async function updateBusLivePosition() {
  let busData = null;

  try {
    const res = await fetch('/api/buses/live');
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.bus) {
        busData = data.bus;
      }
    }
  } catch (e) {
    // Fallback to client-side waypoint cycling
  }

  if (!busData) {
    currentWaypointIndex = (currentWaypointIndex + 1) % TRACKING_PATH.length;
    const pt = TRACKING_PATH[currentWaypointIndex];
    busData = {
      busNo: "AP-39-Z-4821",
      service: "APSRTC Telugu Velugu Ordinary Service",
      route: "Paderu - Minumuluru - Pedabayalu",
      liveLat: pt.lat,
      liveLng: pt.lng,
      speed: pt.speed,
      altitude: pt.altitude,
      currentStop: pt.stop,
      nextStop: pt.next,
      etaMinutes: pt.eta,
      status: pt.eta === 0 ? "Arrived" : "On Time"
    };
  }

  currentBusData = busData;

  // Update marker on map smoothly
  if (busMarker && trackingMap) {
    const newLatLng = new L.LatLng(busData.liveLat, busData.liveLng);
    busMarker.setLatLng(newLatLng);
    bindBusInfoWindow(busData);
  }

  // Update HUD
  const hudSpeed = document.getElementById('hudSpeedVal');
  const hudAlt = document.getElementById('hudAltitudeVal');
  const hudWeather = document.getElementById('hudWeatherVal');

  if (hudSpeed) hudSpeed.innerHTML = `${busData.speed} <small>km/h</small>`;
  if (hudAlt) hudAlt.innerHTML = `${busData.altitude || 910} <small>m MSL</small>`;
  if (hudWeather) hudWeather.textContent = `${Math.round(23 - (busData.altitude - 900) * 0.01)}°C • Cool Mist`;

  // Update User Distance if GPS active
  if (userCoords) {
    const distKm = computeHaversineDistance(userCoords[0], userCoords[1], busData.liveLat, busData.liveLng);
    const distWrap = document.getElementById('hudUserDistWrap');
    const distVal = document.getElementById('hudUserDistVal');
    if (distWrap && distVal) {
      distWrap.style.display = 'flex';
      distVal.textContent = `${distKm.toFixed(1)} km`;
    }
  }

  // Update Google Navigation App Button Link
  const btnNav = document.getElementById('btnGmapNavApp');
  if (btnNav) {
    const originStr = userCoords ? `${userCoords[0]},${userCoords[1]}` : `18.0821,82.6700`;
    btnNav.href = `https://www.google.com/maps/dir/?api=1&origin=${originStr}&destination=${busData.liveLat},${busData.liveLng}&travelmode=driving`;
  }

  // Update Street View Link
  const btnStreet = document.getElementById('btnGmapStreetView');
  if (btnStreet) {
    btnStreet.href = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${busData.liveLat},${busData.liveLng}`;
  }

  // Update DOM Telemetry Cards
  const busNoEl = document.getElementById('liveBusNo');
  const speedEl = document.getElementById('liveBusSpeed');
  const currentStopEl = document.getElementById('liveCurrentStop');
  const nextStopEl = document.getElementById('liveNextStop');
  const etaTextEl = document.getElementById('liveEtaText');

  if (busNoEl) busNoEl.textContent = busData.busNo;
  if (speedEl) speedEl.textContent = `${busData.speed} km/h`;
  if (currentStopEl) currentStopEl.textContent = busData.currentStop;
  if (nextStopEl) nextStopEl.textContent = busData.nextStop;

  if (etaTextEl) {
    if (busData.etaMinutes > 0) {
      etaTextEl.textContent = window.getI18nText ? window.getI18nText('bus_coming_10mins', `Bus Coming in ${busData.etaMinutes} Mins`) : `Bus Coming in ${busData.etaMinutes} Mins`;
    } else {
      etaTextEl.textContent = "Bus Arrived at Terminal!";
    }
  }
}

// Multilingual Speech Announcement
function speakArrivalTime() {
  if (!('speechSynthesis' in window)) {
    alert("Speech Synthesis is not supported in this browser.");
    return;
  }

  const lang = window.getCurrentLanguage ? window.getCurrentLanguage() : 'telugu';
  const busNo = currentBusData ? currentBusData.busNo : "AP-39-Z-4821";
  const etaMins = currentBusData ? currentBusData.etaMinutes : 10;

  let speechText = "";
  if (lang === 'telugu') {
    speechText = `శ్రద్ధగా వినండి. APSRTC తెలుగు వెలుగు బస్సు నెంబరు ${busNo} పాడేరు డిపో నుండి బయలుదేరింది. బస్సు ${etaMins} నిమిషాల్లో రాబోతోంది.`;
  } else if (lang === 'tamil') {
    speechText = `கவனிக்கவும். APSRTC தெலுங்கு வெலுகு பேருந்து ${busNo} இன்னும் ${etaMins} நிமிடங்களில் வருகிறது.`;
  } else if (lang === 'malayalam') {
    speechText = `ശ്രദ്ധിക്കുക. APSRTC തെലുഗു വെലുഗു ബസ്സ് ${busNo} ${etaMins} മിനിറ്റിനുള്ളിൽ എത്തും.`;
  } else if (lang === 'oriya') {
    speechText = `ଧ୍ୟାନ ଦିଅନ୍ତୁ। APSRTC ତେଲୁଗୁ ଭେଲୁଗୁ ବସ୍ ${busNo} ${etaMins} ମିନିଟ୍ ମଧ୍ୟରେ ପହଞ୍ଚିବ।`;
  } else if (lang === 'kannada') {
    speechText = `ಗಮನಿಸಿ. APSRTC ತೆಲುಗು ವೆలుగు ಬಸ್ ${busNo} ${etaMins} ನಿಮಿಷಗಳಲ್ಲಿ ಬರಲಿದೆ.`;
  } else if (lang === 'bengali') {
    speechText = `মনোযোগ দিন। APSRTC তেলুগু ভেলুগু বাস ${busNo} ${etaMins} মিনিটের মধ্যে আসছে।`;
  } else {
    speechText = `Attention please. APSRTC Telugu Velugu Bus ${busNo} is approaching. Bus is arriving in ${etaMins} minutes.`;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(speechText);
  utterance.lang = window.getSpeechLangCode ? window.getSpeechLangCode(lang) : 'te-IN';
  utterance.rate = 0.95;
  utterance.pitch = 1.0;

  window.speechSynthesis.speak(utterance);
}

// Window exports
window.initTrackingMap = initTrackingMap;
window.speakArrivalTime = speakArrivalTime;

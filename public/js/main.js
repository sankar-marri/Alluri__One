/**
 * ALLURI ONE - Main Application Controller
 * Handles SPA Section Navigation, Authentication (Demo OTP 1234),
 * Stree Shakti Pass Generator, Student/Monthly Bus Pass,
 * Profile Management, and Admin Dashboard.
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initAuthSystem();
  initStreeShaktiModule();
  initBusPassModule();
  initAdminDashboard();
  initHeroSearch();

  // Initialize other modules
  if (window.initBookingModule) window.initBookingModule();
  if (window.initTrackingMap) window.initTrackingMap();
  if (window.initRoomsModule) window.initRoomsModule();
  if (window.initSosModule) window.initSosModule();
  if (window.initAiChatModule) window.initAiChatModule();

  // Apply RBAC permissions on startup
  const currentUser = getCurrentUser();
  applyRbacPermissions(currentUser);
  if (currentUser && currentUser.role === 'conductor') {
    renderConductorConsole();
  }

  // Check URL hash for direct deep links e.g., #admin, #sos, #booking, #conductor
  handleInitialHash();
});

/* ========================================================
   NAVIGATION & SECTION SHOW/HIDE
======================================================== */
function initNavigation() {
  const navLinks = document.querySelectorAll('.nav-link[data-section]');
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetSection = link.getAttribute('data-section');
      showSection(targetSection);

      // Close mobile menu if open
      const menu = document.getElementById('navMenu');
      if (menu) menu.classList.remove('active');
    });
  });

  // Mobile menu hamburger
  const toggleBtn = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');
  if (toggleBtn && menu) {
    toggleBtn.addEventListener('click', () => {
      menu.classList.toggle('active');
    });
  }
}

function showSection(sectionId) {
  // Update nav links active class
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(l => {
    if (l.getAttribute('data-section') === sectionId) {
      l.classList.add('active');
    } else {
      l.classList.remove('active');
    }
  });

  // Smooth scroll to section element
  const secEl = document.getElementById(`section-${sectionId}`) || document.getElementById(sectionId);
  if (secEl) {
    secEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Section specific triggers
  if (sectionId === 'tracking' && window.trackingMap) {
    setTimeout(() => { window.trackingMap.invalidateSize(); }, 300);
  }
  if (sectionId === 'booking' && window.bookingMap) {
    setTimeout(() => { window.bookingMap.invalidateSize(); }, 300);
  }
  if (sectionId === 'admin') {
    const user = getCurrentUser();
    if (!user || user.role !== 'admin') {
      alert("⚠️ యాక్సెస్ నిరాకరించబడింది (Access Denied):\nకేవలం డిపో అడ్మిన్‌లకు మాత్రమే అనుమతి ఉంది.\n(Depot Chief Admin role required)\n\nTip: Profile లేదా Login లో '👑 Depot Admin' రోల్ ఎంచుకోండి.");
      showSection('profile');
      return;
    }
    loadAdminStats();
  }
  if (sectionId === 'conductor') {
    const user = getCurrentUser();
    if (!user || (user.role !== 'conductor' && user.role !== 'admin')) {
      alert("⚠️ యాక్సెస్ నిరాకరించబడింది (Access Denied):\nకేవలం APSRTC కండక్టర్లకు మాత్రమే అనుమతి ఉంది.\n(APSRTC Bus Conductor role required)\n\nTip: Profile లేదా Login లో '🚍 Conductor' రోల్ ఎంచుకోండి.");
      showSection('profile');
      return;
    }
    renderConductorConsole();
  }
  if (sectionId === 'profile') {
    renderProfileView();
  }
  if (sectionId === 'streeshakti') {
    checkStreeShaktiEligibility();
  }
}

function handleInitialHash() {
  const hash = window.location.hash.replace('#', '');
  if (hash) {
    showSection(hash);
  } else if (window.location.pathname.includes('/admin')) {
    showSection('admin');
  }
}

/* ========================================================
   AUTHENTICATION SYSTEM (OTP: 1234 DEMO)
======================================================== */
/* ========================================================
   ROLE-BASED ACCESS CONTROL (RBAC) & DEMO ACCOUNTS
======================================================== */
const DEMO_ROLES = {
  passenger: {
    name: 'Sita Kumari',
    phone: '9876543210',
    aadhaarLast4: '5678',
    gender: 'Female',
    language: 'telugu',
    emergencyContact: '9440123456',
    role: 'passenger',
    staffId: '',
    assignedBus: ''
  },
  conductor: {
    name: 'K. Raju (కండక్టర్)',
    phone: '9876543201',
    aadhaarLast4: '4321',
    gender: 'Male',
    language: 'telugu',
    emergencyContact: '08935-252222',
    role: 'conductor',
    staffId: 'RTC-COND-1234',
    assignedBus: 'AP-31-Z-1234'
  },
  admin: {
    name: 'P. Venkata Rao (డిపో మేనేజర్)',
    phone: '9876543200',
    aadhaarLast4: '8888',
    gender: 'Male',
    language: 'telugu',
    emergencyContact: '08935-242200',
    role: 'admin',
    staffId: 'PAD-DEPOT-CHIEF',
    assignedBus: ''
  }
};

function initAuthSystem() {
  const btnAuthNav = document.getElementById('btnAuthNav');
  const authModal = document.getElementById('authModal');
  const btnCloseModal = document.getElementById('btnCloseAuthModal');

  if (btnAuthNav && authModal) {
    btnAuthNav.addEventListener('click', () => {
      const user = getCurrentUser();
      if (user) {
        showSection('profile');
      } else {
        openAuthModal();
      }
    });
  }

  if (btnCloseModal && authModal) {
    btnCloseModal.addEventListener('click', () => {
      authModal.classList.remove('active');
    });
  }

  // Modal tab switching (Login vs Register)
  const tabLogin = document.getElementById('tabLoginBtn');
  const tabRegister = document.getElementById('tabRegisterBtn');
  const formLogin = document.getElementById('loginForm');
  const formRegister = document.getElementById('registerForm');

  if (tabLogin && tabRegister) {
    tabLogin.addEventListener('click', () => {
      tabLogin.classList.add('active');
      tabRegister.classList.remove('active');
      formLogin.style.display = 'block';
      formRegister.style.display = 'none';
    });

    tabRegister.addEventListener('click', () => {
      tabRegister.classList.add('active');
      tabLogin.classList.remove('active');
      formLogin.style.display = 'none';
      formRegister.style.display = 'block';
    });
  }

  // Login submission
  if (formLogin) {
    formLogin.addEventListener('submit', async (e) => {
      e.preventDefault();
      const phone = document.getElementById('loginPhone').value.trim();
      const otp = document.getElementById('loginOtp').value.trim();

      if (otp !== '1234') {
        alert("Invalid OTP! Demo OTP is strictly 1234.");
        return;
      }

      const matchedRole = Object.values(DEMO_ROLES).find(r => r.phone === phone);

      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone, otp })
        });
        const data = await res.json();
        if (data.success && data.user) {
          saveUserSession(data.user);
          alert(`Welcome back, ${data.user.name}!`);
          closeAuthModal();
          updateNavUserState();
          applyRbacPermissions(data.user);
          if (data.user.role === 'conductor') showSection('conductor');
          else if (data.user.role === 'admin') showSection('admin');
          else showSection('profile');
          return;
        }
      } catch (err) {
        console.warn("Backend login offline, falling back to local demo role.");
      }

      // Local fallback login
      const fallbackUser = matchedRole || {
        name: "Sita Kumari",
        phone: phone || "9876543210",
        aadhaarLast4: "5678",
        gender: "Female",
        language: "telugu",
        emergencyContact: "9440123456",
        role: "passenger"
      };
      saveUserSession(fallbackUser);
      alert(`Welcome back, ${fallbackUser.name}!`);
      closeAuthModal();
      updateNavUserState();
      applyRbacPermissions(fallbackUser);
      if (fallbackUser.role === 'conductor') showSection('conductor');
      else if (fallbackUser.role === 'admin') showSection('admin');
      else showSection('profile');
    });
  }

  // Register submission
  if (formRegister) {
    formRegister.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('regName').value.trim();
      const role = document.getElementById('regRole') ? document.getElementById('regRole').value : 'passenger';
      const phone = document.getElementById('regPhone').value.trim();
      const aadhaar = document.getElementById('regAadhaar').value.trim();
      const gender = document.getElementById('regGender').value;
      const emergencyContact = document.getElementById('regEmergency').value.trim();
      const staffId = role === 'conductor' ? 'RTC-COND-1234' : (role === 'admin' ? 'PAD-DEPOT-CHIEF' : '');
      const assignedBus = role === 'conductor' ? 'AP-31-Z-1234' : '';

      const regLangEl = document.getElementById('regLanguage');
      const selectedLanguage = regLangEl ? regLangEl.value : (window.getCurrentLanguage ? window.getCurrentLanguage() : 'telugu');

      const userObj = {
        name,
        phone,
        aadhaarLast4: aadhaar.slice(-4),
        gender,
        language: selectedLanguage,
        emergencyContact,
        role,
        staffId,
        assignedBus
      };

      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(userObj)
        });
        const data = await res.json();
        if (data.success && data.user) {
          saveUserSession(data.user);
          if (window.setSessionLanguage) window.setSessionLanguage(selectedLanguage);
          alert(`Registration successful! Welcome, ${data.user.name}`);
          closeAuthModal();
          updateNavUserState();
          applyRbacPermissions(data.user);
          if (data.user.role === 'conductor') showSection('conductor');
          else if (data.user.role === 'admin') showSection('admin');
          else showSection('profile');
          return;
        }
      } catch (err) {
        console.warn("Backend register offline, saving locally.");
      }

      saveUserSession(userObj);
      if (window.setSessionLanguage) window.setSessionLanguage(selectedLanguage);
      alert(`Registration successful! Welcome, ${userObj.name}`);
      closeAuthModal();
      updateNavUserState();
      applyRbacPermissions(userObj);
      if (userObj.role === 'conductor') showSection('conductor');
      else if (userObj.role === 'admin') showSection('admin');
      else showSection('profile');
    });
  }

  // Initial check
  updateNavUserState();
}

function openAuthModal() {
  const modal = document.getElementById('authModal');
  if (modal) modal.classList.add('active');
}

function closeAuthModal() {
  const modal = document.getElementById('authModal');
  if (modal) modal.classList.remove('active');
}

function saveUserSession(user) {
  if (user && user.language) {
    localStorage.setItem('alluri_language', user.language);
  }
  localStorage.setItem('alluri_user', JSON.stringify(user));
  updateNavUserState();
  renderProfileView();
  checkStreeShaktiEligibility();
  applyRbacPermissions(user);
}

function updateNavUserState() {
  const btnAuthNav = document.getElementById('btnAuthNav');
  const user = getCurrentUser();

  if (btnAuthNav) {
    if (user && user.name) {
      btnAuthNav.innerHTML = `👤 Welcome, ${user.name.split(' ')[0]}`;
      btnAuthNav.style.background = 'linear-gradient(135deg, #ff1a53, #ff6b35)';
    } else {
      const loginText = window.getI18nText ? window.getI18nText('login', 'లాగిన్ / రిజిస్టర్') : 'లాగిన్ / రిజిస్టర్';
      btnAuthNav.innerHTML = `🔐 <span data-i18n="login">${loginText}</span>`;
      btnAuthNav.style.background = '#0f172a';
    }
  }
}

function logoutUser() {
  localStorage.removeItem('alluri_user');
  updateNavUserState();
  applyRbacPermissions(null);
  alert("Logged out successfully.");
  showSection('hero');
}

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('alluri_user')) || null;
  } catch (e) {
    return null;
  }
}

/* ========================================================
   RBAC PERMISSION ENGINE & DEMO ROLE SWITCHERS
======================================================== */
function applyRbacPermissions(user) {
  const role = (user && user.role) ? user.role : 'passenger';

  const navAdmin = document.getElementById('navAdminItem');
  const navConductor = document.getElementById('navConductorItem');
  const profileRoleBadge = document.getElementById('profileRoleBadge');
  const profileStaffRow = document.getElementById('profileStaffRow');
  const profileStaffDetail = document.getElementById('profileStaffDetail');
  const condBusStaffName = document.getElementById('condBusStaffName');

  if (role === 'admin') {
    if (navAdmin) navAdmin.style.display = 'block';
    if (navConductor) navConductor.style.display = 'block';
    if (profileRoleBadge) {
      profileRoleBadge.className = 'profile-role-badge role-admin';
      profileRoleBadge.innerHTML = '👑 DEPOT CHIEF ADMIN (పాడేరు డిపో అధికారి)';
    }
    if (profileStaffRow) {
      profileStaffRow.style.display = 'flex';
      if (profileStaffDetail) profileStaffDetail.textContent = `${user.staffId || 'PAD-DEPOT-CHIEF'} • పాడేరు డిపో హెడ్ క్వార్టర్స్`;
    }
  } else if (role === 'conductor') {
    if (navAdmin) navAdmin.style.display = 'none';
    if (navConductor) navConductor.style.display = 'block';
    if (profileRoleBadge) {
      profileRoleBadge.className = 'profile-role-badge role-conductor';
      profileRoleBadge.innerHTML = `🚍 APSRTC CONDUCTOR (${user.assignedBus || 'AP-31-Z-1234'})`;
    }
    if (profileStaffRow) {
      profileStaffRow.style.display = 'flex';
      if (profileStaffDetail) profileStaffDetail.textContent = `స్టాఫ్ ID: ${user.staffId || 'RTC-COND-1234'} • బస్సు: ${user.assignedBus || 'AP-31-Z-1234'}`;
    }
    if (condBusStaffName) {
      condBusStaffName.textContent = `${user.name} (Staff ID: ${user.staffId || 'RTC-COND-1234'})`;
    }
  } else {
    // Citizen Passenger
    if (navAdmin) navAdmin.style.display = 'none';
    if (navConductor) navConductor.style.display = 'none';
    if (profileRoleBadge) {
      profileRoleBadge.className = 'profile-role-badge role-passenger';
      profileRoleBadge.innerHTML = '👤 CITIZEN PASSENGER (ప్రయాణికుడు)';
    }
    if (profileStaffRow) profileStaffRow.style.display = 'none';
  }
}

function quickSelectDemoRole(roleKey) {
  const account = DEMO_ROLES[roleKey];
  if (!account) return;

  // Preserve active session language
  const activeLang = window.getCurrentLanguage ? window.getCurrentLanguage() : (localStorage.getItem('alluri_language') || 'telugu');
  account.language = activeLang;

  const phoneInput = document.getElementById('loginPhone');
  const otpInput = document.getElementById('loginOtp');
  if (phoneInput) phoneInput.value = account.phone;
  if (otpInput) otpInput.value = '1234';

  saveUserSession(account);
  closeAuthModal();
  updateNavUserState();
  applyRbacPermissions(account);

  if (roleKey === 'conductor') {
    alert(`🚍 కండక్టర్ మోడ్ యాక్టివేట్ అయ్యింది!\nలాగిన్ అయ్యారు: ${account.name} (స్టాఫ్ ID: ${account.staffId}, బస్సు: ${account.assignedBus})\nAPSRTC కండక్టర్ కన్సోల్‌కు వెళ్తున్నారు...`);
    showSection('conductor');
    renderConductorConsole();
  } else if (roleKey === 'admin') {
    alert(`👑 డిపో అడ్మిన్ మోడ్ యాక్టివేట్ అయ్యింది!\nలాగిన్ అయ్యారు: ${account.name} (పాడేరు డిపో అధికారి)\nఅడ్మిన్ కంట్రోల్ ప్యానెల్‌కు వెళ్తున్నారు...`);
    showSection('admin');
  } else {
    alert(`👤 సిటిజన్ ప్యాసింజర్ మోడ్ యాక్టివేట్ అయ్యింది!\nలాగిన్ అయ్యారు: ${account.name}\nస్త్రీ శక్తి ఉచిత ప్రయాణాలు & బుకింగ్స్ అందుబాటులో ఉన్నాయి.`);
    showSection('profile');
  }
}

function switchActiveRole(roleKey) {
  const account = DEMO_ROLES[roleKey];
  if (!account) return;

  // Preserve active session language
  const activeLang = window.getCurrentLanguage ? window.getCurrentLanguage() : (localStorage.getItem('alluri_language') || 'telugu');
  account.language = activeLang;

  saveUserSession(account);
  applyRbacPermissions(account);
  renderProfileView();

  let msg = '';
  if (roleKey === 'conductor') {
    msg = `🚍 Conductor Role: ${account.name} (బస్సు: ${account.assignedBus})`;
    showSection('conductor');
    renderConductorConsole();
  } else if (roleKey === 'admin') {
    msg = `👑 Depot Admin Role: ${account.name}`;
    showSection('admin');
  } else {
    msg = `👤 Citizen Passenger Role: ${account.name}`;
  }

  showRbacToast(msg);
}

function showRbacToast(text) {
  let toast = document.getElementById('rbacRoleToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'rbacRoleToast';
    toast.className = 'rbac-switch-toast';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `⚡ <b>రోల్ మార్చబడింది (Role Switched):</b><br>${text}`;
  toast.classList.add('active');
  setTimeout(() => {
    toast.classList.remove('active');
  }, 3200);
}

/* ========================================================
   APSRTC CONDUCTOR CONSOLE & LIVE PASSENGER MANIFEST
======================================================== */
let conductorManifestPassengers = [
  { seat: '01', name: 'Sita Kumari', phone: '9876543210', ticket: 'TK-ALR-8901', destination: 'అరకు లోయ (Araku)', fare: '₹0 (స్త్రీ శక్తి)', isStree: true, status: 'boarded', time: '06:15 AM' },
  { seat: '02', name: 'Lakshmi Devi', phone: '9440123891', ticket: 'TK-ALR-8902', destination: 'లంబసింగి (Lambasingi)', fare: '₹0 (స్త్రీ శక్తి)', isStree: true, status: 'boarded', time: '06:18 AM' },
  { seat: '03', name: 'B. Rama Rao', phone: '9848123456', ticket: 'TK-ALR-8903', destination: 'చింతపల్లి (Chintapalli)', fare: '₹95', isStree: false, status: 'boarded', time: '06:22 AM' },
  { seat: '04', name: 'G. Somanna', phone: '9989012345', ticket: 'TK-ALR-8904', destination: 'అరకు లోయ (Araku)', fare: '₹120', isStree: false, status: 'pending', time: '06:25 AM' },
  { seat: '05', name: 'Parvathi K.', phone: '9490123456', ticket: 'TK-ALR-8905', destination: 'జి.మాడుగుల (G.Madugula)', fare: '₹0 (స్త్రీ శక్తి)', isStree: true, status: 'pending', time: '06:28 AM' },
  { seat: '06', name: 'K. Suresh', phone: '9866123456', ticket: 'TK-ALR-8906', destination: 'ఎస్.కోట (S.Kota)', fare: '₹75', isStree: false, status: 'boarded', time: '06:30 AM' },
  { seat: '07', name: 'Anitha M.', phone: '9441123456', ticket: 'TK-ALR-8907', destination: 'అరకు లోయ (Araku)', fare: '₹0 (స్త్రీ శక్తి)', isStree: true, status: 'pending', time: '06:33 AM' },
  { seat: '08', name: 'P. Venkat', phone: '9849123456', ticket: 'TK-ALR-8908', destination: 'బొర్రా గుహలు (Borra Caves)', fare: '₹110', isStree: false, status: 'pending', time: '06:35 AM' }
];

function renderConductorConsole() {
  const tbody = document.getElementById('condManifestBody');
  if (!tbody) return;

  tbody.innerHTML = '';
  let boardedCount = 0;
  let streeBoardedCount = 0;
  const totalCapacity = 45;

  conductorManifestPassengers.forEach((p, idx) => {
    if (p.status === 'boarded') {
      boardedCount++;
      if (p.isStree) streeBoardedCount++;
    }

    const tr = document.createElement('tr');
    const isBoarded = p.status === 'boarded';
    tr.className = isBoarded ? 'cond-row-boarded' : 'cond-row-pending';
    tr.innerHTML = `
      <td><span class="cond-seat-badge">${p.seat}</span></td>
      <td>
        <strong style="color:#ffffff;">${p.name}</strong><br>
        <small style="color:#94a3b8;">${p.phone}</small>
      </td>
      <td><code style="color:#38bdf8; font-weight:700;">${p.ticket}</code></td>
      <td>${p.destination}</td>
      <td><span class="${p.isStree ? 'badge-stree-tag' : 'badge-regular-tag'}">${p.fare}</span></td>
      <td>
        ${isBoarded 
          ? `<span class="cond-status-tag boarded">✅ బోర్డ్ అయ్యారు (${p.time})</span>` 
          : `<span class="cond-status-tag pending">⏳ పెండింగ్</span>`}
      </td>
      <td>
        ${isBoarded 
          ? `<button class="btn-manifest-action verified" disabled>✓ వెరిఫైడ్</button>` 
          : `<button class="btn-manifest-action verify-now" onclick="window.conductorBoardPassenger(${idx})">ధృవీకరించండి ✅</button>`}
      </td>
    `;
    tbody.appendChild(tr);
  });

  const boardedEl = document.getElementById('condBoardedCount');
  const availableEl = document.getElementById('condAvailableCount');
  const streeEl = document.getElementById('condStreeCount');

  // Realistic total seats counting (14 base + manifest boarded)
  const totalBoarded = 14 + boardedCount;
  const availableSeats = totalCapacity - totalBoarded;
  const totalStree = 8 + streeBoardedCount;

  if (boardedEl) boardedEl.textContent = totalBoarded;
  if (availableEl) availableEl.textContent = Math.max(0, availableSeats);
  if (streeEl) streeEl.textContent = totalStree;
}

function conductorBoardPassenger(index) {
  if (conductorManifestPassengers[index]) {
    conductorManifestPassengers[index].status = 'boarded';
    conductorManifestPassengers[index].time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    playVerificationChime();
    showConductorResult(`✅ టికెట్ ధృవీకరించబడింది! సీట్ #${conductorManifestPassengers[index].seat} (${conductorManifestPassengers[index].name}) విజయవంతంగా బోర్డ్ అయ్యారు!`, 'success');
    renderConductorConsole();
  }
}

function conductorVerifyTicket() {
  const otpInput = document.getElementById('condOtpInput');
  const query = otpInput ? otpInput.value.trim() : '';

  if (!query) {
    showConductorResult("⚠️ దయచేసి ప్యాసింజర్ OTP (1234) లేదా టికెట్ నంబర్ నమోదు చేయండి.", "warning");
    return;
  }

  const pendingPax = conductorManifestPassengers.find(p => p.status === 'pending');
  if (query === '1234' || query.toUpperCase().startsWith('TK-')) {
    if (pendingPax) {
      pendingPax.status = 'boarded';
      pendingPax.time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      playVerificationChime();
      showConductorResult(`🎉 [OTP 1234 ధృవీకరించబడింది]: సీట్ #${pendingPax.seat} • ${pendingPax.name} (${pendingPax.destination}) బోర్డింగ్ పూర్తయింది!`, 'success');
      if (otpInput) otpInput.value = '';
      renderConductorConsole();
    } else {
      showConductorResult("ℹ️ బస్సులోని ప్యాసింజర్లందరి వెరిఫికేషన్ ఇప్పటికే పూర్తయింది!", "info");
    }
  } else {
    showConductorResult("❌ చెల్లని OTP! డెమో OTP ఎల్లప్పుడూ 1234 మాత్రమే.", "error");
  }
}

function conductorQuickScanNext() {
  const pendingPax = conductorManifestPassengers.find(p => p.status === 'pending');
  if (pendingPax) {
    pendingPax.status = 'boarded';
    pendingPax.time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    playVerificationChime();
    showConductorResult(`📸 [కెమెరా QR స్కానర్]: సీట్ #${pendingPax.seat} • టికెట్ #${pendingPax.ticket} (${pendingPax.name}) స్కాన్ అయ్యింది!`, 'success');
    renderConductorConsole();
  } else {
    showConductorResult("✨ అన్ని సీట్లు ఇప్పటికే స్కాన్ చేయబడ్డాయి. కొత్త ప్యాసింజర్లు ఎవరూ లేరు.", "info");
  }
}

function showConductorResult(msg, type) {
  const resEl = document.getElementById('condVerifyResult');
  if (!resEl) return;
  resEl.style.display = 'block';
  resEl.className = `cond-result-pill ${type}`;
  resEl.innerHTML = msg;
}

function playVerificationChime() {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
    osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.1); // A5
    gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.35);
  } catch(e) {}
}

/* ========================================================
   PROFILE VIEW
======================================================== */
function renderProfileView() {
  const user = getCurrentUser();
  const nameEl = document.getElementById('profileName');
  const phoneEl = document.getElementById('profilePhone');
  const aadhaarEl = document.getElementById('profileAadhaar');
  const genderEl = document.getElementById('profileGender');
  const emergencyEl = document.getElementById('profileEmergency');
  const avatarEl = document.getElementById('profileAvatarLetter');
  const profLangSelect = document.getElementById('profileLanguageSelect');
  const profLangText = document.getElementById('profileLanguage');

  const activeLang = (user && user.language) ? user.language : (localStorage.getItem('alluri_language') || 'telugu');

  if (profLangSelect && profLangSelect.value !== activeLang) {
    profLangSelect.value = activeLang;
  }
  if (profLangText) {
    const langNames = {
      telugu: 'తెలుగు (Telugu)',
      english: 'English',
      hindi: 'हिन्दी (Hindi)',
      tamil: 'தமிழ் (Tamil)',
      malayalam: 'മലയാളം (Malayalam)',
      kannada: 'ಕನ್ನಡ (Kannada)',
      oriya: 'ଓଡ଼ిଆ (Oriya)',
      bengali: 'বাংলা (Bengali)'
    };
    profLangText.textContent = langNames[activeLang] || activeLang;
  }

  const pills = document.querySelectorAll('.btn-lang-pill');
  pills.forEach(pill => {
    if (pill.getAttribute('data-lang') === activeLang) {
      pill.classList.add('active');
    } else {
      pill.classList.remove('active');
    }
  });

  if (!user) {
    if (nameEl) nameEl.textContent = "Guest Citizen";
    if (phoneEl) phoneEl.textContent = "Not Logged In";
    if (aadhaarEl) aadhaarEl.textContent = "XXXX-XXXX";
    if (genderEl) genderEl.textContent = "Female (Default)";
    if (emergencyEl) emergencyEl.textContent = "112 Super Emergency";
    if (avatarEl) avatarEl.textContent = "A";
    applyRbacPermissions(null);
    return;
  }

  if (nameEl) nameEl.textContent = user.name;
  if (phoneEl) phoneEl.textContent = user.phone;
  if (aadhaarEl) aadhaarEl.textContent = `XXXX-${user.aadhaarLast4 || '1234'}`;
  if (genderEl) genderEl.textContent = user.gender || 'Female';
  if (emergencyEl) emergencyEl.textContent = user.emergencyContact || '112';
  if (avatarEl) avatarEl.textContent = (user.name || 'A').charAt(0).toUpperCase();

  applyRbacPermissions(user);
}

/* ========================================================
   STREE SHAKTI MODULE
======================================================== */
function initStreeShaktiModule() {
  checkStreeShaktiEligibility();

  const btnVerifyAadhaar = document.getElementById('btnVerifyStreeAadhaar');
  if (btnVerifyAadhaar) {
    btnVerifyAadhaar.addEventListener('click', () => {
      const aadhaarInput = document.getElementById('streeAadhaarInput');
      const val = aadhaarInput ? aadhaarInput.value.trim() : '';

      if (!val || val.length < 4) {
        alert("Please enter valid last 4 digits of Aadhaar card!");
        return;
      }

      // Generate Free Stree Shakti QR
      const user = getCurrentUser() || { name: 'Female Passenger', phone: '9876543210', gender: 'Female' };
      const passBooking = {
        bookingId: `STREE-${Date.now().toString().slice(-5)}`,
        userPhone: user.phone,
        userName: user.name,
        from: "Paderu",
        to: "All Agency Habitats",
        fare: 0,
        isFree: true,
        busNo: "AP-31-Z-1234 (Any APSRTC Express)",
        journeyDate: new Date().toISOString().split('T')[0],
        status: "Active",
        qr: `STREE-SHAKTI|AADHAAR:${val}|NAME:${user.name}|FREE-PASS`
      };

      // Save locally and trigger ticket render
      let list = JSON.parse(localStorage.getItem('alluri_bookings') || '[]');
      list.unshift(passBooking);
      localStorage.setItem('alluri_bookings', JSON.stringify(list));

      if (window.renderMyTickets) window.renderMyTickets();

      alert(`✅ Aadhaar verification successful! Generated Stree Shakti Free Ticket.`);
      if (window.displayGeneratedTicket) {
        window.displayGeneratedTicket(passBooking);
      }
    });
  }
}

function checkStreeShaktiEligibility() {
  const user = getCurrentUser();
  const eligibleBox = document.getElementById('streeEligibleBox');
  const ineligibleBox = document.getElementById('streeIneligibleBox');

  // If user is female or no user logged in (demo mode allows female pass test)
  const isFemale = (!user) || (user && user.gender && user.gender.toLowerCase() === 'female');

  if (isFemale) {
    if (eligibleBox) eligibleBox.style.display = 'block';
    if (ineligibleBox) ineligibleBox.style.display = 'none';
  } else {
    if (eligibleBox) eligibleBox.style.display = 'none';
    if (ineligibleBox) eligibleBox.style.display = 'block';
  }
}

/* ========================================================
   BUS PASS MODULE
======================================================== */
function initBusPassModule() {
  const form = document.getElementById('busPassForm');
  if (form) {
    // Auto set end date +30 days on start date change
    const startDateInput = document.getElementById('passStartDate');
    const endDateInput = document.getElementById('passEndDate');

    if (startDateInput && endDateInput) {
      const today = new Date().toISOString().split('T')[0];
      startDateInput.value = today;

      const end = new Date();
      end.setDate(end.getDate() + 30);
      endDateInput.value = end.toISOString().split('T')[0];

      startDateInput.addEventListener('change', () => {
        const start = new Date(startDateInput.value);
        if (!isNaN(start.getTime())) {
          const d = new Date(start);
          d.setDate(d.getDate() + 30);
          endDateInput.value = d.toISOString().split('T')[0];
        }
      });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      await generateBusPass();
    });
  }

  renderLatestPass();
}

async function generateBusPass() {
  const user = getCurrentUser() || { name: 'Student / Regular Commuter', phone: '9876543210' };
  const passType = document.getElementById('passTypeSelect').value;
  const to = document.getElementById('passDestinationSelect').value;
  const startDate = document.getElementById('passStartDate').value;
  const endDate = document.getElementById('passEndDate').value;

  const passPayload = {
    passType,
    from: "Paderu",
    to,
    startDate,
    endDate,
    userPhone: user.phone,
    userName: user.name
  };

  try {
    const res = await fetch('/api/booking/pass/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(passPayload)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.pass) {
        savePassLocally(data.pass);
        displayPassCard(data.pass);
        alert("Bus Pass generated successfully!");
        return;
      }
    }
  } catch (err) {
    console.warn("Pass server offline, creating locally.");
  }

  // Local fallback
  const passId = `PASS-ASR-${Date.now().toString().slice(-6)}`;
  const localPass = {
    passId,
    ...passPayload,
    status: 'Active',
    qr: `PASS:${passId}|PADERU-${to}|VALID:${endDate}`
  };
  savePassLocally(localPass);
  displayPassCard(localPass);
  alert("Bus Pass generated successfully!");
}

function savePassLocally(pass) {
  let list = JSON.parse(localStorage.getItem('alluri_passes') || '[]');
  list.unshift(pass);
  localStorage.setItem('alluri_passes', JSON.stringify(list));
}

function displayPassCard(pass) {
  const card = document.getElementById('activePassDisplayCard');
  if (!card) return;

  card.style.display = 'block';
  document.getElementById('passCardId').textContent = pass.passId;
  document.getElementById('passCardHolder').textContent = pass.userName;

  // Localized pass type badge
  let typeText = pass.passType || 'Monthly Pass';
  if (typeText.toLowerCase().includes('student')) {
    typeText = window.getI18nText ? window.getI18nText('student_pass_badge', 'STUDENT PASS') : 'STUDENT PASS';
  } else {
    typeText = window.getI18nText ? window.getI18nText('monthly_pass_badge', 'MONTHLY PASS') : 'MONTHLY PASS';
  }
  document.getElementById('passCardType').textContent = typeText;

  // Localized route
  const fromName = window.getI18nText ? window.getI18nText('paderu_name', 'Paderu') : 'Paderu';
  const destKey = 'opt_dest_' + (pass.to ? pass.to.toLowerCase().replace(/[^a-z]/g, '') : '');
  const toName = window.getI18nText ? window.getI18nText(destKey, pass.to) : pass.to;
  document.getElementById('passCardRoute').textContent = `${fromName} ➔ ${toName}`;

  // Localized validity
  const toWord = window.getI18nText ? window.getI18nText('to_date_word', 'to') : 'to';
  document.getElementById('passCardValidity').textContent = `${pass.startDate} ${toWord} ${pass.endDate}`;

  // QR Code for Pass
  const qrContainer = document.getElementById('passQrContainer');
  if (qrContainer && typeof QRCode !== 'undefined') {
    qrContainer.innerHTML = '';
    new QRCode(qrContainer, {
      text: pass.qr || pass.passId,
      width: 100,
      height: 100,
      colorDark: "#111111",
      colorLight: "#ffffff"
    });
  }

  // Ensure all labels in the pass card are translated
  if (window.applyTranslations) {
    window.applyTranslations();
  }
}

function renderLatestPass() {
  const list = JSON.parse(localStorage.getItem('alluri_passes') || '[]');
  if (list.length > 0) {
    displayPassCard(list[0]);
  }
}

/* ========================================================
   ADMIN DASHBOARD MODULE
======================================================== */
function initAdminDashboard() {
  const btnRefresh = document.getElementById('btnRefreshAdminStats');
  if (btnRefresh) {
    btnRefresh.addEventListener('click', loadAdminStats);
  }
}

async function loadAdminStats() {
  try {
    const res = await fetch('/api/admin/stats');
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.stats) {
        renderAdminStats(data.stats);
        return;
      }
    }
  } catch (e) {
    console.warn("Could not load stats from backend, calculating from local memory.");
  }

  // Calculate local stats
  const bookings = JSON.parse(localStorage.getItem('alluri_bookings') || '[]');
  const freeCount = bookings.filter(b => b.isFree || b.fare === 0).length;
  const paidRevenue = bookings.reduce((sum, b) => sum + (Number(b.fare) || 0), 0);

  const localStats = {
    totalBookings: bookings.length + 3420,
    totalRevenue: paidRevenue + 148500,
    freeTicketsCount: freeCount + 12540,
    activeBuses: 24,
    sosAlertsCount: 3,
    alertsList: [
      { userPhone: "9876543210", calledNumber: "112", type: "SOS Distress Drill", timestamp: new Date().toISOString(), status: "RESOLVED" },
      { userPhone: "9440123456", calledNumber: "108", type: "Medical Emergency", timestamp: new Date(Date.now() - 3600000).toISOString(), status: "DISPATCHED" }
    ]
  };

  renderAdminStats(localStats);
}

function renderAdminStats(stats) {
  const elTotal = document.getElementById('adminStatTotalBookings');
  const elRev = document.getElementById('adminStatRevenue');
  const elFree = document.getElementById('adminStatFreeTickets');
  const elBuses = document.getElementById('adminStatLiveBuses');
  const alertsTable = document.getElementById('adminSosTableBody');

  if (elTotal) elTotal.textContent = stats.totalBookings.toLocaleString();
  if (elRev) elRev.textContent = `₹${stats.totalRevenue.toLocaleString()}`;
  if (elFree) elFree.textContent = stats.freeTicketsCount.toLocaleString();
  if (elBuses) elBuses.textContent = stats.activeBuses;

  if (alertsTable && stats.alertsList) {
    alertsTable.innerHTML = stats.alertsList.map(a => `
      <tr>
        <td><b>${a.type || 'SOS Alert'}</b></td>
        <td>${a.userPhone || 'Citizen'}</td>
        <td><span style="color:#ff1a53; font-weight:800;">${a.calledNumber || '112'}</span></td>
        <td>${new Date(a.timestamp || Date.now()).toLocaleTimeString()}</td>
        <td><span style="background:#e6f9ed; color:#10b981; font-weight:700; padding:2px 8px; border-radius:4px; font-size:0.75rem;">${a.status || 'ACTIVE'}</span></td>
      </tr>
    `).join('');
  }
}

/* ========================================================
   HERO SEARCH BOX
======================================================== */
function initHeroSearch() {
  const searchInput = document.getElementById('heroSearchInput');
  const searchBtn = document.getElementById('heroSearchBtn');

  const doSearch = () => {
    const query = searchInput ? searchInput.value.trim() : '';
    if (query) {
      if (window.selectDestinationAndJump) {
        window.selectDestinationAndJump(query);
      } else {
        showSection('booking');
      }
    } else {
      showSection('booking');
    }
  };

  if (searchBtn) searchBtn.addEventListener('click', doSearch);
  if (searchInput) {
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') doSearch();
    });
  }
}

/* ========================================================
   TOURIST CATEGORY FILTER & AUDIO TOUR PLAYER
======================================================== */
function filterTouristCategory(category) {
  // Update button active states
  const buttons = document.querySelectorAll('.tourist-tab-btn');
  buttons.forEach(btn => {
    if (btn.getAttribute('data-cat') === category) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Filter cards
  const cards = document.querySelectorAll('#touristCardsGrid .tourist-card');
  cards.forEach(card => {
    const cardCat = card.getAttribute('data-cat');
    if (category === 'all' || cardCat === category) {
      card.style.display = 'flex';
      card.style.animation = 'fadeInUp 0.4s ease forwards';
    } else {
      card.style.display = 'none';
    }
  });
}

// Audio Tour Guide Narrations
const AUDIO_GUIDE_DATA = {
  vanjangi: {
    title: "వనజాంగి మేఘ సముద్రం (Vanjangi Sea of Clouds)",
    text: "స్వాగతం! పాడేరుకు కేవలం 6 కిలోమీటర్ల దూరంలో ఉన్న వనజాంగి హిల్స్ సముద్ర మట్టానికి 3,400 అడుగుల ఎత్తులో ఉన్నాయి. ఉదయం 5:30 కు తూర్పు కనుమల కొండల మధ్య నుండి వచ్చే సూర్యోదయం, తెల్లటి పాల సముద్రంలా తేలియాడే మేఘాలు ఇక్కడి అద్భుత దృశ్యం. పర్యాటకులు తప్పక చూడవలసిన అద్భుత ప్రదేశం."
  },
  seethamma: {
    title: "సీతమ్మ పర్వతం (Seethamma Parvatham Peak)",
    text: "సీతమ్మ పర్వతం పాడేరు పట్టణానికి 8 కిలోమీటర్ల దూరంలో ఉన్న అత్యంత సుందరమైన ఆధ్యాత్మిక మరియు పర్యాటక శిఖరం. ఇక్కడి నుండి మొత్తం పాడేరు లోయ సమగ్ర 360 డిగ్రీల దృశ్యం కనిపిస్తుంది. సూర్యోదయం మరియు సాయంత్రం వేళల్లో ఇక్కడి చల్లని గాలి ఆహ్లాదాన్ని కలిగిస్తుంది."
  },
  katiki: {
    title: "కటికి జలపాతం (Katiki Waterfalls)",
    text: "కటికి జలపాతం బొర్రా గుహల సమీపంలో గోస్తనీ నది నుండి ఉద్భవించిన 50 అడుగుల ఎత్తైన జలపాతం. రాతి బండల మధ్య నుండి దూకే స్వచ్ఛమైన నీటి తుంపర్లు, చుట్టూ దట్టమైన కొండ చెట్లు పర్యాటకులను మంత్రముగ్ధులను చేస్తాయి."
  },
  kothapalli: {
    title: "కొత్తపల్లి జలపాతం (Kothapalli Waterfalls)",
    text: "కొత్తపల్లి జలపాతం పాడేరు-చింతపల్లి మార్గంలో ఉన్న ఒక ప్రకృతి సౌందర్య అద్భుతం. అటవీ లోయల మధ్య బహుళ అంతస్తులుగా ప్రవహించే ఈ జలపాతం వర్షాకాలం మరియు శీతాకాలంలో అత్యంత సుందరంగా ఉంటుంది."
  },
  chaparai: {
    title: "చాపరాయి జలపాతం (Chaparai Waterfalls)",
    text: "చాపరాయి అరకు సమీపంలోని ప్రసిద్ధ జల విహార కేంద్రం. నునుపైన పెద్ద రాతి బండలపై నీటి ప్రవాహం జాలువారుతుండగా జారే రాతి బండలపై నడవటం మరియు స్థానిక గిరిజన రుచికరమైన బ్యాంబూ చికెన్ ఆస్వాదించడం ఇక్కడి ప్రధాన ఆకర్షణ."
  },
  tadimada: {
    title: "తాడిమడ జలపాతం (Tadimada Waterfalls)",
    text: "అనంతగిరి కాఫీ తోటల నడుమ ప్రకృతి ఒడిలో దాగి ఉన్న అందమైన జలపాతం తాడిమడ. ప్రశాంత వాతావరణం, పక్షుల కిలకిలారావాలు మరియు పచ్చని కొండల మధ్య ఈ జలపాతం పర్యాటకులకు సరికొత్త అనుభూతిని ఇస్తుంది."
  },
  lambasingi: {
    title: "లంబసింగి - ఆంధ్రా కాశ్మీరం (Lambasingi)",
    text: "దక్షిణ భారతదేశంలో శీతాకాలంలో 0 నుండి 2 డిగ్రీల కనిష్ట ఉష్ణోగ్రతలు నమోదయ్యే ఏకైక ప్రదేశం లంబసింగి. దీనిని ఆంధ్రా కాశ్మీరం అంటారు. తాజంగి రిజర్వాయర్ బోటింగ్, పొగమంచు కమ్మిన పైన్ తోటలు మరియు స్ట్రాబెర్రీ పంటలు ఇక్కడి ప్రత్యేకతలు."
  },
  galikonda: {
    title: "గాలికొండ వ్యూ పాయింట్ (Galikonda Peak)",
    text: "సముద్ర మట్టానికి 5,000 అడుగుల ఎత్తులో ఉన్న గాలికొండ మొత్తం జిల్లాలోనే ఎత్తైన వ్యూ పాయింట్. ఎప్పుడూ వీచే చల్లని గాలి, లోతైన లోయలు మరియు కొండల మధ్య నుండి వెళ్ళే రైల్వే లైన్ దృశ్యం ఇక్కడి విశేషం."
  },
  minumuluru: {
    title: "మినుములూరు వ్యూ పాయింట్ & కాఫీ తోటలు",
    text: "1898 లో బ్రిటిష్ కాలంలో తూర్పు కనుమలలో నాటిన మొట్టమొదటి కాఫీ తోట మినుములూరు లోనే ఉంది. ఘాట్ రోడ్డు పక్కనే ఉన్న చిన్న జలపాతం, కాఫీ పరిమళాలు ప్రయాణికులకు అలసటను దూరం చేస్తాయి."
  },
  araku: {
    title: "అరకు లోయ (Araku Valley)",
    text: "అరకు లోయ ప్రపంచ ప్రఖ్యాతి గాంచిన ఆర్గానిక్ కాఫీకి నిలయం. పద్మాపురం గార్డెన్స్, ట్రైబల్ మ్యూజియం, కాఫీ మ్యూజియం మరియు సాంప్రదాయ ధింసా నృత్యాలతో పర్యాటకులను ఆకర్షించే ప్రకృతి స్వర్గం."
  },
  borra: {
    title: "బొర్రా గుహలు (Borra Caves)",
    text: "మిలియన్ సంవత్సరాల క్రితం గోస్తనీ నది ప్రవాహం వల్ల ఏర్పడిన సహజ సున్నపురాయి గుహలు బొర్రా గుహలు. శివలింగం, కామధేనువు ఆకారాలలో సహజంగా ఏర్పడిన స్టాలగ్మైట్ శిల్పాలు ఈ గుహల ప్రత్యేకత."
  },
  matsyagundam: {
    title: "మత్స్యగుండం (Matsyagundam)",
    text: "హుకుంపేట సమీపంలో ఉన్న మత్స్యగుండం ఒక పవిత్ర క్షేత్రం. ఇక్కడి రాతి కొలనులో ఉన్న పెద్ద చేపలను దేవతా చేపలుగా భావిస్తారు. భక్తులు వాటిని పూజించి ఆహారాన్ని అందిస్తారు. కొండల మధ్య శ్రీ మత్స్యలింగేశ్వర స్వామి ఆలయం వెలసింది."
  }
};

let currentAudioUtterance = null;

function playAudioGuide(spotId) {
  const data = AUDIO_GUIDE_DATA[spotId];
  if (!data) return;

  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();

    // Show floating audio player banner
    let banner = document.getElementById('audioTourFloater');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'audioTourFloater';
      banner.className = 'audio-tour-floater';
      document.body.appendChild(banner);
    }

    banner.innerHTML = `
      <div class="audio-floater-content">
        <span class="audio-pulse-icon">🔊</span>
        <div style="flex:1;">
          <strong style="color:#ffffff; font-size:0.95rem; display:block;">${data.title}</strong>
          <small style="color:#38bdf8;">ఘాట్ ఆడియో గైడ్ నడుస్తోంది (Audio Guide Playing...)</small>
        </div>
        <button type="button" class="btn-stop-audio" onclick="window.stopAudioGuide()">⏹️ ఆపండి</button>
      </div>
    `;
    banner.style.display = 'block';

    currentAudioUtterance = new SpeechSynthesisUtterance(data.text);
    currentAudioUtterance.lang = 'te-IN';
    currentAudioUtterance.rate = 0.95;

    currentAudioUtterance.onend = () => {
      if (banner) banner.style.display = 'none';
    };

    currentAudioUtterance.onerror = () => {
      if (banner) banner.style.display = 'none';
    };

    window.speechSynthesis.speak(currentAudioUtterance);
  } else {
    alert(data.title + "\n\n" + data.text);
  }
}

function stopAudioGuide() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  const banner = document.getElementById('audioTourFloater');
  if (banner) banner.style.display = 'none';
}

/* ========================================================
   WEEKLY SANTHA (సంత) TODAY HIGHLIGHTER
======================================================== */
function highlightTodaySantha() {
  const today = new Date().getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  const items = document.querySelectorAll('.santha-item');
  let matchedEl = null;

  items.forEach(item => {
    const dayVal = parseInt(item.getAttribute('data-day'), 10);
    if (dayVal === today) {
      item.classList.add('today-active-santha');
      matchedEl = item;
      // Add or show Today badge
      if (!item.querySelector('.santha-today-badge')) {
        const badge = document.createElement('div');
        badge.className = 'santha-today-badge';
        badge.innerHTML = '🔥 నేటి సంత (TODAY\'S SANTHA)';
        item.prepend(badge);
      }
    } else {
      item.classList.remove('today-active-santha');
    }
  });

  if (matchedEl) {
    matchedEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

// Auto highlight today's santha on page load
setTimeout(highlightTodaySantha, 600);

// Listen to languageChanged event to keep profile, navbar, and RBAC synchronized
window.addEventListener('languageChanged', (e) => {
  updateNavUserState();
  renderProfileView();
  const u = getCurrentUser();
  if (u) applyRbacPermissions(u);
});

// Window exports
window.showSection = showSection;
window.logoutUser = logoutUser;
window.openAuthModal = openAuthModal;
window.closeAuthModal = closeAuthModal;
window.loadAdminStats = loadAdminStats;
window.filterTouristCategory = filterTouristCategory;
window.playAudioGuide = playAudioGuide;
window.stopAudioGuide = stopAudioGuide;
window.highlightTodaySantha = highlightTodaySantha;

// RBAC & Conductor Exports
window.applyRbacPermissions = applyRbacPermissions;
window.quickSelectDemoRole = quickSelectDemoRole;
window.switchActiveRole = switchActiveRole;
window.renderConductorConsole = renderConductorConsole;
window.conductorVerifyTicket = conductorVerifyTicket;
window.conductorQuickScanNext = conductorQuickScanNext;
window.conductorBoardPassenger = conductorBoardPassenger;

// ========================================================
// FIGMA HUB & LIVE DESIGN SYSTEM INTERACTION LOGIC
// ========================================================
function openFigmaHubModal() {
  const modal = document.getElementById('figmaHubModal');
  if (modal) {
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }
}

function closeFigmaHubModal() {
  const modal = document.getElementById('figmaHubModal');
  if (modal) {
    modal.style.display = 'none';
    document.body.style.overflow = '';
  }
}

function switchFigmaDevicePreview(device) {
  const tabMobile = document.getElementById('figmaTabMobile');
  const tabConductor = document.getElementById('figmaTabConductor');
  const tabTokens = document.getElementById('figmaTabTokens');

  const viewMobile = document.getElementById('figmaViewMobile');
  const viewConductor = document.getElementById('figmaViewConductor');
  const viewTokens = document.getElementById('figmaViewTokens');

  [tabMobile, tabConductor, tabTokens].forEach(t => t && t.classList.remove('active'));
  [viewMobile, viewConductor, viewTokens].forEach(v => {
    if (v) {
      v.classList.remove('active');
      v.style.display = 'none';
    }
  });

  if (device === 'mobile') {
    if (tabMobile) tabMobile.classList.add('active');
    if (viewMobile) { viewMobile.classList.add('active'); viewMobile.style.display = 'block'; }
  } else if (device === 'conductor') {
    if (tabConductor) tabConductor.classList.add('active');
    if (viewConductor) { viewConductor.classList.add('active'); viewConductor.style.display = 'block'; }
  } else if (device === 'tokens') {
    if (tabTokens) tabTokens.classList.add('active');
    if (viewTokens) { viewTokens.classList.add('active'); viewTokens.style.display = 'block'; }
  }
}

function copyTokenHex(hex, el) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(hex).then(() => {
      showTokenCopiedFeedback(el);
    }).catch(() => {
      fallbackCopy(hex);
      showTokenCopiedFeedback(el);
    });
  } else {
    fallbackCopy(hex);
    showTokenCopiedFeedback(el);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch(e) {}
  document.body.removeChild(ta);
}

function showTokenCopiedFeedback(el) {
  if (!el) return;
  el.classList.add('copied');
  setTimeout(() => {
    el.classList.remove('copied');
  }, 1600);
}

// ========================================================
// FIGMA-GRADE 3D GYROSCOPIC SPRING TILT MICRO-INTERACTIONS
// ========================================================
function initFigmaTiltEffects() {
  const cards = document.querySelectorAll('.tourist-card, .ticket-card, .room-card, .quick-card, .figma-token-card');
  cards.forEach(card => {
    if (card.dataset.tiltInitialized) return;
    card.dataset.tiltInitialized = 'true';

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -9; // Max 9 deg tilt
      const rotateY = ((x - centerX) / centerX) * 9;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.025, 1.025, 1.025)`;
      card.style.transition = 'transform 0.08s ease-out';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      card.style.transition = 'transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1)';
    });
  });
}

// Auto-run tilt initialization on load and periodic refresh
setTimeout(initFigmaTiltEffects, 800);
setInterval(initFigmaTiltEffects, 3000);

// ========================================================
// CLEAN UI INSIGHTS & DROPDOWN CONTROLLERS
// ========================================================
function switchInsightsTab(tabName, btn) {
  const btnFog = document.getElementById('btnTabFog');
  const btnSantha = document.getElementById('btnTabSantha');
  const paneFog = document.getElementById('insightPaneFog');
  const paneSantha = document.getElementById('insightPaneSantha');

  [btnFog, btnSantha].forEach(b => b && b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  if (tabName === 'fog') {
    if (paneFog) { paneFog.style.display = 'block'; paneFog.classList.add('active'); }
    if (paneSantha) { paneSantha.style.display = 'none'; paneSantha.classList.remove('active'); }
  } else if (tabName === 'santha') {
    if (paneFog) { paneFog.style.display = 'none'; paneFog.classList.remove('active'); }
    if (paneSantha) { paneSantha.style.display = 'block'; paneSantha.classList.add('active'); }
  }
}

// Touch dropdown support
document.addEventListener('click', (e) => {
  const trigger = e.target.closest('.nav-dropdown-btn');
  const item = e.target.closest('.nav-dropdown-item');
  if (trigger) {
    e.preventDefault();
    const menu = item.querySelector('.nav-dropdown-menu');
    if (menu) {
      const isVis = menu.style.visibility === 'visible' || menu.style.opacity === '1';
      menu.style.visibility = isVis ? 'hidden' : 'visible';
      menu.style.opacity = isVis ? '0' : '1';
      menu.style.transform = isVis ? 'translateY(8px)' : 'translateY(0)';
      menu.style.pointerEvents = isVis ? 'none' : 'auto';
    }
  } else if (!e.target.closest('.nav-dropdown-menu')) {
    document.querySelectorAll('.nav-dropdown-menu').forEach(m => {
      m.style.visibility = '';
      m.style.opacity = '';
      m.style.transform = '';
      m.style.pointerEvents = '';
    });
  }
});

// ========================================================
// DYNAMIC GRADIENT THEME SWITCHER
// ========================================================
function applyGradientTheme(theme, btn) {
  document.querySelectorAll('.btn-grad-pill').forEach(b => b.classList.remove('active'));
  if (btn) {
    btn.classList.add('active');
  } else {
    const matchingBtn = document.querySelector(`.btn-grad-pill[onclick*="'${theme}'"]`);
    if (matchingBtn) matchingBtn.classList.add('active');
  }

  document.body.setAttribute('data-gradient-theme', theme);
  try {
    localStorage.setItem('alluri_gradient_theme', theme);
  } catch (e) {}
}

// Auto-restore saved gradient theme on load
document.addEventListener('DOMContentLoaded', () => {
  try {
    const saved = localStorage.getItem('alluri_gradient_theme') || 'aurora';
    applyGradientTheme(saved);
  } catch (e) {}
});

// Figma & Clean UI exports
window.openFigmaHubModal = openFigmaHubModal;
window.closeFigmaHubModal = closeFigmaHubModal;
window.switchFigmaDevicePreview = switchFigmaDevicePreview;
window.copyTokenHex = copyTokenHex;
window.initFigmaTiltEffects = initFigmaTiltEffects;
window.switchInsightsTab = switchInsightsTab;
window.applyGradientTheme = applyGradientTheme;

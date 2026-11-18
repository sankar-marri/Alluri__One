/**
 * ALLURI ONE - AI Assistant Widget (Floating & Embedded)
 * Keyword-driven multi-lingual assistant for buses, routes, fares,
 * Stree Shakti queries, and instant SOS redirection.
 */

const AI_LOCAL_RESPONSES = {
  telugu: {
    araku: "పాడేరు నుండి అరకు టికెట్ రూ 49, బుక్ చేయమంటారా?",
    bus: "బస్సు మినుములూరు వద్ద ఉంది, 10 నిమిషాల్లో వస్తుంది.",
    free: "స్త్రీ శక్తి పథకం కింద మహిళలకు ఆర్టీసీ బస్సు ప్రయాణం ఉచితం!",
    borra: "బొర్రా గుహలు - ఉత్తమ సమయం ఉదయం 9 గంటలు, ప్రవేశ రుసుము రూ 50.",
    sos: "ఎమర్జెన్సీ SOS తెరుస్తున్నాను! 112 కి వెంటనే కాల్ చేయవచ్చు.",
    weather: "పెదబయలు & పాడేరు ఘాట్ రోడ్డులో దట్టమైన పొగమంచు హెచ్చరిక - నెమ్మదిగా ప్రయాణించండి!",
    complaint: "పాడేరు ఆర్టీసీ డిపోకు ఫిర్యాదు నమోదు చేయబడింది - ID: CMP-001",
    default: "నేను అల్లూరి AI సహాయకుడిని! బస్సులు, టికెట్లు, పర్యాటకం లేదా అత్యవసర సేవల గురించి నన్ను అడగండి."
  },
  english: {
    araku: "Paderu to Araku ticket Rs 49, shall I book?",
    bus: "Bus is at Minumuluru, Coming in 10 Mins",
    free: "Women get FREE ticket under Stree Shakti scheme!",
    borra: "Borra Caves - Best time Morning 9 AM, Entry Rs 50.",
    sos: "Opening Emergency SOS Section...",
    weather: "Fog Alert in Pedabayalu Ghat Road - Drive Slow and carefully!",
    complaint: "Complaint Registered to Paderu Depot - ID: CMP-001",
    default: "I am Alluri AI Assistant! How may I help you today?"
  },
  tamil: {
    araku: "பாடேருவிலிருந்து அரக்கு டிக்கெட் ரூ 49, பதிவு செய்யவா?",
    bus: "பேருந்து மினுமுலூருவில் உள்ளது, 10 நிமிடங்களில் வரும்.",
    free: "ஸ்திரீ சக்தி திட்டத்தில் பெண்களுக்கு இலவச டிக்கெட் வழங்கப்படுகிறது!",
    borra: "பொர்ரா குகைகள் - காலை 9 மணி சிறந்தது, நுழைவுக்கட்டணம் ரூ 50.",
    sos: "அவசர உதவி SOS திறக்கப்படுகிறது...",
    weather: "மலைப்பாதையில் பனிமூட்டம் எச்சரிக்கை - கவனமாக ஓட்டவும்!",
    complaint: "பாடேரு பணிமனையில் புகார் பதிவு செய்யப்பட்டது - ஐடி: CMP-001",
    default: "வணக்கம்! நான் அல்லூரி AI உதவியாளர். பேருந்து அல்லது சுற்றுலா பற்றி கேட்கலாம்."
  },
  malayalam: {
    araku: "പാഡേരുവിൽ നിന്ന് അരകു ടിക്കറ്റ് 49 രൂപ, ബുക്ക് ചെയ്യട്ടെ?",
    bus: "ബസ്സ് മിനുമുലൂരിൽ ഉണ്ട്, 10 മിനിറ്റിനുള്ളിൽ എത്തും.",
    free: "സ്ത്രീ ശക്തി പദ്ധതിയിൽ സ്ത്രീകൾക്ക് സൗജന്യ ടിക്കറ്റ് ലഭിക്കും!",
    borra: "ബൊറ ഗുഹകൾ - രാവിലെ 9 മണി ഏറ്റവും അനുയോജ്യം, പ്രവേശന ഫീസ് 50 രൂപ.",
    sos: "അടിയന്തര SOS സഹായം തുറക്കുന്നു...",
    weather: "ഘട്ട് റോഡിൽ മൂടൽമഞ്ഞ് മുന്നറിയിപ്പ് - ശ്രദ്ധാപൂർവ്വം ഡ്രൈവ് ചെയ്യുക!",
    complaint: "പാഡേരു ഡിപ്പോയിൽ പരാതി രജിസ്റ്റർ ചെയ്തു - ഐഡി: CMP-001",
    default: "ഞാൻ അല്ലൂരി AI അസിസ്റ്റന്റ്! എന്താണ് ഞാൻ സഹായിക്കേണ്ടത്?"
  },
  oriya: {
    araku: "ପାଡେରୁ ରୁ ଆରାକୁ ଟିକେଟ୍ ୪୯ ଟଙ୍କା, ବୁକ୍ କରିବି କି?",
    bus: "ବସ୍ ମିନୁମୁଲୁରୁ ରେ ଅଛି, ୧୦ ମିନିଟ୍ ମଧ୍ୟରେ ପହଞ୍ଚିବ।",
    free: "ସ୍ତ୍ରୀ ଶକ୍ତି ଯୋଜନା ଅଧୀନରେ ମହିଳାମାନଙ୍କୁ ମାଗଣା ଟିକେଟ୍ ମିଳିବ!",
    borra: "ବୋରା ଗୁମ୍ଫା - ସକାଳ ୯ ଟା ସର୍ବୋତ୍ତମ ସମୟ, ପ୍ରବେଶ ଶୁଳ୍କ ୫୦ ଟଙ୍କା।",
    sos: "ଜରୁରୀକାଳୀନ SOS ଖୋଲାଯାଉଛି...",
    weather: "ଘାଟି ରାସ୍ତାରେ କୁହୁଡ଼ି ସତର୍କତା - ଧୀରେ ଗାଡ଼ି ଚଲାନ୍ତୁ!",
    complaint: "ପାଡେରୁ ଡିପୋରେ ଅଭିଯୋଗ ପଞ୍ଜୀକୃତ ହୋଇଛି - ID: CMP-001",
    default: "ମୁଁ ଆଲ୍ଲୁରୀ AI ସହାୟକ! ଆପଣଙ୍କୁ କିପରି ସାହାଯ୍ୟ କରିପାରିବି?"
  },
  kannada: {
    araku: "ಪಾಡೇರುನಿಂದ ಅರಕು ಟಿಕೆಟ್ ರೂ 49, ಬುಕ್ ಮಾಡಬೇಕೇ?",
    bus: "ಬಸ್ಸು ಮಿನುಮುಲೂರು ಬಳಿ ಇದೆ, 10 ನಿಮಿಷಗಳಲ್ಲಿ ಬರಲಿದೆ.",
    free: "ಸ್ತ್ರೀ ಶಕ್ತಿ ಯೋಜನೆಯಡಿ ಮಹಿಳೆಯರಿಗೆ ಉಚಿತ ಪ್ರಯಾಣ ಟಿಕೆಟ್ ಲಭ್ಯವಿದೆ!",
    borra: "ಬೊರ್ರಾ ಗುಹೆಗಳು - ಬೆಳಿಗ್ಗೆ 9 ಗಂಟೆ ಉತ್ತಮ ಸಮಯ, ಪ್ರವೇಶ ಶುಲ್ಕ ರೂ 50.",
    sos: "ತುರ್ತು SOS ನೆರವು ತೆರೆಯಲಾಗುತ್ತಿದೆ...",
    weather: "ಘಾಟ್ ರಸ್ತೆಯಲ್ಲಿ ಮಂಜು ಕವಿದ ಎಚ್ಚರಿಕೆ - ನಿಧಾನವಾಗಿ ಚಲಿಸಿ!",
    complaint: "ಪಾಡೇರು ಡಿಪೋಗೆ ದೂರು ದಾಖಲಾಗಿದೆ - ID: CMP-001",
    default: "ನಾನು ಅಲ್ಲೂರಿ AI ಸಹಾಯಕ! ಬಸ್ಸು ಅಥವಾ ಪ್ರಯಾಣದ ಮಾಹಿತಿ ತಿಳಿಯಲು ಕೇಳಿ."
  },
  bengali: {
    araku: "পাডেরু থেকে আরাকু টিকিট ৪৯ টাকা, বুক করবেন?",
    bus: "বাস মিনুমুলুরুতে আছে, ১০ মিনিটের মধ্যে পৌঁছে যাবে।",
    free: "স্ত্রী শক্তি প্রকল্পের অধীনে মহিলারা বিনামূল্যে ভ্রমণের টিকিট পাবেন!",
    borra: "বোরা গুহা - সকাল ৯টা সেরা সময়, প্রবেশ মূল্য ৫০ টাকা।",
    sos: "জরুরী SOS চালু করা হচ্ছে...",
    weather: "ঘাট রোডে কুয়াশা সতর্কতা - সাবধানে গাড়ি চালান!",
    complaint: "পাডেরু ডিপোতে অভিযোগ নথিভুক্ত হয়েছে - ID: CMP-001",
    default: "আমি আল্লুরি AI সহায়ক! কিভাবে আপনাকে সাহায্য করতে পারি?"
  }
};

function initAiChatModule() {
  const toggleBtn = document.getElementById('btnToggleAiChat');
  const chatWindow = document.getElementById('aiChatWindow');
  const closeBtn = document.getElementById('btnCloseAiChat');
  const form = document.getElementById('aiChatForm');

  if (toggleBtn && chatWindow) {
    toggleBtn.addEventListener('click', () => {
      chatWindow.classList.toggle('open');
    });
  }

  if (closeBtn && chatWindow) {
    closeBtn.addEventListener('click', () => {
      chatWindow.classList.remove('open');
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('aiChatInput');
      if (input && input.value.trim()) {
        const text = input.value.trim();
        input.value = '';
        sendUserMessage(text);
      }
    });
  }

  // Quick Action Buttons
  setupQuickButtons();
}

function setupQuickButtons() {
  const quickBtns = document.querySelectorAll('.btn-quick-ask');
  quickBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const query = btn.dataset.query;
      if (query) {
        sendUserMessage(query);
      }
    });
  });
}

async function sendUserMessage(msgText) {
  appendMessage(msgText, 'user');

  // Show typing or process response
  const lang = window.getCurrentLanguage ? window.getCurrentLanguage() : 'telugu';

  let replyText = "";
  let action = null;
  let actionData = {};

  try {
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: msgText, language: lang })
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success) {
        replyText = data.reply;
        action = data.action;
        actionData = data.actionData || {};
      }
    }
  } catch (err) {
    // Local fallback matching
  }

  if (!replyText) {
    const local = processLocalMessage(msgText, lang);
    replyText = local.reply;
    action = local.action;
    actionData = local.actionData;
  }

  setTimeout(() => {
    appendMessage(replyText, 'bot');
    executeAiAction(action, actionData);
  }, 350);
}

function processLocalMessage(message, lang) {
  const text = message.toLowerCase();
  const dict = AI_LOCAL_RESPONSES[lang] || AI_LOCAL_RESPONSES.telugu;

  if (text.includes('araku') || text.includes('ticket') || text.includes('టికెట్') || text.includes('బుక్')) {
    return { reply: dict.araku, action: 'fill_booking', actionData: { to: 'Araku', fare: 49 } };
  } else if (text.includes('bus ekkada') || text.includes('where is bus') || text.includes('ekkada') || text.includes('bus timing') || text.includes('ఎక్కడ')) {
    return { reply: dict.bus, action: 'track_bus', actionData: {} };
  } else if (text.includes('free') || text.includes('stree') || text.includes('shakti') || text.includes('ఉచిత') || text.includes('మహిళ')) {
    return { reply: dict.free, action: 'stree_shakti', actionData: {} };
  } else if (text.includes('borra') || text.includes('caves') || text.includes('బొర్రా')) {
    return { reply: dict.borra, action: 'fill_booking', actionData: { to: 'Borra', fare: 40 } };
  } else if (text.includes('sos') || text.includes('help') || text.includes('emergency') || text.includes('danger') || text.includes('సహాయం')) {
    return { reply: dict.sos, action: 'open_sos', actionData: {} };
  } else if (text.includes('weather') || text.includes('fog') || text.includes('మంచు') || text.includes('rain')) {
    return { reply: dict.weather, action: null, actionData: {} };
  } else if (text.includes('complaint') || text.includes('problem') || text.includes('ఫిర్యాదు')) {
    return { reply: dict.complaint, action: null, actionData: {} };
  }

  return { reply: dict.default, action: null, actionData: {} };
}

function executeAiAction(action, actionData) {
  if (!action) return;

  if (action === 'fill_booking') {
    if (actionData.to && window.selectDestinationAndJump) {
      window.selectDestinationAndJump(actionData.to);
    }
  } else if (action === 'track_bus') {
    if (window.showSection) window.showSection('tracking');
  } else if (action === 'stree_shakti') {
    if (window.showSection) window.showSection('streeshakti');
  } else if (action === 'open_sos') {
    if (window.showSection) window.showSection('sos');
  }
}

function appendMessage(text, sender) {
  const container = document.getElementById('aiChatMessages');
  if (!container) return;

  const msgDiv = document.createElement('div');
  msgDiv.className = `chat-msg ${sender}`;
  msgDiv.textContent = text;
  container.appendChild(msgDiv);
  container.scrollTop = container.scrollHeight;
}

// Window export
window.initAiChatModule = initAiChatModule;
window.sendUserMessage = sendUserMessage;

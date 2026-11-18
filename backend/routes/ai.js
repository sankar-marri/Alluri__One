const express = require('express');
const router = express.Router();

const responses = {
  en: {
    araku: "Paderu to Araku ticket Rs 49, shall I book?",
    bus: "Bus is at Minumuluru, Coming in 10 Mins",
    free: "Women get FREE ticket under Stree Shakti scheme!",
    borra: "Borra Caves - Best time Morning 9 AM, Entry Rs 50. Bus fare Rs 40.",
    sos: "Triggering Emergency SOS! Opening emergency contacts and 112 dialing...",
    weather: "Fog Alert in Pedabayalu & Paderu Ghat Road - Drive Slow and carefully!",
    complaint: "Complaint Registered to Paderu RTC Depot - Ticket ID: CMP-001",
    default: "I am Alluri AI! Ask me about buses, timings, fares, tourist spots or emergency help."
  },
  te: {
    araku: "పాడేరు నుండి అరకు టికెట్ రూ 49, బుక్ చేయమంటారా?",
    bus: "బస్సు మినుములూరు వద్ద ఉంది, 10 నిమిషాల్లో వస్తుంది.",
    free: "స్త్రీ శక్తి పథకం కింద మహిళలకు ఆర్టీసీ బస్సు ప్రయాణం ఉచితం!",
    borra: "బొర్రా గుహలు - ఉత్తమ సమయం ఉదయం 9 గంటలు, ప్రవేశ రుసుము రూ 50.",
    sos: "ఎమర్జెన్సీ SOS తెరుస్తున్నాను! 112 కి వెంటనే కాల్ చేయవచ్చు.",
    weather: "పెదబయలు & పాడేరు ఘాట్ రోడ్డులో దట్టమైన పొగమంచు హెచ్చరిక - నెమ్మదిగా ప్రయాణించండి!",
    complaint: "పాడేరు ఆర్టీసీ డిపోకు ఫిర్యాదు నమోదు చేయబడింది - ID: CMP-001",
    default: "నేను అల్లూరి AI సహాయకుడిని! బస్సులు, టికెట్లు, పర్యాటకం లేదా అత్యవసర సేవల గురించి నన్ను అడగండి."
  },
  ta: {
    araku: "பாடேருவிலிருந்து அரக்கு டிக்கெட் ரூ 49, பதிவு செய்யவா?",
    bus: "பேருந்து மினுமுலூருவில் உள்ளது, 10 நிமிடங்களில் வரும்.",
    free: "ஸ்திரீ சக்தி திட்டத்தில் பெண்களுக்கு இலவச டிக்கெட் வழங்கப்படுகிறது!",
    borra: "பொர்ரா குகைகள் - காலை 9 மணி சிறந்தது, நுழைவுக்கட்டணம் ரூ 50.",
    sos: "அவசர உதவி SOS திறக்கப்படுகிறது!",
    weather: "மலைப்பாதையில் பனிமூட்டம் எச்சரிக்கை - கவனமாக ஓட்டவும்!",
    complaint: "பாடேரு பணிமனையில் புகார் பதிவு செய்யப்பட்டது - ஐடி: CMP-001",
    default: "நான் அல்லூரி AI உதவியாளர்! பேருந்து, கட்டணம் அல்லது சுற்றுலா பற்றி கேளுங்கள்."
  },
  ml: {
    araku: "പാഡേരുവിൽ നിന്ന് അరకు ടിക്കറ്റ് 49 രൂപ, ബുക്ക് ചെയ്യട്ടെ?",
    bus: "ബസ്സ് മിനുമുലൂരിൽ ഉണ്ട്, 10 മിനിറ്റിനുള്ളിൽ എത്തും.",
    free: "സ്ത്രീ ശക്തി പദ്ധതിയിൽ സ്ത്രീകൾക്ക് സൗജന്യ ടിക്കറ്റ് ലഭിക്കും!",
    borra: "ബൊറ ഗുഹകൾ - രാവിലെ 9 മണി ഏറ്റവും അനുയോജ്യം, പ്രവേശന ഫീസ് 50 രൂപ.",
    sos: "അടിയന്തര SOS സഹായം തുറക്കുന്നു...",
    weather: "ഘട്ട് റോഡിൽ മൂടൽമഞ്ഞ് മുന്നറിയിപ്പ് - ശ്രദ്ധാപൂർവ്വം ഡ്രൈവ് ചെയ്യുക!",
    complaint: "പാഡേരു ഡിപ്പോയിൽ പരാതി രജിസ്റ്റർ ചെയ്തു - ഐഡി: CMP-001",
    default: "ഞാൻ അല്ലൂരി AI അസിസ്റ്റന്റ്! ബസ്സുകളെക്കുറിച്ചോ ടൂറിസത്തെക്കുറിച്ചോ ചോദിക്കൂ."
  },
  or: {
    araku: "ପାଡେରୁ ରୁ ଆରାକୁ ଟିକେଟ୍ ୪୯ ଟଙ୍କା, ବୁକ୍ କରିବି କି?",
    bus: "ବସ୍ ମିନୁମୁଲୁରୁ ରେ ଅଛି, ୧୦ ମିନିଟ୍ ମଧ୍ୟରେ ପହଞ୍ଚିବ।",
    free: "ସ୍ତ୍ରୀ ଶକ୍ତି ଯୋଜନା ଅଧୀନରେ ମହିଳାମାନଙ୍କୁ ମାଗଣା ଟିକେଟ୍ ମିଳିବ!",
    borra: "ବୋରା ଗୁମ୍ଫା - ସକାଳ ୯ ଟା ସର୍ବୋତ୍ତମ ସମୟ, ପ୍ରବେଶ ଶୁଳ୍କ ୫୦ ଟଙ୍କା।",
    sos: "ଜରୁରୀକାଳୀନ SOS ଖୋଲାଯାଉଛି...",
    weather: "ଘାଟି ରାସ୍ତାରେ କୁହୁଡ଼ି ସତର୍କତା - ଧୀରେ ଗାଡ଼ି ଚଲାନ୍ତୁ!",
    complaint: "ପାଡେରୁ ଡିପୋରେ ଅଭିଯୋଗ ପଞ୍ଜୀକୃତ ହୋଇଛି - ID: CMP-001",
    default: "ମୁଁ ଆଲ୍ଲୁରୀ AI ସହାୟକ! ବସ୍ କିମ୍ବା ଯାତ୍ରା ସମ୍ପର୍କରେ ପଚାରନ୍ତୁ।"
  },
  kn: {
    araku: "ಪಾಡೇರುನಿಂದ ಅರಕು ಟಿಕೆಟ್ ರೂ 49, ಬುಕ್ ಮಾಡಬೇಕೇ?",
    bus: "ಬಸ್ಸು ಮಿನುಮುಲೂರು ಬಳಿ ಇದೆ, 10 ನಿಮಿಷಗಳಲ್ಲಿ ಬರಲಿದೆ.",
    free: "ಸ್ತ್ರೀ ಶಕ್ತಿ ಯೋಜನೆಯಡಿ ಮಹಿಳೆಯರಿಗೆ ಉಚಿತ ಪ್ರಯಾಣ ಟಿಕೆಟ್ ಲಭ್ಯವಿದೆ!",
    borra: "ಬೊರ್ರಾ ಗುಹೆಗಳು - ಬೆಳಿಗ್ಗೆ 9 ಗಂಟೆ ಉತ್ತಮ ಸಮಯ, ಪ್ರವೇಶ ಶುಲ್ಕ ರೂ 50.",
    sos: "ತುರ್ತು SOS ನೆರವು ತೆರೆಯಲಾಗುತ್ತಿದೆ...",
    weather: "ಘಾಟ್ ರಸ್ತೆಯಲ್ಲಿ ಮಂಜು ಕವಿದ ಎಚ್ಚರಿಕೆ - ನಿಧಾನವಾಗಿ ಚಲಿಸಿ!",
    complaint: "ಪಾಡೇರು ಡಿಪೋಗೆ ದೂರು ದಾಖಲಾಗಿದೆ - ID: CMP-001",
    default: "ನಾನು ಅಲ್ಲೂರಿ AI ಸಹಾಯಕ! ಬಸ್ಸುಗಳು ಅಥವಾ ತುರ್ತು ಸೇವೆಗಳ ಬಗ್ಗೆ ಕೇಳಿ."
  },
  bn: {
    araku: "পাডেরু থেকে আরাকু টিকিট ৪৯ টাকা, বুক করবেন?",
    bus: "বাস মিনুমুলুরুতে আছে, ১০ মিনিটের মধ্যে পৌঁছে যাবে।",
    free: "স্ত্রী শক্তি প্রকল্পের অধীনে মহিলারা বিনামূল্যে ভ্রমণের টিকিট পাবেন!",
    borra: "বোরা গুহা - সকাল ৯টা সেরা সময়, প্রবেশ মূল্য ৫০ টাকা।",
    sos: "জরুরী SOS চালু করা হচ্ছে...",
    weather: "ঘাট রোডে কুয়াশা সতর্কতা - সাবধানে গাড়ি চালান!",
    complaint: "পাডেরু ডিপোতে অভিযোগ নথিভুক্ত হয়েছে - ID: CMP-001",
    default: "আমি আল্লুরি AI সহায়ক! বাস, ভ্রমণ বা জরুরী সেবা সম্পর্কে জিজ্ঞাসা করুন।"
  }
};

// POST /api/ai/chat
router.post('/chat', (req, res) => {
  const { message = '', language = 'te' } = req.body;
  const text = message.toLowerCase().trim();
  const langKey = responses[language] ? language : 'en';
  const dict = responses[langKey];

  let reply = dict.default;
  let action = null;
  let actionData = {};

  if (text.includes('araku') || text.includes('ticket') || text.includes('టికెట్') || text.includes('బుక్')) {
    reply = dict.araku;
    action = 'fill_booking';
    actionData = { to: 'Araku', fare: 49 };
  } else if (text.includes('bus ekkada') || text.includes('where is bus') || text.includes('ekkada') || text.includes('bus timing') || text.includes('ఎక్కడ')) {
    reply = dict.bus;
    action = 'track_bus';
  } else if (text.includes('free') || text.includes('stree') || text.includes('shakti') || text.includes('మహిళ') || text.includes('ఉచిత')) {
    reply = dict.free;
    action = 'stree_shakti';
  } else if (text.includes('borra') || text.includes('caves') || text.includes('బొర్రా')) {
    reply = dict.borra;
    action = 'fill_booking';
    actionData = { to: 'Borra', fare: 40 };
  } else if (text.includes('sos') || text.includes('help') || text.includes('emergency') || text.includes('danger') || text.includes('సహాయం')) {
    reply = dict.sos;
    action = 'open_sos';
  } else if (text.includes('weather') || text.includes('fog') || text.includes('rain') || text.includes('ఘాట్')) {
    reply = dict.weather;
  } else if (text.includes('complaint') || text.includes('problem') || text.includes('issue') || text.includes('ఫిర్యాదు')) {
    reply = dict.complaint;
  }

  return res.json({
    success: true,
    reply,
    action,
    actionData
  });
});

module.exports = router;

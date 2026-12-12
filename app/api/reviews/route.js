import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 480;          // 2 to 8 lines ke liye exact token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: The Patel Villa, Dwarka, Gujarat)
   Default Language: GUJARATI (supports GUJARATI, ENGLISH & HINGLISH)
   Verified Address: Patel Vadi Road, Near Vijay Stores, Bhadrakali Chowk,
                     Dwarka, Gujarat 361335
   Verified Phone: +91 91069 23296 | Website: https://thepatelvilla.com/
   Rating: 4.8★ (66+ Reviews) | Reception Open 24/7
   Specialties & Amenities Analyzed from Google Profile & Official Website:
   1. Luxury AC Accommodations:
      - Family AC Suite (spacious double-bed rooms ideal for families & groups)
      - Executive AC Suite & Standard Comfort Room
      - Clean interiors, warm lighting, fresh white linens & neat washrooms
   2. Prime Dwarka Location:
      - Close to Shree Dwarkadhish Temple, Gomti Ghat, Sunset Point & Dwarka Beach
      - Easy access on Patel Vadi Road near Vijay Stores & Bhadrakali Chowk
   3. Elder-Friendly & Modern Comforts:
      - Smooth Passenger Lift Facility to all floors
      - 100% Generator Power Backup for uninterrupted AC comfort
      - Dedicated On-Site Vehicle Parking & High-Speed Free Wi-Fi
   4. 24/7 Hospitality & Safety:
      - Round-the-clock 24x7 Reception, fast check-in & Royal Lounge area
      - 24/7 CCTV Surveillance & warm, family-like Indian hospitality
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'The Patel Villa team';
const SHOP_WORD = 'luxury AC hotel and family villa stay';
const PRODUCT_WORD = 'a luxury AC stay, Family AC Suite, Executive Suite or peaceful pilgrimage stay in Dwarka';

// Room & Stay Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'family suite|family ac|family room|double bed|spacious room',        w: 10, variants: [['Family AC Suite', 5], ['Spacious Double-Bed Family Room', 4]] },
  { n: 'executive suite|standard room|luxury ac|ac room|clean room',         w: 10, variants: [['Executive AC Suite', 4], ['Luxury AC Room', 5], ['Standard Comfort Room', 3]] },
  { n: 'dwarkadhish|temple|gomti ghat|sunset point|beach|darshan',           w: 10, variants: [['Stay Near Dwarkadhish Temple', 5], ['Stay Near Sunset Point & Beach', 4]] },
  { n: 'lift|elevator|power backup|generator|parking|wi-fi|wifi',            w: 8,  variants: [['Lift & 100% Power Backup', 4], ['On-Site Parking & Free Wi-Fi', 4]] },
  { n: 'reception|24/7|24x7|check-in|cctv|hospitality|lounge',               w: 8,  variants: [['24x7 Reception & Fast Check-In', 4], ['Safe CCTV & Warm Hospitality', 3]] },
];

// Dedicated Local SEO Keywords covering Dwarka, Patel Vadi Road, Bhadrakali Chowk & Sunset Point
const SEO_KEYWORDS = [
  'best hotel in Dwarka Gujarat',
  'The Patel Villa Dwarka',
  'luxury AC rooms in Dwarka',
  'hotel near Dwarkadhish Temple and Sunset Point',
  'family AC suite in Dwarka Gujarat',
  'hotel on Patel Vadi Road Dwarka',
  'best stay near Bhadrakali Chowk Dwarka',
  'hotel with lift and parking in Dwarka',
  'clean AC rooms near Dwarka beach',
  '24 hour reception hotel in Dwarka 361335',
  'executive AC suite in Dwarka Gujarat',
  'safe family hotel near Gomti Ghat Dwarka',
  'hotel with power backup in Dwarka',
  'top rated hotel near Vijay Stores Dwarka',
  'pilgrim friendly luxury stay in Dwarka',
  'comfortable family villa hotel in Dwarka',
  'best hotel near Sunset Point Dwarka',
  'trusted AC hotel in Dwarka Gujarat',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex (English + Hinglish + Gujarati keywords covered)
const TOPICS = {
  location: {
    id: 'location',
    text: 'the prime Dwarka location: conveniently located on Patel Vadi Road near Vijay Stores and Bhadrakali Chowk, very close to Shree Dwarkadhish Temple, Gomti Ghat and Sunset Point / Dwarka Beach',
    must: /dwarka|dwarkadhish|temple|mandir|sunset point|beach|gomti|patel vadi|vijay stores|bhadrakali|gujarat|location|near|close|દ્વારકા|દ્વારકાધીશ|મંદિર|પટેલ વાડી|ભદ્રકાળી|સનસેટ|ગોમતી|બીચ|નજીક|લોકેશન/i,
  },
  luxury_ac_rooms: {
    id: 'luxury_ac_rooms',
    text: 'immaculately clean luxury AC rooms: spacious Family AC Suites, Executive AC Suites and Standard rooms with crisp white linens, effective AC, warm lighting and neat modern washrooms',
    must: /room|rooms|suite|ac|air condition|clean|neat|hygien|linen|bed|beds|spacious|luxury|washroom|bathroom|modern|રૂમ|એસી|ચોખ્ખા|સ્વચ્છ|વિશાળ|બેડ|બાથરૂમ|સુઈટ|લક્ઝરી/i,
  },
  family_group_stay: {
    id: 'family_group_stay',
    text: 'spacious family and group accommodation: large double-bed Family AC Suites that make staying with parents, kids and relatives super comfortable and relaxing',
    must: /family|families|group|parents|elders|kids|children|spacious|large|double bed|comfortable|stay|unwind|પરિવાર|ફેમિલી|વડીલો|બાળકો|આરામદાયક|રહેવા|રોકાયા|વિશાળ/i,
  },
  lift_power_backup: {
    id: 'lift_power_backup',
    text: 'passenger lift and 100% generator power backup: smooth elevator access to all floors (a big relief for senior citizens) plus full power backup so AC and lights never stop',
    must: /lift|elevator|power backup|generator|backup|electricity|floors|elders|senior|convenient|comfort|લિફ્ટ|પાવર બેકઅપ|જનરેટર|વડીલો|સુવિધા/i,
  },
  parking_wifi: {
    id: 'parking_wifi',
    text: 'dedicated on-site parking and high-speed free Wi-Fi: stress-free vehicle parking right at the property along with fast, steady Wi-Fi throughout the stay',
    must: /parking|car|vehicle|park|wifi|wi-fi|internet|free|high-speed|facility|facilities|પાર્કિંગ|ગાડી|કાર|વાઈફાઈ|ઈન્ટરનેટ|સુવિધા/i,
  },
  reception_checkin: {
    id: 'reception_checkin',
    text: '24/7 reception, royal lounge and fast check-in: quick, smooth check-in process and round-the-clock front desk support even for early Mangla Aarti or late-night arrivals',
    must: /24|reception|front desk|check-in|check in|lounge|fast|quick|booking|arrival|morning|night|aarti|રિસેપ્શન|ચેક-ઈન|ચેકઈન|આરતી|સવારે|રાત્રે|ઝડપી/i,
  },
  warm_hospitality: {
    id: 'warm_hospitality',
    text: 'warm Indian hospitality and polite staff: attentive, respectful team that makes every pilgrim and family guest feel welcomed like family',
    must: /staff|team|owner|hospitality|behav|polite|warm|welcoming|friendly|helpful|care|service|family|સ્ટાફ|વ્યવહાર|નમ્ર|મદદરૂપ|સર્વિસ|સેવા|આતિથ્ય|સહકાર/i,
  },
  safety_peaceful: {
    id: 'safety_peaceful',
    text: '24/7 CCTV surveillance and peaceful atmosphere: secure, quiet property ideal for deep rest after darshan and sightseeing around Dwarka',
    must: /safe|safety|cctv|security|secure|peaceful|quiet|calm|rest|sleep|relaxing|environment|સુરક્ષિત|શાંત|વાતાવરણ|આરામ|સીસીટીવી|સલામત/i,
  },
  darshan_beach_access: {
    id: 'darshan_beach_access',
    text: 'effortless Dwarkadhish Temple darshan and Sunset Point visits: easy to walk or hop over for morning/evening temple aarti and enjoy Sunset Point by the sea',
    must: /darshan|dwarkadhish|temple|aarti|sunset|beach|sea|gomti|ghat|pilgrim|yatra|visit|દર્શન|દ્વારકાધીશ|મંદિર|આરતી|સનસેટ|બીચ|ગોમતી|યાત્રા/i,
  },
  value_stay: {
    id: 'value_stay',
    text: 'worthwhile value and modern upkeep: freshly maintained interiors, solid amenities and a very satisfying overall stay experience in Dwarka (do not mention exact rupee amounts)',
    must: /value|worth|fair|reasonable|budget|price|pricing|rate|rates|maintained|modern|fresh|quality|બજેટ|વ્યાજબી|ભાવ|કિંમત|સુવિધા|ગુણવત્તા|સંતોષ/i,
  },
  repeat: {
    id: 'repeat',
    text: 'memorable stay worth repeating: would definitely stay at The Patel Villa again on the next Dwarka trip and gladly recommend it to friends and family',
    must: /again|next|trip|visit|recommend|friends|relatives|family|memorable|happy|satisfied|ફરી|જરૂર|ભલામણ|અનુભવ|યાદગાર|ખુશ|મિત્રો/i,
  },
};

// Frontend the-patel-villa/app/page.js ke exact chip labels (bilkul same rahenge)
const CHIPS = {
  'Luxury AC Rooms': {
    id: 'chip_ac_rooms',
    text: 'immaculately clean, modern Luxury AC Rooms and Executive AC Suites with fresh linens',
    must: /room|rooms|suite|ac|air condition|clean|neat|linen|modern|luxury|comfortable|રૂમ|એસી|ચોખ્ખા|સ્વચ્છ|લક્ઝરી|સુઈટ/i,
  },
  'Family AC Suites': {
    id: 'chip_family_suite',
    text: 'spacious Family AC Suites with comfortable double beds ideal for families and groups',
    must: /family|families|suite|spacious|large|double bed|parents|kids|group|stay|પરિવાર|ફેમિલી|વિશાળ|સુઈટ|બેડ|રહેવા/i,
  },
  'Near Dwarkadhish & Sunset Point': {
    id: 'chip_temple_beach',
    text: 'prime proximity to Shree Dwarkadhish Temple, Gomti Ghat and Sunset Point / Dwarka Beach',
    must: /dwarkadhish|temple|mandir|sunset point|sunset|beach|gomti|darshan|near|close|દ્વારકાધીશ|મંદિર|દર્શન|સનસેટ|બીચ|ગોમતી|નજીક/i,
  },
  'Lift & Power Backup': {
    id: 'chip_lift_backup',
    text: 'smooth passenger lift access to all floors and 100% generator power backup',
    must: /lift|elevator|power backup|generator|backup|floors|elders|senior|લિફ્ટ|પાવર બેકઅપ|જનરેટર|વડીલો/i,
  },
  'On-Site Parking & Wi-Fi': {
    id: 'chip_parking_wifi',
    text: 'dedicated on-site vehicle parking and high-speed free Wi-Fi',
    must: /parking|car|vehicle|park|wifi|wi-fi|internet|free|પાર્કિંગ|ગાડી|કાર|વાઈફાઈ|ઈન્ટરનેટ/i,
  },
  '24/7 Reception & Fast Check-In': {
    id: 'chip_reception',
    text: 'round-the-clock 24x7 reception, royal lounge and fast, smooth check-in',
    must: /24|reception|front desk|check-in|check in|lounge|fast|quick|arrival|રિસેપ્શન|ચેક-ઈન|ચેકઈન|ઝડપી/i,
  },
  'CCTV & Peaceful Stay': {
    id: 'chip_safety',
    text: '24/7 CCTV surveillance and a calm, peaceful environment for deep rest',
    must: /safe|safety|cctv|security|secure|peaceful|quiet|calm|rest|sleep|સુરક્ષિત|શાંત|સીસીટીવી|વાતાવરણ|આરામ/i,
  },
  'Warm Hospitality': {
    id: 'chip_hospitality',
    text: 'warm Indian hospitality and polite, attentive staff who make guests feel like family',
    must: /staff|team|hospitality|behav|polite|warm|welcoming|friendly|helpful|care|service|સ્ટાફ|વ્યવહાર|નમ્ર|મદદરૂપ|સર્વિસ|આતિથ્ય/i,
  },
  'Patel Vadi Rd Dwarka': {
    id: 'chip_location',
    text: 'conveniently located on Patel Vadi Road near Vijay Stores & Bhadrakali Chowk, Dwarka',
    must: /dwarka|patel vadi|vijay stores|bhadrakali|gujarat|location|road|area|દ્વારકા|પટેલ વાડી|ભદ્રકાળી|લોકેશન/i,
  },
};

const ALL_TOPICS = [
  'location', 'luxury_ac_rooms', 'family_group_stay', 'lift_power_backup',
  'parking_wifi', 'reception_checkin', 'warm_hospitality', 'safety_peaceful',
  'darshan_beach_access', 'value_stay', 'repeat',
];

// Socio-Economic Class Matrix (Dwarka pilgrims, Gujarat road-trippers, families & leisure travellers)
const PERSONAS = [
  { id: 'pilgrim_family', cls: 'upper', text: 'a family visiting Dwarka with elderly parents for Shree Dwarkadhish Temple darshan who loved the spacious Family AC Suite and passenger lift, warm and appreciative tone' },
  { id: 'road_tripper', cls: 'upper', text: 'a traveller driving from Ahmedabad, Rajkot or Surat on a Dwarka-Somnath trip who appreciated dedicated on-site parking, fast check-in and 100% power backup, crisp and clear tone' },
  { id: 'sunset_leisure', cls: 'upper', text: 'a couple or leisure traveller visiting Dwarka Beach, Sunset Point and Gomti Ghat who enjoyed the modern interiors, clean linens and peaceful atmosphere' },
  { id: 'gujarat_local', cls: 'mass', text: 'a guest from Gujarat staying overnight in Dwarka, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'group_yatra', cls: 'middle', text: 'someone travelling in a family group who booked multiple AC rooms and appreciated smooth 24/7 reception support even for early morning aarti' },
  { id: 'senior_traveller', cls: 'middle', text: 'an older respectful guest who valued the elevator facility, clean washrooms, CCTV safety and respectful staff behaviour' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense traveller, few words, says only what mattered about clean AC rooms and location' },
  { id: 'weekend_guest', cls: 'middle', text: 'a weekend visitor to Dwarka who booked directly after checking The Patel Villa and was genuinely pleased with the modern comfort and hospitality' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like hotel, AC room, lift, parking, temple, Sunset Point, staff',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const GUJARATI_LEVELS = [
  'natural conversational Gujarati in Gujarati script like Gujarati families write on WhatsApp, smoothly including common words like AC રૂમ, લિફ્ટ, પાર્કિંગ, Wi-Fi, 24/7 રિસેપ્શન',
  'warm everyday Gujarati sentences in Gujarati script with natural verbs (છે, હતું, હતો, હતી, ખૂબ, સરસ, મળ્યો, રહ્યો, ગમ્યું, અને, પણ)',
  'simple spoken Gujarati in Gujarati script, crisp and heartfelt, keeping brand and landmark names clear',
];

const OPENERS = [
  'start with staying at The Patel Villa during your Dwarkadhish Temple and Sunset Point trip',
  'start with how clean, spacious and modern the Family AC Suite or Executive room felt',
  'start with the convenient Patel Vadi Road / Bhadrakali Chowk location in Dwarka',
  'start with how helpful the passenger lift and 100% power backup were for your family',
  'start with the fast check-in at the 24/7 reception and dedicated on-site parking',
  'start in the middle of a thought, casually',
  'start with the warm, welcoming Indian hospitality of the staff',
  'start with your plain verdict in your own words',
];

// Middle-Part Story Diversity: beech ka flow har review me alag rahe
const MIDDLE_FLOWS = [
  'mention how close and easy it was to visit Shree Dwarkadhish Temple, Gomti Ghat and Sunset Point from Patel Vadi Road',
  'highlight the spotless AC room, fresh crisp bedsheets, modern washroom and peaceful sleep at night',
  'describe how convenient the passenger lift, 100% generator power backup, free Wi-Fi and dedicated vehicle parking were',
  'talk about the round-the-clock 24/7 reception, CCTV safety and quick check-in even during early morning darshan hours',
  'focus on the warm, respectful hospitality that made parents and children feel completely at home',
];

const ENDINGS = [
  'end with a small heartfelt thanks to The Patel Villa team',
  'end by saying you would recommend The Patel Villa to families visiting Dwarka',
  'end by saying you will definitely stay here again on your next Dwarka visit',
  'end with a short plain remark about having a peaceful and relaxing stay',
  'end with one line about it being a dependable luxury AC stay near Dwarkadhish Temple',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You stayed in a spacious Family AC Suite with parents and kids during your Dwarka yatra.',
  'You booked an Executive AC Suite for two nights near Dwarkadhish Temple and Sunset Point.',
  'You arrived by car and used the dedicated on-site parking and smooth lift facility.',
  'You checked in late evening at the 24/7 reception and went for early morning darshan.',
  'You stayed here with family and loved the spotless modern rooms and 100% power backup.',
];

// 2 crisp tone samples per language (GUJARATI, ENGLISH, HINGLISH)
const EXAMPLES = {
  GUJARATI: [
    'દ્વારકાધીશ મંદિર દર્શન માટે પરિવાર સાથે પટેલ વાડી રોડ પર The Patel Villa માં રોકાયા હતા, AC રૂમ એકદમ ચોખ્ખા અને વિશાળ હતા અને લિફ્ટ તેમજ પાર્કિંગની સુવિધા ખૂબ કામ આવી.',
    'દ્વારકામાં રહેવા માટે એકદમ શાંત અને સુરક્ષિત હોટેલ છે, 24/7 રિસેપ્શન, ફુલ પાવર બેકઅપ અને સ્ટાફનો નમ્ર વ્યવહાર ખૂબ ગમ્યો',
  ],
  ENGLISH: [
    'Stayed in a Family AC Suite on Patel Vadi Road during our Dwarka trip, the rooms were spotless, the lift was super helpful for our parents and Sunset Point plus Dwarkadhish Temple were right nearby.',
    'Fast check-in at the 24/7 reception, dedicated on-site parking, full power backup and genuinely warm hospitality make this a peaceful stay in Dwarka',
  ],
  HINGLISH: [
    'dwarka darshan ke liye family ke saath patel vadi road par yahan ruke the, AC rooms ekdum clean aur spacious the aur lift aur parking ki facility bahut kaam aayi.',
    'dwarkadhish mandir aur sunset point dono paas hain, 24/7 reception, full power backup aur polite staff ki wajah se stay bahut comfortable raha',
  ],
};

/* =====================================================================
   ENGINE  (Locked Core Engine — Gujarati Default + English & Hinglish)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

/* ---- 60-20-20 Weighted Random Length System (2 to 8 Lines) ---- */
const LENGTHS = [
  { w: 10, lines: 2, min: 13, max: 21, rule: 'TWO lines, about 14 to 20 words' },
  { w: 10, lines: 3, min: 21, max: 31, rule: 'THREE lines, about 22 to 30 words' },
  { w: 32, lines: 4, min: 30, max: 42, rule: 'FOUR lines, about 32 to 40 words' },
  { w: 28, lines: 5, min: 40, max: 54, rule: 'FIVE lines, about 42 to 52 words' },
  { w: 9,  lines: 6, min: 50, max: 66, rule: 'SIX lines, about 52 to 64 words' },
  { w: 7,  lines: 7, min: 58, max: 78, rule: 'SEVEN lines, about 60 to 75 words' },
  { w: 4,  lines: 8, min: 66, max: 90, rule: 'EIGHT lines, about 68 to 86 words' },
];

function chooseLength(recent, minLines = 2) {
  const lastTwo = recent.map((r) => r.lines).filter(Boolean).slice(-2);
  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  const fresh = pool.filter((x) => !lastTwo.includes(x.lines));
  if (fresh.length) pool = fresh;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// Customer ne jo chips chune unhe random order me shuffle karke lo
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 3);
  return shuffle(valid).map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = SEO_KEYWORDS.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : SEO_KEYWORDS);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
  'અને', 'પણ', 'કે', 'તો', 'માટે', 'થી', 'માં', 'પર', 'ને', 'નું', 'ની', 'ના', 'જો', 'જ્યારે', 'કારણ',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'ruke', 'saaf', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const GUJARATI_WORDS = new Set([
  'છે', 'હતું', 'હતો', 'હતી', 'હતા', 'ખૂબ', 'સરસ', 'સારો', 'સારી', 'સારું', 'અને', 'પણ', 'માટે', 'સાથે',
  'અહીં', 'રહેવા', 'રોકાયા', 'રૂમ', 'હોટેલ', 'સ્ટાફ', 'મંદિર', 'દ્વારકા', 'દર્શન', 'પરિવાર', 'ફેમિલી',
  'ચોખ્ખા', 'સ્વચ્છ', 'સુવિધા', 'પાર્કિંગ', 'લિફ્ટ', 'અનુભવ', 'રહ્યો', 'મળ્યો', 'ગમ્યું', 'નથી', 'બહુ',
  'એકદમ', 'શાંત', 'સુરક્ષિત', 'જરૂર', 'ફરી', 'વ્યવહાર', 'નમ્ર', 'આરામદાયક', 'વિશાળ',
]);

const KW_STOP_WORDS = new Set([
  'patel', 'villa', 'dwarka', 'gujarat', 'dwarkadhish', 'temple', 'vadi', 'road',
  'vijay', 'stores', 'bhadrakali', 'chowk', 'hotel', 'stay', 'rooms', 'best', 'near', 'in', 'and', 'for',
  'દ્વારકા', 'હોટેલ', 'પટેલ', 'વિલા',
]);

/* ------------------ Memory & 50-Review Anti-Repetition ------------------ */
const HISTORY = [];
const HITS = new Map();

const openingOf = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\u0A80-\u0AFF\s]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .join(' ');

const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\u0A80-\u0AFF\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true; // Strict 36% similarity limit across last 120 reviews
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35; // 5 minute me 35 requests allowed
}

/* ------------------ Auto-Repair & Cleaning Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z\u0A80-\u0AFF])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z\u0A80-\u0AFF]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.trim().split(/\s+/).pop().toLowerCase().replace(/[^a-z\u0A80-\u0AFF]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function countMarkerWords(text, dict) {
  return text.toLowerCase().replace(/[^a-z\u0A80-\u0AFF\s]/g, ' ').split(/\s+/).filter((w) => dict.has(w)).length;
}

function hasGujarati(text) {
  return /[\u0A80-\u0AFF]/.test(text);
}

function languageOk(text, language, words) {
  if (language === 'GUJARATI') {
    const gujCount = (text.match(/[\u0A80-\u0AFF]+/g) || []).length;
    const g = countMarkerWords(text, GUJARATI_WORDS);
    return gujCount >= Math.max(3, Math.floor(words * 0.22)) || g >= 1;
  }
  if (hasGujarati(text)) return false;
  const h = countMarkerWords(text, HINDI_WORDS);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Compressed Prompt Builder (Gujarati Default + English & Hinglish) ------------------ */
function buildPrompt(body, recent) {
  const rawLang = String(body.language || 'GUJARATI').toUpperCase();
  const language = rawLang === 'ENGLISH' ? 'ENGLISH' : rawLang === 'HINGLISH' ? 'HINGLISH' : 'GUJARATI';

  const businessName = String(body.businessName || '').slice(0, 120);
  const category = String(body.category || '').slice(0, 200);
  const description = String(body.description || '').slice(0, 600);
  const city = String(body.city || '').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const hasStayChip = chips.some((c) =>
    ['chip_ac_rooms', 'chip_family_suite', 'chip_temple_beach', 'chip_lift_backup', 'chip_parking_wifi'].includes(c.id)
  );
  const picked = !hasStayChip && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const minLines = chips.length >= 3 ? 4 : 2;
  const length = chooseLength(recent, minLines);
  const persona = choosePersona(recent);

  const primaryTopic = chips.length
    ? { id: chips[0].id, text: chips[0].text, must: chips[0].must }
    : chooseTopic(recent);
  const extraChips = chips.slice(1);

  let bonusTopic = null;
  if (!extraChips.length && length.lines >= 4 && chance(0.65)) {
    const candidate = chooseTopic([...recent, { topic: primaryTopic.id }]);
    if (candidate.id !== primaryTopic.id) bonusTopic = candidate;
  }

  const opener = chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? language === 'GUJARATI'
      ? 'natural everyday Gujarati typing with 1 or 2 casual human phrasing touches like real guests typing fast on phone'
      : 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real guests typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const gujaratiLevel = pick(GUJARATI_LEVELS);
  const buyerLine = length.lines >= 3 && chance(0.5) ? pick(BUYER_LINES) + ' ' : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionStaff = false;
  const useEmoji = chance(0.08);

  const seo = chooseKeyword(recent);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  let languageBlock = '';
  if (language === 'GUJARATI') {
    languageBlock = `LANGUAGE: PROPER GUJARATI (Gujarati script). Write natural, warm, everyday Gujarati like a real Gujarati family guest visiting Dwarka (દ્વારકા). Style: ${gujaratiLevel}. Use proper Gujarati grammar and natural words (છે, હતું, હતો, હતી, ખૂબ, સરસ, ચોખ્ખા, સ્વચ્છ, આરામદાયક, પરિવાર, દર્શન, સ્ટાફ, અનુભવ, ગમ્યું). Common hotel terms like AC, Wi-Fi, CCTV, 24/7, The Patel Villa can appear naturally. Do NOT write English sentences, Roman Gujarati, or Devanagari Hindi.`;
  } else if (language === 'HINGLISH') {
    languageBlock = `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like an Indian pilgrim or family traveller on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Hotel/stay/SEO words can stay in English. Never write a full English sentence. No Devanagari or Gujarati script.`;
  } else {
    languageBlock = `LANGUAGE: Simple natural Indian English. Do not use Gujarati or Hindi words.`;
  }

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You stayed at this ${SHOP_WORD} for ${PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- Main topic: ${primaryTopic.text}.
${extraChips.length ? `- ALSO cover these selected points: ${extraChips.map((c) => c.text).join('; ')}.` : bonusTopic ? `- Also weave in a short natural mention of ${bonusTopic.text}.` : '- Keep it focused on the main topic.'}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : ''}
- Length: ${length.rule}. Stay strictly inside this word count.
- SEO KEYWORD (MANDATORY): Naturally include "${seo}" ${language === 'GUJARATI' ? 'translated naturally into Gujarati or integrated smoothly into the Gujarati sentence' : kwPlacement}.
${mentionName ? `- Mention "${businessName}" once naturally.` : '- Do not repeat the full hotel name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionStaff ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human guest praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- No fake facts: no other hotel names, no exact rupee room tariffs or booking website names, no fake discount percentages.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single-Shot Attempt + Auto-Repair ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 5) {
      review = trimToLimit(review, length.max + 3, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxAllowed = length.max + (strict ? 10 : 18);
    const minAllowed = Math.floor(length.min * (strict ? 0.65 : 0.55));

    if (words > maxAllowed) return { ok: false, error: 'Review too long.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short.' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (language !== 'GUJARATI' && hasGujarati(review)) return { ok: false, error: 'Gujarati script used in non-Gujarati mode.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}

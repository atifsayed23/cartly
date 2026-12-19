export const SIZE_CHARTS = {
  Clothing: {
    title: 'Clothing Size Chart',
    subtitle: 'Garment measurements taken flat. If you prefer a relaxed fit, size up.',
    columns: ['Size', 'Chest (in)', 'Length (in)', 'Shoulder (in)'],
    rows: [
      { key: 'S', values: ['S', '38', '27', '17.5'] },
      { key: 'M', values: ['M', '40', '28', '18.5'] },
      { key: 'L', values: ['L', '42', '29', '19.5'] },
      { key: 'XL', values: ['XL', '44', '30', '20.5'] },
    ],
  },
  Footwear: {
    title: 'Footwear Size Chart',
    subtitle: 'Measure from heel to longest toe against a wall for the most accurate fit.',
    columns: ['UK Size', 'EU Size', 'Foot Length (cm)', 'US Size'],
    rows: [
      { key: 'UK 7', values: ['UK 7', '41', '25.5', '8'] },
      { key: 'UK 8', values: ['UK 8', '42', '26.3', '9'] },
      { key: 'UK 9', values: ['UK 9', '43', '27.1', '10'] },
      { key: 'UK 10', values: ['UK 10', '44', '27.9', '11'] },
    ],
  },
  Accessories: {
    title: 'Dimensions & Capacity Guide',
    subtitle: 'All colorways share the exact same form factor and dimensions.',
    columns: ['Item', 'Size Spec', 'Weight', 'Material'],
    rows: [
      { key: 'ac-001', values: ['Bifold Wallet', '11 × 9 × 1.2 cm', '68 g', 'Full-grain leather'] },
      { key: 'ac-002', values: ['Round Sunglasses', '50-20-142 mm', '26 g', 'Alloy + UV400 lens'] },
      { key: 'ac-003', values: ['Commuter Backpack', '46 × 31 × 15 cm (22L)', '620 g', 'Water-repellent canvas'] },
    ],
  },
  Tech: {
    title: 'Key Specifications',
    subtitle: 'Quick technical overview across all color options.',
    columns: ['Model', 'Battery Life', 'Connectivity', 'Warranty'],
    rows: [
      { key: 'tc-001', values: ['True Wireless Earbuds', '32 hrs (with case)', 'Bluetooth 5.3 + USB-C', '1 Year'] },
      { key: 'tc-002', values: ['Bluetooth Speaker', '12 hrs playtime', 'Bluetooth 5.2 + AUX', '1 Year'] },
      { key: 'tc-003', values: ['Over-Ear Headphones', '40 hrs (ANC on: 28h)', 'Bluetooth 5.3 + USB-C', '1 Year'] },
    ],
  },
};

export const HIGHLIGHTS_BY_PRODUCT = {
  'cl-001': [
    '320 GSM brushed cotton-fleece for soft, all-day warmth',
    'Pre-shrunk fabric with double-stitched ribbed collar & cuffs',
    'Relaxed unisex drop-shoulder cut that layers easily',
    'Machine wash cold inside out; tumble dry low',
  ],
  'cl-002': [
    '100% breathable combed Oxford cotton weave',
    'Structured button-down collar holds shape without stiffness',
    'Curved hem works tucked or untucked',
    'Easy-iron finish designed for humid Indian weather',
  ],
  'cl-003': [
    'Supple matte faux-leather shell with subtle grain texture',
    'Asymmetric YKK-style silver zip & zippered utility pockets',
    'Smooth interior satin lining for effortless layering',
    'Wipe clean with a damp cloth; store on a wide hanger',
  ],
  'fw-001': [
    'Heavyweight breathable canvas upper with tonal stitching',
    'Dual-density cushioned footbed reduces heel fatigue',
    'High-grip vulcanised rubber outsole for city pavements',
    'Reinforced toe cap protects against everyday scuffs',
  ],
  'fw-002': [
    'Engineered seamless mesh knit adapts to foot movement',
    'Responsive dual-foam midsole absorbs stride impact',
    'Reflective heel tabs for safer evening jogs',
    'Lightweight 245 g build (per shoe, UK 8)',
  ],
  'fw-003': [
    'Full-grain distressed leather ages with rich character',
    'Reinforced cap-toe construction with metal speed hooks',
    'Deep-lug rubber outsole for wet-weather traction',
    'Padded collar and leather-lined insole for quick break-in',
  ],
  'ac-001': [
    'Slim vegetable-tanned leather bifold fits front pockets easily',
    '6 card slots, 2 hidden slip pockets & full-length note bay',
    'Built-in RFID-blocking shield protects contactless cards',
    'Hand-burnished edges built to last years of daily carry',
  ],
  'ac-002': [
    'UV400 polarized lenses cut glare while keeping colors true',
    'Featherweight 26 g corrosion-resistant metal frame',
    'Soft adjustable silicone nose pads prevent slipping',
    'Includes protective microfibre pouch & cleaning cloth',
  ],
  'ac-003': [
    '22L smart layout with suspended 15.6" padded laptop sleeve',
    'Water-repellent coated canvas resists light monsoon rain',
    'Hidden anti-theft zip pocket on the back panel',
    'Contoured breathable shoulder straps with luggage pass-through',
  ],
  'tc-001': [
    '10 mm dynamic drivers tuned for crisp vocals & punchy bass',
    'Dual-mic ENC cuts traffic and wind noise on calls',
    'Up to 32 hours total playback with USB-C fast charge case',
    'IPX5 sweat resistance — ready for workouts and commutes',
  ],
  'tc-002': [
    '360° room-filling audio with dual passive bass radiators',
    'IPX7 waterproof fabric shell floats by pools and trails',
    'Up to 12 hours continuous playback on a single charge',
    'Stereo pair mode lets you link two speakers wirelessly',
  ],
  'tc-003': [
    'Hybrid Active Noise Cancellation blocks up to 35 dB noise',
    'Plush memory-foam ear cushions for marathon listening',
    '40-hour battery life; 10-min charge delivers 5 hours playback',
    'Multipoint pairing switches seamlessly between phone & laptop',
  ],
};

export const REVIEWS_BY_PRODUCT = {
  'cl-001': [
    {
      id: 'rv-cl1-1',
      author: 'Rohan Kulkarni',
      city: 'Pune',
      rating: 5,
      date: '12 Dec 2026',
      title: 'Super thick fleece, zero lint',
      comment: 'Washed it twice already and the ribbed cuffs still hold snugly. Relaxed fit looks great over jeans.',
    },
    {
      id: 'rv-cl1-2',
      author: 'Ananya Nair',
      city: 'Kochi',
      rating: 4,
      date: '03 Dec 2026',
      title: 'Clean minimal vibe',
      comment: 'Went with M for an oversized drape and it is spot on. Fabric feels heavier than the price suggests.',
    },
    {
      id: 'rv-cl1-3',
      author: 'Zaid Ansari',
      city: 'Mumbai',
      rating: 5,
      date: '21 Nov 2026',
      title: 'Great for AC offices & flights',
      comment: 'Warm without feeling bulky. Stitching around the neckline is super neat.',
    },
  ],
  'cl-002': [
    {
      id: 'rv-cl2-1',
      author: 'Karan Malhotra',
      city: 'Delhi',
      rating: 5,
      date: '14 Dec 2026',
      title: 'Crisp Oxford texture',
      comment: 'Wore it straight to a client meeting and then dinner. Collar stands up nicely without feeling stiff.',
    },
    {
      id: 'rv-cl2-2',
      author: 'Priya Menon',
      city: 'Bengaluru',
      rating: 4,
      date: '01 Dec 2026',
      title: 'True to size chart',
      comment: 'Ordered L based on the chest measurement table and it fit right out of the bag.',
    },
    {
      id: 'rv-cl2-3',
      author: 'Siddharth Joshi',
      city: 'Jaipur',
      rating: 5,
      date: '19 Nov 2026',
      title: 'Breathable cotton',
      comment: 'Very comfortable even in afternoon sun. Hardly wrinkles after a quick hang-dry.',
    },
  ],
  'cl-003': [
    {
      id: 'rv-cl3-1',
      author: 'Meera Kapoor',
      city: 'Chandigarh',
      rating: 5,
      date: '15 Dec 2026',
      title: 'Sharp hardware and finish',
      comment: 'Looks far more expensive than ₹3,499. The matte sheen is classy, not plasticky at all.',
    },
    {
      id: 'rv-cl3-2',
      author: 'Arjun Deshmukh',
      city: 'Nagpur',
      rating: 4,
      date: '02 Dec 2026',
      title: 'Size up if wearing hoodies underneath',
      comment: 'Slim tailored fit. I picked L over M so I could layer a sweatshirt and it works well.',
    },
    {
      id: 'rv-cl3-3',
      author: 'Farah Sheikh',
      city: 'Hyderabad',
      rating: 5,
      date: '18 Nov 2026',
      title: 'Instant outfit upgrade',
      comment: 'The satin lining slides on smoothly and keeps evening wind out completely.',
    },
  ],
  'fw-001': [
    {
      id: 'rv-fw1-1',
      author: 'Dev Patel',
      city: 'Ahmedabad',
      rating: 4,
      date: '11 Dec 2026',
      title: 'Great everyday beaters',
      comment: 'Comfortable insole right from day one. Looks sharp with chinos and cargos alike.',
    },
    {
      id: 'rv-fw1-2',
      author: 'Nisha Rao',
      city: 'Bengaluru',
      rating: 5,
      date: '29 Nov 2026',
      title: 'Good grip even on smooth tiles',
      comment: 'Vulcanised sole feels sturdy and the deep maroon shade pops nicely in daylight.',
    },
    {
      id: 'rv-fw1-3',
      author: 'Tushar Verma',
      city: 'Indore',
      rating: 4,
      date: '14 Nov 2026',
      title: 'Solid value at ₹1,899',
      comment: 'Used the suggested UK 9 size and had just enough toe room for thick socks.',
    },
  ],
  'fw-002': [
    {
      id: 'rv-fw2-1',
      author: 'Aditya Sen',
      city: 'Kolkata',
      rating: 5,
      date: '16 Dec 2026',
      title: 'Featherlight on 5K runs',
      comment: 'Breathable knit keeps my feet cool and the bounce in the midsole genuinely helps on tempo days.',
    },
    {
      id: 'rv-fw2-2',
      author: 'Sneha Iyer',
      city: 'Chennai',
      rating: 5,
      date: '05 Dec 2026',
      title: 'Zero break-in needed',
      comment: 'Wore them straight for an 8,000-step walk without a single blister.',
    },
    {
      id: 'rv-fw2-3',
      author: 'Vikram Singh',
      city: 'Lucknow',
      rating: 4,
      date: '22 Nov 2026',
      title: 'Snug sock-like collar',
      comment: 'Great lockdown around the heel. Go half/one UK size up if you have very wide feet.',
    },
  ],
  'fw-003': [
    {
      id: 'rv-fw3-1',
      author: 'Kabir Mehta',
      city: 'Mumbai',
      rating: 5,
      date: '13 Dec 2026',
      title: 'Heirloom leather feel',
      comment: 'Thick full-grain leather with serious weight and traction. Worth every rupee of ₹4,799.',
    },
    {
      id: 'rv-fw3-2',
      author: 'Ritika Sharma',
      city: 'Gurugram',
      rating: 5,
      date: '30 Nov 2026',
      title: 'Speed hooks make lacing effortless',
      comment: 'Bought these as a gift and they look incredible straight out of the box.',
    },
    {
      id: 'rv-fw3-3',
      author: 'Nikhil Bhat',
      city: 'Bengaluru',
      rating: 4,
      date: '16 Nov 2026',
      title: 'Takes 2 wears to soften',
      comment: 'Exactly what you expect from real leather boots. After day two they feel custom-molded.',
    },
  ],
  'ac-001': [
    {
      id: 'rv-ac1-1',
      author: 'Saurabh Tiwari',
      city: 'Noida',
      rating: 5,
      date: '17 Dec 2026',
      title: 'Unreal quality for ₹499',
      comment: 'Real leather smell, tight stitching, and fits 6 cards + cash without bulging my jeans.',
    },
    {
      id: 'rv-ac1-2',
      author: 'Harshil Shah',
      city: 'Surat',
      rating: 4,
      date: '04 Dec 2026',
      title: 'Tan develops a nice patina',
      comment: 'Looks even better after a few weeks in my pocket. Great slim profile.',
    },
    {
      id: 'rv-ac1-3',
      author: 'Imran Qureshi',
      city: 'Bhopal',
      rating: 5,
      date: '20 Nov 2026',
      title: 'RFID lining is a nice bonus',
      comment: 'Bought Espresso first, immediately picked up Tan for gifting.',
    },
  ],
  'ac-002': [
    {
      id: 'rv-ac2-1',
      author: 'Ishaan Gupta',
      city: 'Jaipur',
      rating: 5,
      date: '10 Dec 2026',
      title: 'Zero glare while driving',
      comment: 'Polarized lenses make highway afternoons effortless. Frame barely weighs anything.',
    },
    {
      id: 'rv-ac2-2',
      author: 'Tanvi Joshi',
      city: 'Pune',
      rating: 4,
      date: '27 Nov 2026',
      title: 'Classic flattering round frame',
      comment: 'The Gold / Green colorway suits both casual tees and kurtas nicely.',
    },
    {
      id: 'rv-ac2-3',
      author: 'Akash Pillai',
      city: 'Kochi',
      rating: 4,
      date: '12 Nov 2026',
      title: 'Sturdy hinges',
      comment: 'Fold cleanly and come with a good microfibre pouch in the box.',
    },
  ],
  'ac-003': [
    {
      id: 'rv-ac3-1',
      author: 'Aarav Khanna',
      city: 'Bengaluru',
      rating: 5,
      date: '14 Dec 2026',
      title: 'Swallows my 15.6" laptop + gym gear',
      comment: 'Clean boxy silhouette with zero sloppy bulk. Hidden back pocket is great for my wallet.',
    },
    {
      id: 'rv-ac3-2',
      author: 'Shruti Kulkarni',
      city: 'Mumbai',
      rating: 5,
      date: '02 Dec 2026',
      title: 'Survived drizzle easily',
      comment: 'Water beaded right off the canvas on my evening commute. Straps stay comfy.',
    },
    {
      id: 'rv-ac3-3',
      author: 'Manish Yadav',
      city: 'Hyderabad',
      rating: 4,
      date: '17 Nov 2026',
      title: 'Smart office-ready design',
      comment: 'Doesn’t look like a noisy college bag. Jet Black pairs with everything.',
    },
  ],
  'tc-001': [
    {
      id: 'rv-tc1-1',
      author: 'Yash Agarwal',
      city: 'Delhi',
      rating: 4,
      date: '16 Dec 2026',
      title: 'Clear calls even near traffic',
      comment: 'ENC mics do a solid job on metro walks. Case snaps shut with a satisfying click.',
    },
    {
      id: 'rv-tc1-2',
      author: 'Divya Krishnan',
      city: 'Chennai',
      rating: 5,
      date: '01 Dec 2026',
      title: 'Tiny pocketable case',
      comment: 'Lasts me almost the whole work week without charging. Pairing is instant.',
    },
    {
      id: 'rv-tc1-3',
      author: 'Sameer Khan',
      city: 'Pune',
      rating: 4,
      date: '15 Nov 2026',
      title: 'Punchy bass at ₹1,499',
      comment: 'Fits comfortably for 2-hour runs without falling out.',
    },
  ],
  'tc-002': [
    {
      id: 'rv-tc2-1',
      author: 'Kunal Bose',
      city: 'Kolkata',
      rating: 5,
      date: '15 Dec 2026',
      title: 'Loud and balanced for house parties',
      comment: 'Clean mids and tight bass without rattling even at 85% volume.',
    },
    {
      id: 'rv-tc2-2',
      author: 'Rhea Chatterjee',
      city: 'Goa',
      rating: 5,
      date: '03 Dec 2026',
      title: 'Took it to the beach — zero issues',
      comment: 'Sand and splashes wiped right off. Battery easily carried us through the whole evening.',
    },
    {
      id: 'rv-tc2-3',
      author: 'Prateek Jain',
      city: 'Indore',
      rating: 4,
      date: '19 Nov 2026',
      title: 'Great desk companion',
      comment: 'Solid rubberised ends keep it planted on wood desks.',
    },
  ],
  'tc-003': [
    {
      id: 'rv-tc3-1',
      author: 'Neha Verma',
      city: 'Bengaluru',
      rating: 5,
      date: '17 Dec 2026',
      title: 'ANC genuinely silences office chatter',
      comment: 'Memory-foam cups are plush enough for 4-hour coding blocks. Multipoint works like magic.',
    },
    {
      id: 'rv-tc3-2',
      author: 'Varun Nair',
      city: 'Mumbai',
      rating: 4,
      date: '06 Dec 2026',
      title: 'Crazy 40-hour battery',
      comment: 'Haven’t charged them in over a week of daily commuting. Fast charge is super handy.',
    },
    {
      id: 'rv-tc3-3',
      author: 'Aisha Siddiqui',
      city: 'Hyderabad',
      rating: 5,
      date: '23 Nov 2026',
      title: 'Clean warm tuning',
      comment: 'Not overly muddy on bass — podcasts and indie tracks both sound airy and detailed.',
    },
  ],
};

/**
 * Compute a suggested clothing size from height (cm) and weight (kg).
 */
export function suggestClothingSize(heightCm, weightKg) {
  const h = Number(heightCm) || 170;
  const w = Number(weightKg) || 68;
  const score = w + (h - 165) * 0.45;
  if (score < 62) return 'S';
  if (score < 73) return 'M';
  if (score < 84) return 'L';
  return 'XL';
}

/**
 * Compute a suggested UK footwear size from foot length in cm.
 */
export function suggestFootwearSize(footLengthCm) {
  const cm = Number(footLengthCm) || 26.3;
  if (cm < 25.9) return 'UK 7';
  if (cm < 26.7) return 'UK 8';
  if (cm < 27.5) return 'UK 9';
  return 'UK 10';
}

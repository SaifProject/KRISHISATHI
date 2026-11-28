export interface DistrictUpazila {
  id: string;
  districtEn: string;
  districtBn: string;
  upazilaEn: string;
  upazilaBn: string;
  divisionEn: string;
  aez: string;
  primaryCropsBn: string[];
  primaryCropsEn: string[];
  floodRiskLevel: 'Low' | 'Moderate' | 'High';
  climateHazardSummaryEn: string;
  climateHazardSummaryBn: string;
  climateActionChecklistEn: string[];
  climateActionChecklistBn: string[];
  /** Illustrative 7-day sample climate profile — explicitly labeled non-live */
  sampleSeries: {
    dayEn: string;
    dayBn: string;
    tempMaxC: number;
    tempMinC: number;
    rainfallMm: number;
    humidityPct: number;
  }[];
}

export const BANGLADESH_LOCATIONS: DistrictUpazila[] = [
  {
    id: 'bogura-shibganj',
    districtEn: 'Bogura',
    districtBn: 'বগুড়া',
    upazilaEn: 'Shibganj',
    upazilaBn: 'শিবগঞ্জ',
    divisionEn: 'Rajshahi',
    aez: 'AEZ-4 (Karatoya-Bangali Floodplain)',
    primaryCropsBn: ['বোরো ধান', 'আলু', 'ভুট্টা'],
    primaryCropsEn: ['Boro Rice', 'Potato', 'Maize'],
    floodRiskLevel: 'Moderate',
    climateHazardSummaryEn:
      'High morning humidity and cool nights increase foliar fungal pressure on Boro rice and winter potato. Moderate drainage congestion during heavy pre-monsoon showers.',
    climateHazardSummaryBn:
      'সকালের অতিরিক্ত আর্দ্রতা ও রাতের ঠান্ডায় বোরো ধান ও আলুতে ছত্রাকজনিত রোগের ঝুঁকি বাড়ে। প্রাক-মৌসুমি ভারী বৃষ্টিতে মাঝারি জলাবদ্ধতা হতে পারে।',
    climateActionChecklistEn: [
      'Clear field drainage outlets along earthen bunds before rain',
      'Inspect lower potato and rice leaves for early lesions after foggy mornings',
      'Pause Urea top-dressing if heavy rain (>25mm/day) is expected',
      'Store harvested grain or seed tubers on raised dry pallets',
    ],
    climateActionChecklistBn: [
      'বৃষ্টির আগে জমির আইল ও পানি নিষ্কাশন নালা পরিষ্কার রাখুন',
      'কুয়াশাচ্ছন্ন সকালের পর আলু ও ধানের নিচের পাতা পরীক্ষা করুন',
      'ভারী বৃষ্টির সম্ভাবনা থাকলে ইউরিয়া সার উপরি প্রয়োগ স্থগিত রাখুন',
      'সংগ্রহ করা ফসল ও বীজ উঁচু ও শুষ্ক মাচায় সংরক্ষণ করুন',
    ],
    sampleSeries: [
      { dayEn: 'Day 1', dayBn: 'দিন ১', tempMaxC: 27, tempMinC: 15, rainfallMm: 2, humidityPct: 82 },
      { dayEn: 'Day 2', dayBn: 'দিন ২', tempMaxC: 26, tempMinC: 14, rainfallMm: 0, humidityPct: 86 },
      { dayEn: 'Day 3', dayBn: 'দিন ৩', tempMaxC: 25, tempMinC: 14, rainfallMm: 12, humidityPct: 90 },
      { dayEn: 'Day 4', dayBn: 'দিন ৪', tempMaxC: 27, tempMinC: 16, rainfallMm: 18, humidityPct: 88 },
      { dayEn: 'Day 5', dayBn: 'দিন ৫', tempMaxC: 29, tempMinC: 17, rainfallMm: 4, humidityPct: 78 },
      { dayEn: 'Day 6', dayBn: 'দিন ৬', tempMaxC: 30, tempMinC: 18, rainfallMm: 0, humidityPct: 74 },
      { dayEn: 'Day 7', dayBn: 'দিন ৭', tempMaxC: 31, tempMinC: 19, rainfallMm: 0, humidityPct: 72 },
    ],
  },
  {
    id: 'sunamganj-tahirpur',
    districtEn: 'Sunamganj',
    districtBn: 'সুনামগঞ্জ',
    upazilaEn: 'Tahirpur',
    upazilaBn: 'তাহিরপুর',
    divisionEn: 'Sylhet',
    aez: 'AEZ-21 (Sylhet Basin / Haor)',
    primaryCropsBn: ['বোরো ধান (হাওর)', 'সরিষা'],
    primaryCropsEn: ['Haor Boro Rice', 'Mustard'],
    floodRiskLevel: 'High',
    climateHazardSummaryEn:
      'Flash-flood vulnerability in low-lying Haor basins during pre-monsoon upstream runoff (Chaitra–Boishakh). Early maturity scheduling is critical.',
    climateHazardSummaryBn:
      'চৈত্র-বৈশাখ মাসে উজানের পাহাড়ি ঢলে হাওরাঞ্চলে আকস্মিক বন্যার উচ্চ ঝুঁকি থাকে। আগাম জাতের ধান ও দ্রুত ফসল কাটা জরুরি।',
    climateActionChecklistEn: [
      'Track BWDB/FFWC Surma-Jadukata river level notices daily',
      'Prepare sickles, tarpaulins, and community threshers when panicles reach 80% golden',
      'Prioritize early-maturing BRRI dhan28/88/96 in deep Haor pockets',
      'Coordinate cooperative boat transport for rapid grain evacuation',
    ],
    climateActionChecklistBn: [
      'প্রতিদিন পানি উন্নয়ন বোর্ডের (FFWC) নদীর পানির উচ্চতা তথ্য দেখুন',
      'ধানের শীষ ৮০% সোনালি হলেই দ্রুত কাটার জন্য কাস্তে ও ত্রিপল প্রস্তুত রাখুন',
      'নিচু হাওরে স্বল্পমেয়াদি ও আগাম জাতের ধান অগ্রাধিকার দিন',
      'সমবায় সমিতির মাধ্যমে ফসল দ্রুত উঁচু স্থানে নেওয়ার নৌকা ব্যবস্থা রাখুন',
    ],
    sampleSeries: [
      { dayEn: 'Day 1', dayBn: 'দিন ১', tempMaxC: 29, tempMinC: 20, rainfallMm: 14, humidityPct: 84 },
      { dayEn: 'Day 2', dayBn: 'দিন ২', tempMaxC: 28, tempMinC: 19, rainfallMm: 34, humidityPct: 91 },
      { dayEn: 'Day 3', dayBn: 'দিন ৩', tempMaxC: 27, tempMinC: 19, rainfallMm: 48, humidityPct: 94 },
      { dayEn: 'Day 4', dayBn: 'দিন ৪', tempMaxC: 28, tempMinC: 20, rainfallMm: 22, humidityPct: 89 },
      { dayEn: 'Day 5', dayBn: 'দিন ৫', tempMaxC: 30, tempMinC: 21, rainfallMm: 8, humidityPct: 82 },
      { dayEn: 'Day 6', dayBn: 'দিন ৬', tempMaxC: 31, tempMinC: 21, rainfallMm: 5, humidityPct: 79 },
      { dayEn: 'Day 7', dayBn: 'দিন ৭', tempMaxC: 32, tempMinC: 22, rainfallMm: 10, humidityPct: 80 },
    ],
  },
  {
    id: 'rangpur-mithapukur',
    districtEn: 'Rangpur',
    districtBn: 'রংপুর',
    upazilaEn: 'Mithapukur',
    upazilaBn: 'মিঠাপুকুর',
    divisionEn: 'Rangpur',
    aez: 'AEZ-3 (Tista Meander Floodplain)',
    primaryCropsBn: ['আলু', 'বোরো ধান', 'ভুট্টা'],
    primaryCropsEn: ['Potato', 'Boro Rice', 'Maize'],
    floodRiskLevel: 'Moderate',
    climateHazardSummaryEn:
      'Cool winter cold spells and dense fog drive potato late blight, while April nor’westers (Kalboishakhi) pose lodging risk to tall maize.',
    climateHazardSummaryBn:
      'তীব্র শীত ও ঘন কুয়াশায় আলুর মড়ক এবং চৈত্র-বৈশাখের কালবৈশাখীতে ভুট্টা ও ধান হেলে পড়ার ঝুঁকি থাকে।',
    climateActionChecklistEn: [
      'Schedule light morning irrigation during cold waves to protect potato roots',
      'Earth up maize rows firmly before Kalboishakhi wind gusts',
      'Monitor Tista floodplain dry spells for timely AWD rice irrigation',
    ],
    climateActionChecklistBn: [
      'শৈত্যপ্রবাহের সময় আলু ক্ষেতে হালকা সেচ দিয়ে মাটির তাপমাত্রা রক্ষা করুন',
      'কালবৈশাখী ঝড়ের আগে ভুট্টার গোড়ায় মাটি তুলে দিন',
      'খরা প্রবণ সময়ে AWD পাইপ দেখে সময়মতো সেচ দিন',
    ],
    sampleSeries: [
      { dayEn: 'Day 1', dayBn: 'দিন ১', tempMaxC: 24, tempMinC: 12, rainfallMm: 0, humidityPct: 88 },
      { dayEn: 'Day 2', dayBn: 'দিন ২', tempMaxC: 23, tempMinC: 11, rainfallMm: 0, humidityPct: 91 },
      { dayEn: 'Day 3', dayBn: 'দিন ৩', tempMaxC: 25, tempMinC: 13, rainfallMm: 3, humidityPct: 85 },
      { dayEn: 'Day 4', dayBn: 'দিন ৪', tempMaxC: 26, tempMinC: 14, rainfallMm: 0, humidityPct: 80 },
      { dayEn: 'Day 5', dayBn: 'দিন ৫', tempMaxC: 27, tempMinC: 14, rainfallMm: 0, humidityPct: 77 },
      { dayEn: 'Day 6', dayBn: 'দিন ৬', tempMaxC: 28, tempMinC: 15, rainfallMm: 6, humidityPct: 81 },
      { dayEn: 'Day 7', dayBn: 'দিন ৭', tempMaxC: 28, tempMinC: 15, rainfallMm: 0, humidityPct: 76 },
    ],
  },
  {
    id: 'khulna-dumuria',
    districtEn: 'Khulna',
    districtBn: 'খুলনা',
    upazilaEn: 'Dumuria',
    upazilaBn: 'ডুমুরিয়া',
    divisionEn: 'Khulna',
    aez: 'AEZ-13 (Ganges Tidal Floodplain)',
    primaryCropsBn: ['লবণসহিষ্ণু ধান', 'টমেটো', 'সমন্বিত মাছ'],
    primaryCropsEn: ['Salinity-Tolerant Rice', 'Tomato', 'Integrated Fish'],
    floodRiskLevel: 'High',
    climateHazardSummaryEn:
      'Dry-season soil salinity intrusion and tidal surge exposure require raised-bed vegetable (Sorjan) cultivation and fresh canal storage.',
    climateHazardSummaryBn:
      'শুষ্ক মৌসুমে লবণাক্ততা বৃদ্ধি ও জোয়ারের পানির ঝুঁকি থাকায় সর্জন পদ্ধতিতে সবজি ও মিষ্টি পানির আধার সংরক্ষণ জরুরি।',
    climateActionChecklistEn: [
      'Test canal water salinity before pumping into Boro fields',
      'Use organic mulch around raised vegetable beds to reduce salt capillarization',
      'Secure fish-pond nets and embankment height ahead of tidal surges',
    ],
    climateActionChecklistBn: [
      'সেচ দেওয়ার আগে খালের পানির লবণাক্ততা যাচাই করুন',
      'উঁচু বেডে সবজিতে খড় বা কচুরিপানার মাল্চ ব্যবহার করুন',
      'জোয়ার ও জলোচ্ছ্বাসের আগে ঘের বা পুকুরের পাড় ও জাল সুরক্ষিত করুন',
    ],
    sampleSeries: [
      { dayEn: 'Day 1', dayBn: 'দিন ১', tempMaxC: 31, tempMinC: 21, rainfallMm: 0, humidityPct: 74 },
      { dayEn: 'Day 2', dayBn: 'দিন ২', tempMaxC: 32, tempMinC: 22, rainfallMm: 0, humidityPct: 72 },
      { dayEn: 'Day 3', dayBn: 'দিন ৩', tempMaxC: 32, tempMinC: 22, rainfallMm: 5, humidityPct: 78 },
      { dayEn: 'Day 4', dayBn: 'দিন ৪', tempMaxC: 30, tempMinC: 21, rainfallMm: 16, humidityPct: 85 },
      { dayEn: 'Day 5', dayBn: 'দিন ৫', tempMaxC: 31, tempMinC: 21, rainfallMm: 4, humidityPct: 79 },
      { dayEn: 'Day 6', dayBn: 'দিন ৬', tempMaxC: 33, tempMinC: 23, rainfallMm: 0, humidityPct: 73 },
      { dayEn: 'Day 7', dayBn: 'দিন ৭', tempMaxC: 33, tempMinC: 23, rainfallMm: 0, humidityPct: 71 },
    ],
  },
  {
    id: 'cumilla-chandina',
    districtEn: 'Cumilla',
    districtBn: 'কুমিল্লা',
    upazilaEn: 'Chandina',
    upazilaBn: 'চান্দিনা',
    divisionEn: 'Chattogram',
    aez: 'AEZ-19 (Old Meghna Estuarine Floodplain)',
    primaryCropsBn: ['বোরো ধান', 'বেগুন', 'শীতকালীন সবজি'],
    primaryCropsEn: ['Boro Rice', 'Brinjal', 'Winter Vegetables'],
    floodRiskLevel: 'Moderate',
    climateHazardSummaryEn:
      'Warm humid afternoons favor brinjal fruit & shoot borer; heavy monsoon drainage needs clean community culverts.',
    climateHazardSummaryBn:
      'উষ্ণ ও আর্দ্র আবহাওয়ায় বেগুনের ডগা ও ফল ছিদ্রকারী পোকার উপদ্রব বাড়ে এবং ভারী বর্ষায় নিষ্কাশন ব্যবস্থা সচল রাখা প্রয়োজন।',
    climateActionChecklistEn: [
      'Check pheromone trap lures in vegetable plots every 10 days',
      'Maintain clean drainage ditches around homestead vegetable beds',
      'Follow DAE weather advisories prior to fertilizer top-dressing',
    ],
    climateActionChecklistBn: [
      'সবজি ক্ষেতের ফেরোমন ফাঁদ প্রতি ১০ দিন পরপর পরীক্ষা করুন',
      'বসতবাড়ির সবজি বাগানের চারপাশে পানি নিষ্কাশনের নালা পরিষ্কার রাখুন',
      'সার প্রয়োগের আগে কৃষি আবহাওয়া পরামর্শ যাচাই করুন',
    ],
    sampleSeries: [
      { dayEn: 'Day 1', dayBn: 'দিন ১', tempMaxC: 29, tempMinC: 18, rainfallMm: 4, humidityPct: 79 },
      { dayEn: 'Day 2', dayBn: 'দিন ২', tempMaxC: 30, tempMinC: 19, rainfallMm: 0, humidityPct: 76 },
      { dayEn: 'Day 3', dayBn: 'দিন ৩', tempMaxC: 30, tempMinC: 19, rainfallMm: 8, humidityPct: 83 },
      { dayEn: 'Day 4', dayBn: 'দিন ৪', tempMaxC: 28, tempMinC: 18, rainfallMm: 20, humidityPct: 87 },
      { dayEn: 'Day 5', dayBn: 'দিন ৫', tempMaxC: 29, tempMinC: 18, rainfallMm: 2, humidityPct: 80 },
      { dayEn: 'Day 6', dayBn: 'দিন ৬', tempMaxC: 31, tempMinC: 19, rainfallMm: 0, humidityPct: 75 },
      { dayEn: 'Day 7', dayBn: 'দিন ৭', tempMaxC: 31, tempMinC: 20, rainfallMm: 0, humidityPct: 74 },
    ],
  },
];

export interface MarketPriceRecord {
  id: string;
  cropId: 'boro-rice' | 'potato' | 'maize' | 'mustard' | 'brinjal' | 'onion';
  cropNameEn: string;
  cropNameBn: string;
  varietyEn: string;
  varietyBn: string;
  marketEn: string;
  marketBn: string;
  districtEn: string;
  districtBn: string;
  wholesalePricePerKgBdt: number;
  retailPricePerKgBdt: number;
  transportPerKgFromFarmBdt: number;
  sampleDate: string;
  sourceLabelEn: string;
  sourceLabelBn: string;
  weeklyHistory: { week: string; priceBdt: number }[];
}

export const SAMPLE_MARKET_PRICES: MarketPriceRecord[] = [
  {
    id: 'mkt-1',
    cropId: 'boro-rice',
    cropNameEn: 'Boro Paddy / Rice (Coarse-Medium)',
    cropNameBn: 'বোরো ধান (মিনিকেট/ব্রি-২৮/৮৯)',
    varietyEn: 'BRRI dhan28/89 Paddy',
    varietyBn: 'ব্রি ধান-২৮/৮৯ ধান',
    marketEn: 'Mahasthangarh Haat, Bogura',
    marketBn: 'মহাস্থানগড় হাট, বগুড়া',
    districtEn: 'Bogura',
    districtBn: 'বগুড়া',
    wholesalePricePerKgBdt: 33.5,
    retailPricePerKgBdt: 36.0,
    transportPerKgFromFarmBdt: 1.2,
    sampleDate: '2026-11-20 (Sample Dataset)',
    sourceLabelEn: 'Illustrative Sample Dataset (Modeled on DAM Structure)',
    sourceLabelBn: 'নমুনা তথ্যভান্ডার (DAM বাজার কাঠামো অনুসরণে)',
    weeklyHistory: [
      { week: 'W-5', priceBdt: 31.0 },
      { week: 'W-4', priceBdt: 31.8 },
      { week: 'W-3', priceBdt: 32.2 },
      { week: 'W-2', priceBdt: 33.0 },
      { week: 'W-1', priceBdt: 33.5 },
    ],
  },
  {
    id: 'mkt-2',
    cropId: 'boro-rice',
    cropNameEn: 'Boro Paddy / Rice (Coarse-Medium)',
    cropNameBn: 'বোরো ধান (মিনিকেট/ব্রি-২৮/৮৯)',
    varietyEn: 'BRRI dhan28/89 Paddy',
    varietyBn: 'ব্রি ধান-২৮/৮৯ ধান',
    marketEn: 'Sherpur Wholesale Bazar, Bogura',
    marketBn: 'শেরপুর পাইকারি বাজার, বগুড়া',
    districtEn: 'Bogura',
    districtBn: 'বগুড়া',
    wholesalePricePerKgBdt: 34.8,
    retailPricePerKgBdt: 37.5,
    transportPerKgFromFarmBdt: 2.1,
    sampleDate: '2026-11-20 (Sample Dataset)',
    sourceLabelEn: 'Illustrative Sample Dataset (Modeled on DAM Structure)',
    sourceLabelBn: 'নমুনা তথ্যভান্ডার (DAM বাজার কাঠামো অনুসরণে)',
    weeklyHistory: [
      { week: 'W-5', priceBdt: 32.0 },
      { week: 'W-4', priceBdt: 32.9 },
      { week: 'W-3', priceBdt: 33.4 },
      { week: 'W-2', priceBdt: 34.2 },
      { week: 'W-1', priceBdt: 34.8 },
    ],
  },
  {
    id: 'mkt-3',
    cropId: 'potato',
    cropNameEn: 'Potato (Cardinal / Diamant)',
    cropNameBn: 'আলু (কার্ডিনাল / ডায়মন্ড)',
    varietyEn: 'Cardinal Grade-A',
    varietyBn: 'কার্ডিনাল গ্রেড-এ',
    marketEn: 'Mahasthangarh Cold Storage Gate, Bogura',
    marketBn: 'মহাস্থানগড় হিমাগার গেট, বগুড়া',
    districtEn: 'Bogura',
    districtBn: 'বগুড়া',
    wholesalePricePerKgBdt: 21.5,
    retailPricePerKgBdt: 26.0,
    transportPerKgFromFarmBdt: 1.0,
    sampleDate: '2026-11-20 (Sample Dataset)',
    sourceLabelEn: 'Illustrative Sample Dataset (Modeled on DAM Structure)',
    sourceLabelBn: 'নমুনা তথ্যভান্ডার (DAM বাজার কাঠামো অনুসরণে)',
    weeklyHistory: [
      { week: 'W-5', priceBdt: 18.5 },
      { week: 'W-4', priceBdt: 19.0 },
      { week: 'W-3', priceBdt: 20.2 },
      { week: 'W-2', priceBdt: 21.0 },
      { week: 'W-1', priceBdt: 21.5 },
    ],
  },
  {
    id: 'mkt-4',
    cropId: 'potato',
    cropNameEn: 'Potato (Cardinal / Diamant)',
    cropNameBn: 'আলু (কার্ডিনাল / ডায়মন্ড)',
    varietyEn: 'Diamant Grade-A',
    varietyBn: 'ডায়মন্ড গ্রেড-এ',
    marketEn: 'Mithapukur Bazar, Rangpur',
    marketBn: 'মিঠাপুকুর বাজার, রংপুর',
    districtEn: 'Rangpur',
    districtBn: 'রংপুর',
    wholesalePricePerKgBdt: 20.0,
    retailPricePerKgBdt: 24.5,
    transportPerKgFromFarmBdt: 1.5,
    sampleDate: '2026-11-20 (Sample Dataset)',
    sourceLabelEn: 'Illustrative Sample Dataset (Modeled on DAM Structure)',
    sourceLabelBn: 'নমুনা তথ্যভান্ডার (DAM বাজার কাঠামো অনুসরণে)',
    weeklyHistory: [
      { week: 'W-5', priceBdt: 17.5 },
      { week: 'W-4', priceBdt: 18.2 },
      { week: 'W-3', priceBdt: 19.0 },
      { week: 'W-2', priceBdt: 19.5 },
      { week: 'W-1', priceBdt: 20.0 },
    ],
  },
  {
    id: 'mkt-5',
    cropId: 'maize',
    cropNameEn: 'Dry Maize Grain',
    cropNameBn: 'শুকনো ভুট্টা দানা',
    varietyEn: 'Yellow Hybrid Dry (<14% moisture)',
    varietyBn: 'হাইব্রিড হলুদ শুকনো দানা',
    marketEn: 'Paba Feed Mill Aggregation Point, Rajshahi',
    marketBn: 'পবা ফিড মিল ক্রয়কেন্দ্র, রাজশাহী',
    districtEn: 'Rajshahi',
    districtBn: 'রাজশাহী',
    wholesalePricePerKgBdt: 30.5,
    retailPricePerKgBdt: 33.0,
    transportPerKgFromFarmBdt: 1.8,
    sampleDate: '2026-11-20 (Sample Dataset)',
    sourceLabelEn: 'Illustrative Sample Dataset (Modeled on DAM Structure)',
    sourceLabelBn: 'নমুনা তথ্যভান্ডার (DAM বাজার কাঠামো অনুসরণে)',
    weeklyHistory: [
      { week: 'W-5', priceBdt: 28.0 },
      { week: 'W-4', priceBdt: 28.8 },
      { week: 'W-3', priceBdt: 29.4 },
      { week: 'W-2', priceBdt: 30.0 },
      { week: 'W-1', priceBdt: 30.5 },
    ],
  },
  {
    id: 'mkt-6',
    cropId: 'brinjal',
    cropNameEn: 'Brinjal (Tal / Green Long)',
    cropNameBn: 'বেগুন (তাল / লম্বা সবুজ)',
    varietyEn: 'Fresh Harvest Grade-A',
    varietyBn: 'তাজা গ্রেড-এ',
    marketEn: 'Nimshar Wholesale Market, Cumilla',
    marketBn: 'নিমসার পাইকারি বাজার, কুমিল্লা',
    districtEn: 'Cumilla',
    districtBn: 'কুমিল্লা',
    wholesalePricePerKgBdt: 38.0,
    retailPricePerKgBdt: 48.0,
    transportPerKgFromFarmBdt: 2.0,
    sampleDate: '2026-11-20 (Sample Dataset)',
    sourceLabelEn: 'Illustrative Sample Dataset (Modeled on DAM Structure)',
    sourceLabelBn: 'নমুনা তথ্যভান্ডার (DAM বাজার কাঠামো অনুসরণে)',
    weeklyHistory: [
      { week: 'W-5', priceBdt: 34.0 },
      { week: 'W-4', priceBdt: 41.0 },
      { week: 'W-3', priceBdt: 39.5 },
      { week: 'W-2', priceBdt: 37.0 },
      { week: 'W-1', priceBdt: 38.0 },
    ],
  },
];

export function getBanglaAgriculturalSeason(date: Date = new Date()): {
  seasonBn: string;
  seasonEn: string;
  banglaMonthApproxBn: string;
  banglaMonthApproxEn: string;
} {
  const month = date.getMonth() + 1; // 1..12
  if (month >= 11 || month <= 2) {
    return {
      seasonBn: 'রবি মৌসুম (শীতকালীন ও আগাম বোরো)',
      seasonEn: 'Rabi Season (Winter Crops & Early Boro)',
      banglaMonthApproxBn: 'অগ্রহায়ণ – ফাল্গুন',
      banglaMonthApproxEn: 'Agrahayan – Falgun',
    };
  }
  if (month >= 3 && month <= 6) {
    return {
      seasonBn: 'খরিফ-১ ও বোরো সংগ্রহ মৌসুম',
      seasonEn: 'Kharif-1 & Boro Harvest Season',
      banglaMonthApproxBn: 'চৈত্র – আষাঢ়',
      banglaMonthApproxEn: 'Chaitra – Asharh',
    };
  }
  return {
    seasonBn: 'খরিফ-২ (আমন মৌসুম)',
    seasonEn: 'Kharif-2 (Aman Monsoon Season)',
    banglaMonthApproxBn: 'শ্রাবণ – কার্তিক',
    banglaMonthApproxEn: 'Shraban – Kartik',
  };
}

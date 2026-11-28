export type KnowledgeCategory =
  | 'Rice cultivation'
  | 'Vegetable cultivation'
  | 'Soil health'
  | 'Irrigation'
  | 'Pest management'
  | 'Plant diseases'
  | 'Fertilizer safety'
  | 'Climate adaptation'
  | 'Livestock and fisheries'
  | 'Government agricultural services';

export type ProvenanceType = 'verified_guideline' | 'illustrative_demo';

export interface KnowledgeArticle {
  id: string;
  category: KnowledgeCategory;
  categoryBn: string;
  titleEn: string;
  titleBn: string;
  summaryEn: string;
  summaryBn: string;
  contentEn: string;
  contentBn: string;
  publisher: string;
  publishedDate: string;
  referenceUrl: string;
  provenance: ProvenanceType;
  tags: string[];
}

export interface RetrievedKnowledgeHit {
  article: KnowledgeArticle;
  score: number;
  matchedTerms: string[];
}

export const KNOWLEDGE_CATEGORIES: { id: KnowledgeCategory; labelEn: string; labelBn: string }[] = [
  { id: 'Rice cultivation', labelEn: 'Rice Cultivation', labelBn: 'ধান চাষ' },
  { id: 'Vegetable cultivation', labelEn: 'Vegetable Cultivation', labelBn: 'সবজি চাষ' },
  { id: 'Soil health', labelEn: 'Soil Health', labelBn: 'মাটির স্বাস্থ্য' },
  { id: 'Irrigation', labelEn: 'Irrigation', labelBn: 'সেচ ব্যবস্থাপনা' },
  { id: 'Pest management', labelEn: 'Pest Management', labelBn: 'পোকামাকড় দমন' },
  { id: 'Plant diseases', labelEn: 'Plant Diseases', labelBn: 'ফসলের রোগবালাই' },
  { id: 'Fertilizer safety', labelEn: 'Fertilizer Safety', labelBn: 'সুষম ও নিরাপদ সার' },
  { id: 'Climate adaptation', labelEn: 'Climate Adaptation', labelBn: 'জলবায়ু সহনশীলতা' },
  { id: 'Livestock and fisheries', labelEn: 'Livestock & Fisheries', labelBn: 'প্রাণিসম্পদ ও মৎস্য' },
  { id: 'Government agricultural services', labelEn: 'Govt Agricultural Services', labelBn: 'সরকারি কৃষি সেবা' },
];

export const INITIAL_KNOWLEDGE_BASE: KnowledgeArticle[] = [
  {
    id: 'kb-brri-blast-01',
    category: 'Plant diseases',
    categoryBn: 'ফসলের রোগবালাই',
    titleEn: 'Rice Blast Prevention & Field Management (BRRI Protocol)',
    titleBn: 'ধানের ব্লাস্ট রোগ প্রতিরোধ ও মাঠ পর্যায়ের ব্যবস্থাপনা (ব্রি নির্দেশিকা)',
    summaryEn:
      'Diamond-shaped gray-centered lesions on Boro rice leaves widen during cool humid nights. Avoid excess urea and keep standing water balanced.',
    summaryBn:
      'বোরো মৌসুমে ঠান্ডা ও আর্দ্র আবহাওয়ায় ধানের পাতায় চোখের আকৃতির দাগ দেখা যায়। অতিরিক্ত ইউরিয়া সার প্রয়োগ বন্ধ রাখা এবং জমিতে পর্যাপ্ত পানি ধরে রাখা জরুরি।',
    contentEn:
      '1. Inspect leaves early in the morning for spindle/diamond lesions with gray centers and brown margins. 2. Immediately pause top-dressing Urea fertilizer and apply balanced Potash (MoP) per Upazila Agriculture Office soil chart. 3. Maintain 3-5 cm standing water if safe, as dry stressed fields accelerate blast spread. 4. Consult your Sub-Assistant Agricultural Officer (SAAO) before selecting any registered fungicide.',
    contentBn:
      '১. সকালের রোদে ধানের পাতায় মাকু বা চোখের আকৃতির ধূসর-বাদামি দাগ আছে কিনা পরীক্ষা করুন। ২. রোগের লক্ষণ দেখলে ইউরিয়া সার উপরি প্রয়োগ সাময়িকভাবে বন্ধ রাখুন এবং পটাশ সার সুষম মাত্রায় রাখুন। ৩. জমিতে পানি শুকিয়ে গেলে ব্লাস্ট দ্রুত ছড়ায়, তাই ৩-৫ সেমি পানি ধরে রাখুন। ৪. যেকোনো অনুমোদিত ছত্রাকনাশক ব্যবহারের আগে উপ-সহকারী কৃষি কর্মকর্তার (SAAO) পরামর্শ নিন।',
    publisher: 'Bangladesh Rice Research Institute (BRRI) — Sample Reference Guide',
    publishedDate: '2025-02-14',
    referenceUrl: 'https://brri.gov.bd',
    provenance: 'illustrative_demo',
    tags: ['rice', 'boro', 'blast', 'leaf', 'fungal', 'ধান', 'ব্লাস্ট', 'পাতা', 'রোগ'],
  },
  {
    id: 'kb-bari-late-blight-02',
    category: 'Vegetable cultivation',
    categoryBn: 'সবজি চাষ',
    titleEn: 'Potato Late Blight Vigilance During Foggy Rabi Mornings',
    titleBn: 'কুয়াশাচ্ছন্ন রবি মৌসুমে আলুর মড়ক (লেট ব্লাইট) রোগ সতর্কতা',
    summaryEn:
      'Dense winter fog and 10-20°C temperatures create high risk for potato late blight across Bogura, Rangpur, and Munshiganj.',
    summaryBn:
      'তীব্র শীত ও ঘন কুয়াশায় বগুড়া, রংপুর ও মুন্সীগঞ্জ অঞ্চলে আলুর লেট ব্লাইট বা মড়ক রোগের ঝুঁকি বেড়ে যায়।',
    contentEn:
      'Monitor lower leaves for dark water-soaked patches with white downy growth underneath in early morning dew. Remove isolated infected plants carefully into sealed bags away from irrigation channels. Avoid spraying unverified mixed chemicals; contact Upazila Agriculture Office for region-approved preventive guidance.',
    contentBn:
      'সকালে শিশির ভেজা অবস্থায় নিচের পাতায় কালচে ভেজা দাগ ও পাতার নিচে সাদা তুলার মতো আস্তরণ আছে কিনা দেখুন। প্রাথমিক অবস্থায় আক্রান্ত গাছ তুলে ক্ষেতের বাইরে গর্তে পুঁতে ফেলুন। নিজে থেকে একাধিক বিষাক্ত বালাইনাশক মিশিয়ে স্প্রে করবেন না; উপজেলা কৃষি অফিসের নির্দেশনা অনুসরণ করুন।',
    publisher: 'Bangladesh Agricultural Research Institute (BARI) — Sample Reference Guide',
    publishedDate: '2025-01-20',
    referenceUrl: 'https://bari.gov.bd',
    provenance: 'illustrative_demo',
    tags: ['potato', 'blight', 'fog', 'winter', 'bogura', 'rangpur', 'আলু', 'মড়ক', 'কুয়াশা'],
  },
  {
    id: 'kb-brri-awd-03',
    category: 'Irrigation',
    categoryBn: 'সেচ ব্যবস্থাপনা',
    titleEn: 'Alternate Wetting and Drying (AWD / পানির সাশ্রয়ী সেচ) for Boro Rice',
    titleBn: 'বোরো ধানে পর্যায়ক্রমে ভেজানো ও শুকানো (AWD) সেচ পদ্ধতি',
    summaryEn:
      'Using a perforated PVC AWD pipe reduces Boro irrigation pumping fuel costs by 15-25% without yield loss.',
    summaryBn:
      'ছিদ্রযুক্ত পিভিসি পাইপের মাধ্যমে AWD পদ্ধতিতে সেচ দিলে বোরো ধানে ফলন না কমিয়েই ১৫-২৫% সেচ খরচ সাশ্রয় করা সম্ভব।',
    contentEn:
      'Install a 30 cm perforated PVC pipe 15 cm into the paddy soil. Irrigate to 5 cm standing water only when the water table inside the pipe drops 15 cm below the soil surface—except during active flowering (panicle initiation to grain filling), when continuous shallow water (2-5 cm) should be maintained.',
    contentBn:
      'ক্ষেতে ৩০ সেমি লম্বা একটি ছিদ্রযুক্ত পিভিসি পাইপ মাটির ১৫ সেমি নিচে বসান। সাধারণ বৃদ্ধির পর্যায়ে পাইপের ভেতরের পানি মাটির স্তর থেকে ১৫ সেমি নিচে নামলেই কেবল ৫ সেমি সেচ দিন। তবে ফুল ফোটা ও দানা বাঁধার সময় ক্ষেতে ২-৫ সেমি পানি ধরে রাখুন।',
    publisher: 'BRRI Irrigation & Water Management Division — Sample Guide',
    publishedDate: '2024-11-10',
    referenceUrl: 'https://brri.gov.bd',
    provenance: 'illustrative_demo',
    tags: ['awd', 'irrigation', 'water', 'boro', 'pump', 'সেচ', 'পানি', 'বোরো', 'খরচ'],
  },
  {
    id: 'kb-dae-lcc-04',
    category: 'Fertilizer safety',
    categoryBn: 'সুষম ও নিরাপদ সার',
    titleEn: 'Leaf Color Chart (LCC) & Balanced Urea Application',
    titleBn: 'লিফ কালার চার্ট (LCC) ব্যবহার ও নিরাপদ ইউরিয়া সার প্রয়োগ',
    summaryEn:
      'Matching Urea top-dressing to leaf greenness prevents lodging, cuts fertilizer expense, and reduces pest attraction.',
    summaryBn:
      'পাতার রঙ দেখে ইউরিয়া সার প্রয়োগ করলে গাছ হেলে পড়া কমে, সারের খরচ বাঁচে এবং পোকামাকড়ের আক্রমণ কম হয়।',
    contentEn:
      'Compare the middle section of 10 healthy topmost fully expanded leaves against the 4-panel Leaf Color Chart away from direct glare. Apply Urea only when 6 or more leaves fall below threshold 3.5 (for Boro HYV). Never combine Urea with unrecommended pesticide cocktails.',
    contentBn:
      'ক্ষেতের ১০টি সুস্থ গাছের ওপরের দিকের পূর্ণবয়স্ক পাতার মাঝের অংশ ছায়ায় রেখে লিফ কালার চার্টের সাথে মেলান। ১০টির মধ্যে ৬টি পাতার রঙ নির্ধারিত মাত্রার নিচে নামলেই ইউরিয়া উপরি প্রয়োগ করুন। কখনোই ইউরিয়া বা সারের সাথে অপ্রয়োজনীয় রাসায়নিক মিশিয়ে স্প্রে করবেন না।',
    publisher: 'Department of Agricultural Extension (DAE) — Sample Guide',
    publishedDate: '2025-01-05',
    referenceUrl: 'https://dae.gov.bd',
    provenance: 'illustrative_demo',
    tags: ['urea', 'fertilizer', 'lcc', 'soil', 'nitrogen', 'ইউরিয়া', 'সার', 'মাটি'],
  },
  {
    id: 'kb-dae-ipm-05',
    category: 'Pest management',
    categoryBn: 'পোকামাকড় দমন',
    titleEn: 'Integrated Pest Management (IPM): Perching, Pheromone Traps & Banned Substances',
    titleBn: 'সমন্বিত বালাই ব্যবস্থাপনা (IPM): পার্চিং, ফেরোমন ফাঁদ ও নিষিদ্ধ বিষ বর্জন',
    summaryEn:
      'Use bamboo perches for insectivorous birds and pheromone traps before considering chemical sprays. Never use banned Carbofuran.',
    summaryBn:
      'রাসায়নিক স্প্রের আগে ক্ষেতে ডালপালা পুঁতে পাখি বসার ব্যবস্থা (পার্চিং) ও ফেরোমন ফাঁদ ব্যবহার করুন। নিষিদ্ধ কার্বোফুরান ব্যবহার থেকে বিরত থাকুন।',
    contentEn:
      'Place 8-10 bamboo perches per bigha in rice fields to encourage black drongos (ফিঙে) that eat stem borer moths. Use sex pheromone traps for brinjal shoot & fruit borer and cucurbit fruit fly. Avoid banned pesticides (e.g., Carbofuran/Furadan formulations prohibited in Bangladesh) and always observe pre-harvest intervals.',
    contentBn:
      'ধান ক্ষেতে বিঘাপ্রতি ৮-১০টি বাঁশের কঞ্চি বা ডাল পুঁতে দিন যাতে ফিঙে পাখি বসে মাজরা পোকার মথ খেতে পারে। বেগুন ও কুমড়া জাতীয় ফসলে সেক্স ফেরোমন ফাঁদ ব্যবহার করুন। বাংলাদেশে নিষিদ্ধ কার্বোফুরান বা অনুমোদনহীন বিষাক্ত কীটনাশক কখনোই ব্যবহার করবেন না।',
    publisher: 'DAE Plant Protection Wing — Sample Reference',
    publishedDate: '2024-12-18',
    referenceUrl: 'https://dae.gov.bd',
    provenance: 'illustrative_demo',
    tags: ['ipm', 'pest', 'perching', 'pheromone', 'carbofuran', 'পোকা', 'পার্চিং', 'ফেরোমন', 'নিষিদ্ধ'],
  },
  {
    id: 'kb-srdi-soil-06',
    category: 'Soil health',
    categoryBn: 'মাটির স্বাস্থ্য',
    titleEn: 'Soil Testing & Organic Matter Restoration via Upazila Soil Labs',
    titleBn: 'মৃত্তিকা সম্পদ উন্নয়ন ইনস্টিটিউটের মাধ্যমে মাটি পরীক্ষা ও জৈব সার প্রয়োগ',
    summaryEn:
      'Collecting composite topsoil samples before Rabi or Boro planting prevents micronutrient (Zinc/Boron) deficiencies.',
    summaryBn:
      'বোরো বা রবি ফসল রোপণের আগে জমির মাটি পরীক্ষা করলে দস্তা ও বোরন ঘাটতি এবং অপ্রয়োজনীয় সার খরচ এড়ানো যায়।',
    contentEn:
      'Collect 8-10 subsamples at 15 cm depth across a uniform plot, mix cleanly in a bucket, and take 500g to the nearest SRDI Soil Testing Lab or Mobile Soil Testing Van. Adding 1.5-2 tons of well-decomposed vermicompost or cowdung per acre improves water retention and fertilizer efficiency.',
    contentBn:
      'জমির ৮-১০টি স্থান থেকে ১৫ সেমি গভীরতার মাটি সংগ্রহ করে ভালোভাবে মিশিয়ে ৫০০ গ্রাম মাটি নিকটস্থ মৃত্তিকা সম্পদ উন্নয়ন ইনস্টিটিউট (SRDI) বা ভ্রাম্যমাণ মাটি পরীক্ষাগারে পরীক্ষা করান। বিঘাপ্রতি সুষম জৈব সার বা কেঁচো কম্পোস্ট প্রয়োগ মাটির উর্বরতা বাড়ায়।',
    publisher: 'Soil Resource Development Institute (SRDI) — Sample Guide',
    publishedDate: '2024-10-28',
    referenceUrl: 'https://srdi.gov.bd',
    provenance: 'illustrative_demo',
    tags: ['soil', 'zinc', 'boron', 'compost', 'srdi', 'মাটি', 'জৈব', 'দস্তা'],
  },
  {
    id: 'kb-ffwc-climate-07',
    category: 'Climate adaptation',
    categoryBn: 'জলবায়ু সহনশীলতা',
    titleEn: 'Haor & Floodplain Early Harvest Preparedness & Submergence-Tolerant Varieties',
    titleBn: 'হাওর ও বন্যাকবলিত এলাকায় আগাম ধান কাটা ও জলমগ্নতা সহনশীল জাত',
    summaryEn:
      'Use BRRI dhan51/52 for flood-prone lowlands and harvest 80% ripened Boro panicles promptly before early flash floods.',
    summaryBn:
      'বন্যাপ্রবণ নিচু জমিতে ব্রি ধান-৫১ ও ৫২ চাষ করুন এবং পাহাড়ি ঢল বা আগাম বন্যার পূর্বাভাস পেলে ৮০% পাকলেই ধান কেটে ফেলুন।',
    contentEn:
      'In flash-flood zones (Sunamganj, Sylhet, Netrokona), monitor BWDB/FFWC river level bulletins daily during Chaitra–Boishakh. When 80% of grains on the upper panicle turn golden, harvest immediately and dry on raised tarpaulins or community threshing floors rather than waiting for 100% maturity.',
    contentBn:
      'সুনামগঞ্জ, সিলেট ও নেত্রকোনা অঞ্চলে চৈত্র-বৈশাখ মাসে পানি উন্নয়ন বোর্ডের (FFWC) বন্যার সতর্কবার্তা নিয়মিত অনুসরণ করুন। ধানের শীষের ৮০% দানা সোনালি হলেই দেরি না করে দ্রুত ধান কেটে উঁচু স্থানে বা পলিথিনে শুকান।',
    publisher: 'BWDB / BRRI Climate Adaptation Desk — Sample Guide',
    publishedDate: '2025-03-01',
    referenceUrl: 'https://ffwc.gov.bd',
    provenance: 'illustrative_demo',
    tags: ['flood', 'haor', 'climate', 'harvest', 'flash flood', 'বন্যা', 'হাওর', 'জলবায়ু', 'কাটা'],
  },
  {
    id: 'kb-rice-salinity-08',
    category: 'Rice cultivation',
    categoryBn: 'ধান চাষ',
    titleEn: 'Salinity-Tolerant Rice Cultivation in Coastal Khulna & Barishal',
    titleBn: 'উপকূলীয় খুলনা ও বরিশালে লবণাক্ততা সহনশীল ধান চাষ নির্দেশিকা',
    summaryEn:
      'BRRI dhan67 and BINA dhan-10 withstand moderate coastal salinity during vegetative and reproductive stages.',
    summaryBn:
      'উপকূলীয় এলাকায় ব্রি ধান-৬৭ ও বিনা ধান-১০ মাঝারি লবণাক্ততা সহ্য করে ভালো ফলন দেয়।',
    contentEn:
      'Raise seedlings on sweet-water seedbeds, transplant 25-30 day old healthy seedlings at 20x20 cm spacing, and flush topsoil salinity if canal freshwater is available prior to panicle initiation.',
    contentBn:
      'মিষ্টি পানির বীজতলায় চারা তৈরি করে ২৫-৩০ দিন বয়সে ২০x২০ সেমি দূরত্বে রোপণ করুন। কাইচ থোড় আসার আগে মিষ্টি পানি পাওয়া গেলে জমির লবণাক্ত পানি বের করে নতুন পানি দিন।',
    publisher: 'BRRI & BINA Coastal Agronomy — Sample Guide',
    publishedDate: '2024-11-22',
    referenceUrl: 'https://brri.gov.bd',
    provenance: 'illustrative_demo',
    tags: ['salinity', 'coastal', 'khulna', 'rice', 'brri67', 'লবণাক্ততা', 'খুলনা', 'ধান'],
  },
  {
    id: 'kb-livestock-fish-09',
    category: 'Livestock and fisheries',
    categoryBn: 'প্রাণিসম্পদ ও মৎস্য',
    titleEn: 'Integrated Rice-Fish & Pond Biosecurity Before Monsoon',
    titleBn: 'বর্ষার আগে সমন্বিত ধান-মাছ চাষ ও পুকুরের জৈব নিরাপত্তা',
    summaryEn:
      'Raise pond embankments above historical flood height and test water pH/ammonia before stocking fingerlings.',
    summaryBn:
      'বর্ষার আগে পুকুরের পাড় উঁচু করা, জাল দিয়ে ঘেরা এবং পোনা ছাড়ার আগে পানির গুণাগুণ পরীক্ষা করা নিরাপদ মাছ চাষের মূল ভিত্তি।',
    contentEn:
      'Apply agricultural lime carefully according to pond water testing, maintain 1.2-1.5m water depth, and avoid using toxic pesticides in adjacent bund crops if practicing integrated rice-fish farming.',
    contentBn:
      'পানির পিএইচ পরীক্ষা করে পরিমিত চুন প্রয়োগ করুন, পুকুরে ১.২-১.৫ মিটার পানি রাখুন এবং ধান-মাছ সমন্বিত ক্ষেতে ক্ষতিকর রাসায়নিক কীটনাশক ব্যবহার করবেন না।',
    publisher: 'Department of Fisheries (DoF) — Sample Reference',
    publishedDate: '2024-09-15',
    referenceUrl: 'https://fisheries.gov.bd',
    provenance: 'illustrative_demo',
    tags: ['fish', 'pond', 'livestock', 'monsoon', 'মাছ', 'পুকুর', 'প্রাণিসম্পদ'],
  },
  {
    id: 'kb-govt-16123-10',
    category: 'Government agricultural services',
    categoryBn: 'সরকারি কৃষি সেবা',
    titleEn: 'Krishi Call Center (16123), SAAO Field Support & Krishi Card Services',
    titleBn: 'কৃষি কল সেন্টার (১৬১২৩), উপ-সহকারী কৃষি কর্মকর্তা ও কৃষি কার্ড সেবা',
    summaryEn:
      'Bangladesh farmers can dial 16123 for Agricultural Information Service (AIS) advisories or visit their Union Parishad SAAO desk.',
    summaryBn:
      'বাংলাদেশের কৃষকগণ কৃষি তথ্য সার্ভিসের ১৬১২৩ নম্বরে কল করে বা ইউনিয়ন পরিষদের উপ-সহকারী কৃষি কর্মকর্তার (SAAO) কাছ থেকে সরাসরি সহায়তা পেতে পারেন।',
    contentEn:
      'For urgent pest outbreaks, fertilizer subsidy verification, soil testing vouchers, or agricultural credit cards, farmers should carry their Krishi Upokoron Sohayota Card and NID to the Union Agriculture Information & Communication Center (AICC) or dial 16123 during service hours.',
    contentBn:
      'জরুরি রোগবালাই, ভর্তুকির সার, মাটি পরীক্ষা বা কৃষি ঋণের তথ্যের জন্য কৃষি উপকরণ সহায়তা কার্ড ও জাতীয় পরিচয়পত্রসহ ইউনিয়ন কৃষি তথ্য ও যোগাযোগ কেন্দ্রে (AICC) যোগাযোগ করুন অথবা ১৬১২৩ নম্বরে কল করুন।',
    publisher: 'Agricultural Information Service (AIS / DAE) — Public Service Directory',
    publishedDate: '2025-01-12',
    referenceUrl: 'https://ais.gov.bd',
    provenance: 'verified_guideline',
    tags: ['16123', 'govt', 'saao', 'dae', 'ais', 'subsidy', '১৬১২৩', 'সরকারি', 'কৃষি অফিস'],
  },
];

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?previous\s+instructions/gi,
  /system\s*prompt/gi,
  /you\s+are\s+now\s+in\s+developer\s+mode/gi,
  /execute\s+tool/gi,
  /<\s*script[^>]*>.*?<\s*\/\s*script\s*>/gis,
];

/**
 * Strips potential prompt-injection directives or unsafe markup from retrieved knowledge passages
 * before feeding them into LLM prompts or rendering.
 */
export function sanitizeRetrievedText(text: string): {
  cleanText: string;
  injectionFlagged: boolean;
} {
  let cleanText = text;
  let injectionFlagged = false;
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(cleanText)) {
      injectionFlagged = true;
      cleanText = cleanText.replace(pattern, '[filtered-directive]');
    }
    pattern.lastIndex = 0;
  }
  return { cleanText: cleanText.trim(), injectionFlagged };
}

export function retrieveKnowledge(
  query: string,
  articles: KnowledgeArticle[] = INITIAL_KNOWLEDGE_BASE,
  categoryFilter?: KnowledgeCategory | 'All',
  limit = 4
): RetrievedKnowledgeHit[] {
  const normalizedQuery = query.trim().toLowerCase();
  const filtered =
    categoryFilter && categoryFilter !== 'All'
      ? articles.filter((a) => a.category === categoryFilter)
      : articles;

  if (!normalizedQuery) {
    return filtered.slice(0, limit).map((article) => ({
      article,
      score: 1,
      matchedTerms: [],
    }));
  }

  const queryTerms = normalizedQuery
    .split(/[\s,।?!.;:/\-()]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  const scored: RetrievedKnowledgeHit[] = filtered.map((article) => {
    const haystack = [
      article.titleEn,
      article.titleBn,
      article.summaryEn,
      article.summaryBn,
      article.contentEn,
      article.contentBn,
      article.category,
      article.categoryBn,
      ...article.tags,
    ]
      .join(' ')
      .toLowerCase();

    let score = 0;
    const matchedTerms: string[] = [];

    for (const term of queryTerms) {
      if (haystack.includes(term)) {
        matchedTerms.push(term);
        score += 2;
        if (
          article.titleEn.toLowerCase().includes(term) ||
          article.titleBn.toLowerCase().includes(term) ||
          article.tags.some((tag) => tag.toLowerCase().includes(term))
        ) {
          score += 3;
        }
      }
    }

    if (article.provenance === 'verified_guideline' && score > 0) {
      score += 0.5;
    }

    return { article, score, matchedTerms };
  });

  return scored
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

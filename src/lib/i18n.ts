export type Lang = 'bn' | 'en';

export function toBanglaDigits(value: string | number): string {
  const map: Record<string, string> = {
    '0': '০',
    '1': '১',
    '2': '২',
    '3': '৩',
    '4': '৪',
    '5': '৫',
    '6': '৬',
    '7': '৭',
    '8': '৮',
    '9': '৯',
  };
  return String(value).replace(/[0-9]/g, (d) => map[d] ?? d);
}

export function formatNum(value: number | string, lang: Lang): string {
  const str = typeof value === 'number' ? value.toLocaleString('en-IN') : value;
  return lang === 'bn' ? toBanglaDigits(str) : str;
}

export function formatBdt(amount: number, lang: Lang): string {
  const formatted = Math.round(amount).toLocaleString('en-IN');
  return lang === 'bn' ? `৳${toBanglaDigits(formatted)}` : `৳${formatted}`;
}

export const UI_COPY = {
  brand: {
    bn: 'কৃষিসাথী এআই',
    en: 'KRISHISATHI AI',
  },
  nav: {
    platform: { bn: 'প্ল্যাটফর্ম', en: 'Platform' },
    demoUser: { bn: 'কৃষক ডেমো', en: 'Farmer Demo' },
    demoAdmin: { bn: 'অ্যাডমিন ডেমো', en: 'Admin Demo' },
    architecture: { bn: 'আর্কিটেকচার', en: 'Architecture' },
    pitchDeck: { bn: 'পিচ ডেক', en: 'Pitch Deck' },
    openApp: { bn: 'ফার্ম ওএস খুলুন', en: 'Open Farm OS' },
  },
  hero: {
    kicker: {
      bn: 'বাংলাদেশের বাংলা-প্রধান কৃষি বুদ্ধিমত্তা অপারেটিং সিস্টেম',
      en: "Bangladesh's Bangla-First Agricultural Intelligence OS",
    },
    headline: {
      bn: 'ক্ষুদ্র কৃষকের প্রতিটি মৌসুমের সিদ্ধান্তে নির্ভুল কৃষি সহায়তা',
      en: 'Decision-Grade Agricultural Intelligence for Bangladesh Smallholders',
    },
    subheadline: {
      bn: 'বগুড়া থেকে সুনামগঞ্জ—বাংলা ও ইংরেজিতে ফসলের রোগ শনাক্তকরণ, জলবায়ু ঝুঁকি সতর্কতা, বিঘা-হিসাবে খামার বাজেট, বাজার বিশ্লেষণ এবং গবেষণা-সমর্থিত পরামর্শ এক প্ল্যাটফর্মে।',
      en: 'From Bogura to Sunamganj—unifying multi-agent agronomic guidance, crop symptom diagnosis, climate readiness, bigha-level farm economics, and verifiable Bangladeshi research in Bangla and English.',
    },
    primaryCta: {
      bn: 'লাইভ কৃষক ডেমো দেখুন',
      en: 'Launch Farmer Demo',
    },
    secondaryCta: {
      bn: 'মূল ফার্ম ওএস খুলুন',
      en: 'Open Full Farm OS',
    },
  },
  tabs: {
    dashboard: { bn: 'খামার ড্যাশবোর্ড', en: 'Farm Dashboard' },
    assistant: { bn: 'কৃষি এআই এজেন্ট', en: 'Krishi AI Agents' },
    doctor: { bn: 'ক্রপ ডক্টর', en: 'AI Crop Doctor' },
    climate: { bn: 'আবহাওয়া ও দুর্যোগ', en: 'Climate & Hazard' },
    market: { bn: 'স্মার্ট বাজারদর', en: 'Smart Market' },
    economics: { bn: 'খামার অর্থনীতি', en: 'Farm Economics' },
    memory: { bn: 'খামার স্মৃতি ও সম্মতি', en: 'Farm Memory' },
    knowledge: { bn: 'জ্ঞানভান্ডার (RAG)', en: 'Knowledge Base' },
    workflows: { bn: 'কাজের তালিকা ও সতর্কতা', en: 'Workflows & Tasks' },
  },
  disclaimer: {
    ai: {
      bn: 'এআই ও নমুনা পরামর্শ: চূড়ান্ত রোগ নির্ণয় বা রাসায়নিক প্রয়োগের আগে উপ-সহকারী কৃষি কর্মকর্তা (SAAO) অথবা ১৬১২৩ নম্বরে পরামর্শ নিন।',
      en: 'AI & Sample Advisory Notice: Confirm critical diagnoses and chemical treatments with your local SAAO or Krishi Call Center (16123).',
    },
    demoData: {
      bn: 'স্বচ্ছতা নির্দেশিকা: বাহ্যিক লাইভ API সংযুক্ত না থাকলে আবহাওয়া ও বাজারদর স্পষ্টভাবে নমুনা ডেটাসেট হিসেবে প্রদর্শিত হয়।',
      en: 'Transparency Notice: When live external feeds are not connected, climate and market panels display clearly labeled illustrative sample datasets.',
    },
  },
} as const;

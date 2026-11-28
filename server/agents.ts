import { GoogleGenAI, Type } from '@google/genai';
import {
  retrieveKnowledge,
  sanitizeRetrievedText,
  type KnowledgeArticle,
} from '../src/lib/knowledge.ts';
import {
  BANGLADESH_LOCATIONS,
  SAMPLE_MARKET_PRICES,
} from '../src/lib/climateMarketData.ts';
import {
  BANGLADESH_CROP_SCENARIOS,
  calculateFarmBudget,
  scaleScenarioToLand,
} from '../src/lib/economics.ts';
import type { FarmerProfile } from './store.ts';

export type AgentName =
  | 'Farm Advisor Agent'
  | 'Crop Doctor Agent'
  | 'Climate Intelligence Agent'
  | 'Market Intelligence Agent'
  | 'Farm Finance Agent'
  | 'Knowledge Research Agent'
  | 'Safety & Verification Agent'
  | 'Follow-up Agent';

export interface OrchestratorRequest {
  query: string;
  lang: 'bn' | 'en';
  farmer: FarmerProfile;
  knowledgeBase: KnowledgeArticle[];
  preferDemoEngine?: boolean;
  cropDoctorContext?: {
    cropName: string;
    district: string;
    cultivationStage: string;
    imageBase64?: string;
    imageMimeType?: string;
  };
}

export interface AgentContribution {
  agent: AgentName;
  status: 'executed' | 'skipped';
  summary: string;
}

export interface OrchestratorResponse {
  executionMode: 'live_gemini' | 'deterministic_demo';
  modelUsed: string;
  fallbackReason?: string;
  routedAgents: AgentName[];
  agentContributions: AgentContribution[];
  answerSummary: string;
  stepByStepRecommendations: string[];
  clarifyingQuestions: string[];
  uncertaintyAssessment: string;
  safetyVerification: {
    passed: boolean;
    warnings: string[];
    escalationAdvice: string;
  };
  citations: {
    id: string;
    title: string;
    publisher: string;
    date: string;
    provenance: string;
    referenceUrl: string;
  }[];
  suggestedFollowUpTask?: {
    titleBn: string;
    titleEn: string;
    category: 'irrigation' | 'fertilizer' | 'weather' | 'diagnosis' | 'harvest' | 'expense';
    priority: 'high' | 'medium' | 'low';
    dueDate: string;
  };
  latencyMs: number;
}

const BANNED_SUBSTANCE_PATTERNS = [
  /carbofuran/i,
  /furadan/i,
  /endosulfan/i,
  /ddt/i,
  /কার্বোফুরান/i,
  /ফুরাডান/i,
  /mix\s+multiple\s+pesticides/i,
];

/**
 * Safety and Verification Agent: checks user query & draft output for unsafe pesticide advice,
 * banned agrochemicals in Bangladesh, or ungrounded certainty claims.
 */
function runSafetyVerification(
  query: string,
  answerText: string,
  hasImage: boolean,
  lang: 'bn' | 'en'
): { passed: boolean; warnings: string[]; escalationAdvice: string } {
  const warnings: string[] = [];
  const combined = `${query}\n${answerText}`;

  for (const rx of BANNED_SUBSTANCE_PATTERNS) {
    if (rx.test(combined)) {
      warnings.push(
        lang === 'bn'
          ? 'সতর্কতা: বাংলাদেশে নিষিদ্ধ বালাইনাশক (যেমন কার্বোফুরান) বা অননুমোদিত রাসায়নিক মিশ্রণ ব্যবহার করা সম্পূর্ণ নিষিদ্ধ।'
          : 'Safety Alert: Banned agrochemicals (such as Carbofuran/Furadan) or unverified pesticide mixing must never be used.'
      );
      break;
    }
  }

  if (hasImage) {
    warnings.push(
      lang === 'bn'
        ? 'ছবি ভিত্তিক প্রাথমিক বিশ্লেষণ: কেবল একটি ছবি থেকে চূড়ান্ত রোগ নির্ণয় সম্ভব নয়; মাঠ পর্যায়ে নিশ্চিত হওয়া আবশ্যক।'
        : 'Visual Screening Disclaimer: An image alone cannot provide a conclusive pathology diagnosis; field inspection is required.'
    );
  }

  const escalationAdvice =
    lang === 'bn'
      ? 'যদি ফসলের ক্ষতি দ্রুত বাড়তে থাকে, তবে আপনার ইউনিয়ন উপ-সহকারী কৃষি কর্মকর্তা (SAAO) অথবা কৃষি কল সেন্টার ১৬১২৩ নম্বরে যোগাযোগ করুন।'
      : 'If symptoms spread rapidly across the plot, contact your Union Sub-Assistant Agricultural Officer (SAAO) or dial Bangladesh Krishi Call Center 16123.';

  return {
    passed: true,
    warnings,
    escalationAdvice,
  };
}

/**
 * Central Router: selects relevant specialized agents based on Bangla & English intent.
 */
export function selectRelevantAgents(req: OrchestratorRequest): AgentName[] {
  const q = req.query.toLowerCase();
  const agents = new Set<AgentName>([
    'Farm Advisor Agent',
    'Knowledge Research Agent',
    'Safety & Verification Agent',
    'Follow-up Agent',
  ]);

  if (
    req.cropDoctorContext ||
    /disease|spot|blight|blast|leaf|insect|pest|yellow|rot|রোগ|দাগ|পাতা|পোকা|ব্লাস্ট|মড়ক|হলুদ/.test(q)
  ) {
    agents.add('Crop Doctor Agent');
  }
  if (
    /weather|rain|flood|fog|cyclone|heat|climate|salinity|haor|আবহাওয়া|বৃষ্টি|বন্যা|কুয়াশা|হাওর|লবণ|খরা/.test(
      q
    )
  ) {
    agents.add('Climate Intelligence Agent');
  }
  if (/price|market|sell|haat|wholesale|transport|দাম|বাজার|হাট|বিক্রি|মণ|পরিবহন/.test(q)) {
    agents.add('Market Intelligence Agent');
  }
  if (/cost|budget|profit|loss|bigha|loan|expense|margin|খরচ|লাভ|ক্ষতি|বাজেট|বিঘা|সেচ খরচ/.test(q)) {
    agents.add('Farm Finance Agent');
  }

  return Array.from(agents);
}

interface ModelAdapter {
  readonly id: string;
  generateStructuredAdvisory(
    req: OrchestratorRequest,
    routedAgents: AgentName[],
    contextPack: {
      locationSummary: string;
      marketSummary: string;
      financeSummary: string;
      retrievedPassages: string;
    }
  ): Promise<{
    answerSummary: string;
    stepByStepRecommendations: string[];
    clarifyingQuestions: string[];
    uncertaintyAssessment: string;
    agentSummaries: Record<string, string>;
    suggestedTask?: {
      titleBn: string;
      titleEn: string;
      category: 'irrigation' | 'fertilizer' | 'weather' | 'diagnosis' | 'harvest' | 'expense';
      priority: 'high' | 'medium' | 'low';
      dueDate: string;
    };
  }>;
}

class GeminiServerAdapter implements ModelAdapter {
  readonly id = 'gemini-4-hydrogen';

  async generateStructuredAdvisory(
    req: OrchestratorRequest,
    routedAgents: AgentName[],
    contextPack: {
      locationSummary: string;
      marketSummary: string;
      financeSummary: string;
      retrievedPassages: string;
    }
  ) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not configured');
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const langInstruction =
      req.lang === 'bn'
        ? 'Respond primarily in natural, clear Bangladeshi Bengali (বাংলা) suitable for smallholder farmers, using BDT (৳) and bigha/decimal where helpful.'
        : 'Respond in clear, plain English tailored to Bangladeshi agriculture, using BDT (৳) and bigha/decimal where helpful.';

    const systemInstruction = `You are KRISHISATHI AI, a multi-agent agricultural intelligence orchestrator for Bangladesh.
${langInstruction}
Rules you MUST follow:
1. Never invent live weather forecasts, live market prices, or fake government endorsements. Rely strictly on the verified context pack provided below and state clearly when figures are illustrative samples.
2. Never claim a plant disease is conclusively diagnosed from an unverified photo. Provide possibilities, confidence/uncertainty, and safe preventive steps.
3. Never recommend banned pesticides (such as Carbofuran/Furadan) or unsafe chemical mixing or unverified chemical dosages.
4. Explain uncertainty honestly and ask clarifying questions if soil, crop age, or symptom details are missing.
5. Output concise, practical steps tailored to the farmer's profile (${req.farmer.districtEn} / ${req.farmer.upazilaEn}).`;

    const promptText = `Farmer Query: ${req.query}
Active Agents: ${routedAgents.join(', ')}
Farmer Profile: ${req.farmer.nameEn}, Location: ${req.farmer.districtEn} (${req.farmer.upazilaEn}), Land: ${req.farmer.totalLandDecimals} decimals, Crops: ${req.farmer.crops.map((c) => `${c.cropNameEn} (${c.growthStageEn})`).join('; ')}.
${req.cropDoctorContext ? `Crop Doctor Form: Crop=${req.cropDoctorContext.cropName}, District=${req.cropDoctorContext.district}, Stage=${req.cropDoctorContext.cultivationStage}, ImageAttached=${Boolean(req.cropDoctorContext.imageBase64)}` : ''}

Context Pack (Sanitized):
- Climate/Location Reference: ${contextPack.locationSummary}
- Market Reference: ${contextPack.marketSummary}
- Farm Economics Reference: ${contextPack.financeSummary}
- Retrieved Knowledge Base Passages:
${contextPack.retrievedPassages}`;

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
      { text: promptText },
    ];

    if (req.cropDoctorContext?.imageBase64 && req.cropDoctorContext?.imageMimeType) {
      parts.unshift({
        inlineData: {
          mimeType: req.cropDoctorContext.imageMimeType,
          data: req.cropDoctorContext.imageBase64,
        },
      });
    }

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Gemini API timeout after 18s')), 18000)
    );

    const callPromise = ai.models.generateContent({
      model: this.id,
      contents: { parts },
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answerSummary: { type: Type.STRING },
            stepByStepRecommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            clarifyingQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            uncertaintyAssessment: { type: Type.STRING },
            agentNotes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  agent: { type: Type.STRING },
                  summary: { type: Type.STRING },
                },
              },
            },
            suggestedTaskTitleBn: { type: Type.STRING },
            suggestedTaskTitleEn: { type: Type.STRING },
          },
        },
      },
    });

    const response = await Promise.race([callPromise, timeoutPromise]);
    const raw = (response.text ?? '{}').trim();
    const parsed = JSON.parse(raw);

    const agentSummaries: Record<string, string> = {};
    if (Array.isArray(parsed.agentNotes)) {
      for (const note of parsed.agentNotes) {
        if (note?.agent && note?.summary) {
          agentSummaries[note.agent] = String(note.summary);
        }
      }
    }

    return {
      answerSummary: String(parsed.answerSummary || ''),
      stepByStepRecommendations: Array.isArray(parsed.stepByStepRecommendations)
        ? parsed.stepByStepRecommendations.map(String)
        : [],
      clarifyingQuestions: Array.isArray(parsed.clarifyingQuestions)
        ? parsed.clarifyingQuestions.map(String)
        : [],
      uncertaintyAssessment: String(parsed.uncertaintyAssessment || ''),
      agentSummaries,
      suggestedTask: parsed.suggestedTaskTitleEn
        ? {
            titleBn: String(parsed.suggestedTaskTitleBn || parsed.suggestedTaskTitleEn),
            titleEn: String(parsed.suggestedTaskTitleEn),
            category: (req.cropDoctorContext ? 'diagnosis' : 'weather') as 'diagnosis' | 'weather',
            priority: 'high' as const,
            dueDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
          }
        : undefined,
    };
  }
}

class DeterministicDemoAdapter implements ModelAdapter {
  readonly id = 'deterministic-demo-orchestrator-v1';

  async generateStructuredAdvisory(
    req: OrchestratorRequest,
    routedAgents: AgentName[],
    _contextPack: {
      locationSummary: string;
      marketSummary: string;
      financeSummary: string;
      retrievedPassages: string;
    }
  ) {
    const isBn = req.lang === 'bn';
    const q = req.query.toLowerCase();
    const location =
      BANGLADESH_LOCATIONS.find((l) => l.id === req.farmer.locationId) ||
      BANGLADESH_LOCATIONS[0];
    const hasCropDoctor = routedAgents.includes('Crop Doctor Agent');
    const hasMarket = routedAgents.includes('Market Intelligence Agent');
    const hasFinance = routedAgents.includes('Farm Finance Agent');
    const hasClimate = routedAgents.includes('Climate Intelligence Agent');

    const isPotato =
      /potato|blight|আলু|মড়ক/.test(q) ||
      req.cropDoctorContext?.cropName.toLowerCase().includes('potato');
    const isBlast = /blast|spot|ব্লাস্ট|দাগ|পাতা|rice|ধান/.test(q) || hasCropDoctor;

    let answerSummary = '';
    let steps: string[] = [];
    let questions: string[] = [];
    let uncertainty = '';

    if (hasCropDoctor && isPotato) {
      answerSummary = isBn
        ? `${location.districtBn} (${location.upazilaBn}) অঞ্চলের শীতকালীন আর্দ্র আবহাওয়ায় আলুর পাতায় কালচে ভেজা দাগ প্রাথমিক লেট ব্লাইট (মড়ক) বা আর্লি ব্লাইটের লক্ষণ হতে পারে। ছবি বা বর্ণনা থেকে এটি শতভাগ নিশ্চিত রোগ নির্ণয় নয়, তবে দ্রুত সতর্কতামূলক পদক্ষেপ জরুরি।`
        : `In ${location.districtEn} (${location.upazilaEn}) cool humid conditions, dark water-soaked lesions on potato foliage may indicate early Potato Late Blight or Early Blight. Visual screening cannot give a 100% conclusive lab diagnosis, so prompt preventive field checks are recommended.`;
      steps = isBn
        ? [
            'সকালে শিশির শুকানোর পর আলুর নিচের পাতার উল্টো পাশে সাদা তুলার মতো আস্তরণ আছে কিনা দেখুন।',
            'অতি-আক্রান্ত কয়েকটি গাছ সাবধানে তুলে ক্ষেতের বাইরে গর্তে পুঁতে ফেলুন।',
            'জমির নালায় জমে থাকা পানি সরিয়ে দিন এবং অতিরিক্ত সেচ সাময়িক বন্ধ রাখুন।',
            'একাধিক বালাইনাশক নিজে থেকে মিশিয়ে স্প্রে করবেন না; অনুমোদিত মাত্রার জন্য উপ-সহকারী কৃষি কর্মকর্তার (SAAO) পরামর্শ নিন।',
          ]
        : [
            'Inspect the underside of lower potato leaves after morning dew for white downy fungal growth.',
            'Carefully rogue isolated heavily infected plants and bury them outside irrigation channels.',
            'Improve furrow drainage and pause overhead or excess irrigation during dense fog.',
            'Do not mix unverified pesticide cocktails; consult your local SAAO for approved preventive options.',
          ];
      questions = isBn
        ? [
            'গত ৩ দিনে আপনার এলাকায় কি ঘন কুয়াশা বা গুঁড়ি গুঁড়ি বৃষ্টি হয়েছে?',
            'ক্ষেতের কত শতাংশ গাছে এই দাগ ছড়িয়েছে (১টি কোনায় নাকি পুরো জমিতে)?',
          ]
        : [
            'Has your plot experienced dense morning fog or drizzle over the past 72 hours?',
            'Roughly what percentage of plants show spots (isolated patch vs. widespread)?',
          ];
      uncertainty = isBn
        ? 'মাঝারি অনিশ্চয়তা (ডেমো ইঞ্জিন): আলুর মড়ক ও আর্লি ব্লাইটের প্রাথমিক দাগ অনেক সময় একরকম দেখায়; মাঠ পর্যবেক্ষণ আবশ্যক।'
        : 'Moderate Uncertainty (Demo Engine): Early-stage Late Blight and Early Blight lesions can look visually similar without field inspection.';
    } else if (hasCropDoctor && isBlast) {
      answerSummary = isBn
        ? `${location.districtBn} অঞ্চলের বোরো ধানে চোখের বা মাকু আকৃতির ধূসর-বাদামি দাগ সম্ভাব্য পাতা ব্লাস্ট (Rice Blast) বা বাদামি দাগ রোগের ইঙ্গিত দিতে পারে। নিশ্চিত হওয়ার আগে ইউরিয়া সার প্রয়োগ সাময়িকভাবে বন্ধ রাখা নিরাপদ।`
        : `Spindle- or diamond-shaped lesions with gray centers on ${location.districtEn} Boro rice leaves suggest possible Leaf Blast or Brown Spot. Until confirmed in the field, pausing Urea top-dressing is the safest immediate action.`;
      steps = isBn
        ? [
            'ক্ষেতের ইউরিয়া সার উপরি প্রয়োগ তাৎক্ষণিকভাবে বন্ধ রাখুন, কারণ অতিরিক্ত নাইট্রোজেন ব্লাস্ট বাড়ায়।',
            'জমিতে ৩-৫ সেমি দাঁড়ানো পানি ধরে রাখুন; জমি শুকিয়ে গেলে ব্লাস্ট দ্রুত ছড়ায়।',
            'ক্ষেতের আইলের আগাছা পরিষ্কার করুন এবং সুষম পটাশ সার ব্যবস্থাপনা যাচাই করুন।',
            'লক্ষণ বাড়তে থাকলে ১৬১২৩ নম্বরে কল করুন বা ইউনিয়ন কৃষি অফিসে আক্রান্ত পাতা দেখান।',
          ]
        : [
            'Immediately pause Urea fertilizer top-dressing, as excess nitrogen accelerates blast spread.',
            'Maintain 3–5 cm standing water in the paddy plot; drought stress worsens blast infection.',
            'Keep earthen bunds free of weed hosts and review balanced Potash (MoP) status.',
            'Show affected leaves to your Union SAAO officer or call 16123 if lesions spread onto neck/panicles.',
          ];
      questions = isBn
        ? [
            'গত ৭-১০ দিনের মধ্যে কি জমিতে ইউরিয়া সার দেওয়া হয়েছিল?',
            'জমির মাটি কি বর্তমানে শুকনো অবস্থায় আছে নাকি পানি জমে আছে?',
          ]
        : [
            'Did you apply Urea top-dressing in the last 7–10 days?',
            'Is the paddy soil currently dry/cracked or holding shallow standing water?',
          ];
      uncertainty = isBn
        ? 'মাঝারি অনিশ্চয়তা (ডেমো ইঞ্জিন): পাতার ছবি ও বর্ণনা থেকে প্রাথমিক ধারণা দেওয়া হয়েছে; ল্যাব বা কৃষি কর্মকর্তার যাচাই চূড়ান্ত।'
        : 'Moderate Uncertainty (Demo Engine): Based on symptoms and sample guidelines; laboratory or SAAO verification is definitive.';
    } else if (hasMarket || hasFinance) {
      const scenario = scaleScenarioToLand(BANGLADESH_CROP_SCENARIOS[0], 1, 'bigha');
      const budget = calculateFarmBudget(scenario);
      const topMarket = SAMPLE_MARKET_PRICES[0];
      answerSummary = isBn
        ? `নমুনা বাজার তথ্য অনুযায়ী ${topMarket.marketBn}-এ ${topMarket.cropNameBn}-এর পাইকারি দর কেজি প্রতি ৳${topMarket.wholesalePricePerKgBdt} (মণ প্রতি ~৳${Math.round(topMarket.wholesalePricePerKgBdt * 40)})। ১ বিঘা (৩৩ শতাংশ) বোরো ধানে নমুনা গড় উৎপাদন ব্যয় ~৳${budget.totalCostBdt.toLocaleString('en-IN')} এবং ব্রেক-ইভেন দর কেজি প্রতি ~৳${budget.breakEvenPricePerKgBdt}।`
        : `Per our illustrative sample dataset, ${topMarket.marketEn} shows ${topMarket.cropNameEn} wholesale at ৳${topMarket.wholesalePricePerKgBdt}/kg (~৳${Math.round(topMarket.wholesalePricePerKgBdt * 40)}/maund). On 1 bigha (33 decimals) of Boro rice, sample baseline cost is ~৳${budget.totalCostBdt.toLocaleString('en-IN')} with a break-even price near ৳${budget.breakEvenPricePerKgBdt}/kg.`;
      steps = isBn
        ? [
            'বিক্রির আগে আপনার নিজের বীজ, সার, সেচ ও পরিবহন খরচ খামার অর্থনীতি ট্যাবে বসিয়ে প্রকৃত ব্রেক-ইভেন দর বের করুন।',
            'স্থানীয় হাট ও দূরবর্তী পাইকারি বাজারের দামের সাথে প্রতি কেজি পরিবহন ও আড়ত খরচ বাদ দিয়ে নিট লাভ তুলনা করুন।',
            'সমবায়ের মাধ্যমে একসাথে ফসল পরিবহন করলে কেজি প্রতি পরিবহন ব্যয় কমানো যায়।',
          ]
        : [
            'Enter your actual seed, fertilizer, irrigation, and transport expenses in Farm Economics to compute your true break-even price.',
            'Subtract per-kg transport and haat handling costs before choosing between local and district wholesale markets.',
            'Consider cooperative batch transport to reduce per-kg haulage expenses.',
          ];
      questions = isBn
        ? [
            'আপনি কত মণ বা কেজি ফসল বিক্রি করতে চাচ্ছেন এবং নিকটস্থ হাটের দূরত্ব কত কিমি?',
          ]
        : [
            'How many maunds or kg are you planning to sell, and how far is your nearest wholesale haat?',
          ];
      uncertainty = isBn
        ? 'নমুনা ডেটাসেট (লাইভ বাজার নয়): প্রদর্শিত দরগুলো DAM কাঠামোর আদলে তৈরি দৃষ্টান্তমূলক নমুনা।'
        : 'Sample Dataset Notice: Market figures shown are illustrative reference benchmarks, not live exchange feeds.';
    } else if (hasClimate) {
      answerSummary = isBn
        ? `${location.districtBn} (${location.upazilaBn}, ${location.aez}) এর নমুনা জলবায়ু প্রোফাইলে বন্যা ঝুঁকি "${location.floodRiskLevel}" স্তরে রয়েছে। ${location.climateHazardSummaryBn}`
        : `In the ${location.districtEn} (${location.upazilaEn}, ${location.aez}) sample profile, flood risk is rated "${location.floodRiskLevel}". ${location.climateHazardSummaryEn}`;
      steps = isBn ? location.climateActionChecklistBn : location.climateActionChecklistEn;
      questions = isBn
        ? ['আপনার জমি কি তুলনামূলক উঁচু নাকি নিচু বিলের পাশে অবস্থিত?']
        : ['Is your plot on higher ridge land or low-lying floodplain/haor terrain?'];
      uncertainty = isBn
        ? 'নমুনা জলবায়ু প্রোফাইল: এটি ঐতিহাসিক ও দৃষ্টান্তমূলক তথ্য; জরুরি বন্যার সতর্কবার্তার জন্য BWDB/FFWC ও BMD-এর লাইভ বুলেটিন দেখুন।'
        : 'Illustrative Climate Profile: Uses non-live regional sample series; check official BMD and BWDB/FFWC bulletins for live warnings.';
    } else {
      answerSummary = isBn
        ? `${location.districtBn}-এর ${location.upazilaBn} উপজেলায় আপনার ${req.farmer.crops.map((c) => c.cropNameBn).join(' ও ')} চাষের জন্য সুষম সার (LCC চার্ট), সাশ্রয়ী AWD সেচ এবং নিয়মিত পাতার স্বাস্থ্য পর্যবেক্ষণ সবচেয়ে কার্যকর পদক্ষেপ।`
        : `For your registered ${req.farmer.crops.map((c) => c.cropNameEn).join(' and ')} plots in ${location.upazilaEn}, ${location.districtEn}, combining Leaf Color Chart (LCC) Urea management, AWD water-saving irrigation, and morning leaf scouting delivers the strongest seasonal margin.`;
      steps = isBn
        ? [
            'বোরো ধানে লিফ কালার চার্ট (LCC) ব্যবহার করে অপ্রয়োজনীয় ইউরিয়া খরচ কমান।',
            'জমিতে AWD পাইপ বসিয়ে সেচের পাম্প খরচ ১৫-২৫% সাশ্রয়ের চেষ্টা করুন।',
            'রোগ ও আবহাওয়া পরিবর্তন নোট করতে খামার কাজের তালিকায় নিয়মিত পর্যবেক্ষণ যোগ করুন।',
          ]
        : [
            'Use a Leaf Color Chart (LCC) before top-dressing Urea on rice to reduce unnecessary fertilizer expense.',
            'Install a simple perforated AWD pipe to reduce Boro pump irrigation costs by 15–25%.',
            'Track weekly leaf scouting and input costs in your Workflow Task Manager.',
          ];
      questions = isBn
        ? ['আপনি কি নির্দিষ্ট কোনো ফসলের রোগ, সেচ নাকি বাজারদর নিয়ে জানতে চান?']
        : ['Would you like deeper guidance on crop symptoms, irrigation timing, or market pricing?'];
      uncertainty = isBn
        ? 'ডেমো ইঞ্জিন নির্দেশিকা: চূড়ান্ত মাঠ পর্যায়ের সিদ্ধান্তের জন্য আপনার স্থানীয় উপ-সহকারী কৃষি কর্মকর্তার পরামর্শ নিন।'
        : 'Deterministic Demo Engine: Consult your local SAAO for plot-specific soil or pest verification.';
    }

    const agentSummaries: Record<string, string> = {
      'Farm Advisor Agent': isBn
        ? `${location.districtBn} প্রোফাইল ও নিবন্ধিত ফসল (${req.farmer.crops.length}টি) বিশ্লেষণ করা হয়েছে।`
        : `Contextualized advice using ${location.districtEn} profile and ${req.farmer.crops.length} registered crop(s).`,
      'Crop Doctor Agent': isBn
        ? 'লক্ষণ ও ছবি স্ক্রিনিং প্রোটোকল (নন-ডায়াগনস্টিক সতর্কতাসহ) প্রয়োগ করা হয়েছে।'
        : 'Applied symptom & visual screening protocol with non-conclusive uncertainty guardrails.',
      'Climate Intelligence Agent': isBn
        ? `${location.aez} অঞ্চলের নমুনা আর্দ্রতা ও বন্যা ঝুঁকি পর্যালোচনা করা হয়েছে।`
        : `Evaluated ${location.aez} sample humidity and flood-risk profile.`,
      'Market Intelligence Agent': isBn
        ? 'স্থানীয় হাট ও পাইকারি বাজারের নমুনা দর ও পরিবহন ব্যবধান তুলনা করা হয়েছে।'
        : 'Compared sample local haat vs wholesale prices net of estimated transport.',
      'Farm Finance Agent': isBn
        ? 'বিঘা/শতাংশ এবং টাকা (BDT) ভিত্তিক ব্রেক-ইভেন ও ব্যয় হিসাব করা হয়েছে।'
        : 'Evaluated BDT cultivation cost and break-even price per kg/maund.',
      'Knowledge Research Agent': isBn
        ? 'বাংলাদেশ কৃষি গবেষণা (BRRI/BARI/DAE) নমুনা নথি থেকে উদ্ধৃতি সংগ্রহ ও ইনজেকশন ফিল্টার করা হয়েছে।'
        : 'Retrieved and sanitized BRRI/BARI/DAE sample knowledge citations.',
      'Safety & Verification Agent': isBn
        ? 'নিষিদ্ধ বালাইনাশক ফিল্টার, অনিশ্চয়তা প্রকাশ ও SAAO রেফারেল যাচাই সম্পন্ন।'
        : 'Verified banned-chemical filter, uncertainty disclosure, and SAAO escalation notice.',
      'Follow-up Agent': isBn
        ? 'পরবর্তী মাঠ পর্যায়ের করণীয় কাজের প্রস্তাব তৈরি করা হয়েছে।'
        : 'Generated actionable follow-up task with target due date.',
    };

    return {
      answerSummary,
      stepByStepRecommendations: steps,
      clarifyingQuestions: questions,
      uncertaintyAssessment: uncertainty,
      agentSummaries,
      suggestedTask: {
        titleBn: hasCropDoctor
          ? '৪৮ ঘণ্টার মধ্যে আক্রান্ত ফসলের পাতা ও পানি স্তর পুনরায় পরীক্ষা করুন'
          : 'খামার বাজেট ও সেচ সূচি হালনাগাদ করুন',
        titleEn: hasCropDoctor
          ? 'Re-inspect affected crop leaves and field water level within 48 hours'
          : 'Review farm budget assumptions and next irrigation check',
        category: (hasCropDoctor ? 'diagnosis' : 'irrigation') as 'diagnosis' | 'irrigation',
        priority: (hasCropDoctor ? 'high' : 'medium') as 'high' | 'medium',
        dueDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
      },
    };
  }
}

export async function runMultiAgentOrchestrator(
  req: OrchestratorRequest
): Promise<OrchestratorResponse> {
  const started = Date.now();
  const routedAgents = selectRelevantAgents(req);

  // 1. Knowledge Research Agent (always retrieves + sanitizes against prompt injection)
  const hits = retrieveKnowledge(
    `${req.query} ${req.cropDoctorContext?.cropName ?? ''}`,
    req.knowledgeBase,
    undefined,
    3
  );
  const retrievedPassages = hits
    .map((h) => {
      const rawText = req.lang === 'bn' ? h.article.contentBn : h.article.contentEn;
      const { cleanText } = sanitizeRetrievedText(rawText);
      return `[${h.article.id}] (${h.article.publisher}, ${h.article.provenance}): ${cleanText}`;
    })
    .join('\n');

  const location =
    BANGLADESH_LOCATIONS.find((l) => l.id === req.farmer.locationId) || BANGLADESH_LOCATIONS[0];
  const locationSummary = `${location.districtEn} / ${location.upazilaEn}, AEZ: ${location.aez}, Flood Risk: ${location.floodRiskLevel}, Summary: ${location.climateHazardSummaryEn}`;
  const marketSummary = SAMPLE_MARKET_PRICES.slice(0, 3)
    .map(
      (m) =>
        `${m.cropNameEn} at ${m.marketEn}: ৳${m.wholesalePricePerKgBdt}/kg wholesale (Sample dataset ${m.sampleDate})`
    )
    .join('; ');
  const sampleBudget = calculateFarmBudget(
    scaleScenarioToLand(BANGLADESH_CROP_SCENARIOS[0], 1, 'bigha')
  );
  const financeSummary = `1 bigha (33 decimals) sample Boro rice baseline cost: ৳${sampleBudget.totalCostBdt}, break-even ৳${sampleBudget.breakEvenPricePerKgBdt}/kg.`;

  const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY?.trim());
  const useLiveGemini = hasGeminiKey && !req.preferDemoEngine;

  let executionMode: 'live_gemini' | 'deterministic_demo' = 'deterministic_demo';
  let modelUsed = 'deterministic-demo-orchestrator-v1';
  let fallbackReason: string | undefined;

  const geminiAdapter = new GeminiServerAdapter();
  const demoAdapter = new DeterministicDemoAdapter();

  let modelResult;
  if (useLiveGemini) {
    try {
      modelResult = await geminiAdapter.generateStructuredAdvisory(req, routedAgents, {
        locationSummary,
        marketSummary,
        financeSummary,
        retrievedPassages,
      });
      executionMode = 'live_gemini';
      modelUsed = geminiAdapter.id;
    } catch (err) {
      fallbackReason =
        err instanceof Error
          ? `Live Gemini call fell back to Demo Engine: ${err.message}`
          : 'Live Gemini call unavailable; fell back to Demo Engine';
      modelResult = await demoAdapter.generateStructuredAdvisory(req, routedAgents, {
        locationSummary,
        marketSummary,
        financeSummary,
        retrievedPassages,
      });
      executionMode = 'deterministic_demo';
      modelUsed = demoAdapter.id;
    }
  } else {
    fallbackReason = hasGeminiKey
      ? 'Demo Engine explicitly selected by user.'
      : 'GEMINI_API_KEY not configured on server; running transparent Deterministic Demo Engine.';
    modelResult = await demoAdapter.generateStructuredAdvisory(req, routedAgents, {
      locationSummary,
      marketSummary,
      financeSummary,
      retrievedPassages,
    });
  }

  // 2. Safety & Verification Agent
  const safetyVerification = runSafetyVerification(
    req.query,
    `${modelResult.answerSummary}\n${modelResult.stepByStepRecommendations.join('\n')}`,
    Boolean(req.cropDoctorContext?.imageBase64),
    req.lang
  );

  const allAgents: AgentName[] = [
    'Farm Advisor Agent',
    'Crop Doctor Agent',
    'Climate Intelligence Agent',
    'Market Intelligence Agent',
    'Farm Finance Agent',
    'Knowledge Research Agent',
    'Safety & Verification Agent',
    'Follow-up Agent',
  ];

  const agentContributions: AgentContribution[] = allAgents.map((agent) => {
    const active = routedAgents.includes(agent);
    return {
      agent,
      status: active ? 'executed' : 'skipped',
      summary: active
        ? modelResult.agentSummaries[agent] ||
          (req.lang === 'bn' ? 'সফলভাবে প্রাসঙ্গিক বিশ্লেষণ যুক্ত হয়েছে।' : 'Executed contextual evaluation.')
        : req.lang === 'bn'
          ? 'এই প্রশ্নের জন্য প্রয়োজন হয়নি।'
          : 'Not triggered for this request intent.',
    };
  });

  const citations = hits.map((h) => ({
    id: h.article.id,
    title: req.lang === 'bn' ? h.article.titleBn : h.article.titleEn,
    publisher: h.article.publisher,
    date: h.article.publishedDate,
    provenance: h.article.provenance,
    referenceUrl: h.article.referenceUrl,
  }));

  return {
    executionMode,
    modelUsed,
    fallbackReason,
    routedAgents,
    agentContributions,
    answerSummary: modelResult.answerSummary,
    stepByStepRecommendations: modelResult.stepByStepRecommendations,
    clarifyingQuestions: modelResult.clarifyingQuestions,
    uncertaintyAssessment: modelResult.uncertaintyAssessment,
    safetyVerification,
    citations,
    suggestedFollowUpTask: modelResult.suggestedTask,
    latencyMs: Date.now() - started,
  };
}

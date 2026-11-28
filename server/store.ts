import crypto from 'node:crypto';
import {
  INITIAL_KNOWLEDGE_BASE,
  type KnowledgeArticle,
} from '../src/lib/knowledge.ts';

export type WorkspaceMode = 'demo' | 'live';

export interface FarmCropRecord {
  id: string;
  cropNameBn: string;
  cropNameEn: string;
  variety: string;
  growthStageBn: string;
  growthStageEn: string;
  plantingDate: string;
  areaDecimals: number;
  healthStatus: 'healthy' | 'watch' | 'alert';
}

export interface FarmerProfile {
  id: string;
  nameBn: string;
  nameEn: string;
  roleLabelBn: string;
  roleLabelEn: string;
  locationId: string;
  districtBn: string;
  districtEn: string;
  upazilaBn: string;
  upazilaEn: string;
  totalLandDecimals: number;
  soilTypeBn: string;
  soilTypeEn: string;
  preferredLanguage: 'bn' | 'en';
  consentMemoryStorage: boolean;
  consentUpdatedAt: string | null;
  crops: FarmCropRecord[];
  pastDiagnoses: {
    id: string;
    date: string;
    crop: string;
    summaryBn: string;
    summaryEn: string;
    confidence: string;
  }[];
  previousRecommendations: {
    id: string;
    date: string;
    agent: string;
    summaryBn: string;
    summaryEn: string;
    completed: boolean;
  }[];
}

export interface WorkflowTask {
  id: string;
  titleBn: string;
  titleEn: string;
  category: 'irrigation' | 'fertilizer' | 'weather' | 'diagnosis' | 'harvest' | 'expense';
  priority: 'high' | 'medium' | 'low';
  dueDate: string;
  completed: boolean;
  source: string;
  createdAt: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  actorRole: 'farmer' | 'demo_farmer' | 'admin' | 'demo_admin' | 'system';
  action: string;
  resource: string;
  outcome: 'success' | 'denied' | 'error';
  details: string;
  isDemoSample: boolean;
}

export interface AgentExecutionLog {
  id: string;
  timestamp: string;
  mode: WorkspaceMode;
  queryPreview: string;
  routedAgents: string[];
  executionMode: 'live_gemini' | 'deterministic_demo';
  modelUsed: string;
  safetyPassed: boolean;
  latencyMs: number;
  isDemoSample: boolean;
}

export interface FeedbackIssue {
  id: string;
  timestamp: string;
  reporter: string;
  category: 'agronomy' | 'translation' | 'safety' | 'data_quality';
  summary: string;
  status: 'open' | 'reviewed' | 'resolved';
  isDemoSample: boolean;
}

export interface NotificationAlert {
  id: string;
  timestamp: string;
  district: string;
  severity: 'info' | 'advisory' | 'urgent';
  titleBn: string;
  titleEn: string;
  messageBn: string;
  messageEn: string;
  channel: 'in_app' | 'sms_demo';
  isDemoSample: boolean;
}

export interface ManagedUserRecord {
  id: string;
  name: string;
  role: 'farmer' | 'women_farmer' | 'extension_worker' | 'cooperative_admin' | 'admin';
  district: string;
  consentActive: boolean;
  accountType: 'demo_sample' | 'workspace';
}

function createInitialDemoFarmer(): FarmerProfile {
  return {
    id: 'demo-farmer-karim',
    nameBn: 'আব্দুল করিম ও রহিমা খাতুন (যৌথ খামার - ডেমো)',
    nameEn: 'Abdul Karim & Rahima Khatun (Demo Household)',
    roleLabelBn: 'ক্ষুদ্র কৃষক পরিবার · ডেমো প্রোফাইল',
    roleLabelEn: 'Smallholder Farm Household · Demo Profile',
    locationId: 'bogura-shibganj',
    districtBn: 'বগুড়া',
    districtEn: 'Bogura',
    upazilaBn: 'শিবগঞ্জ',
    upazilaEn: 'Shibganj',
    totalLandDecimals: 82.5, // 2.5 bigha
    soilTypeBn: 'দোআঁশ ও এঁটেল-দোআঁশ (পলি মাটি)',
    soilTypeEn: 'Loam to Clay-Loam (Alluvial Floodplain)',
    preferredLanguage: 'bn',
    consentMemoryStorage: true,
    consentUpdatedAt: '2026-11-20T09:30:00.000Z',
    crops: [
      {
        id: 'crop-boro-1',
        cropNameBn: 'বোরো ধান (ব্রি ধান-৮৯)',
        cropNameEn: 'Boro Rice (BRRI dhan89)',
        variety: 'BRRI dhan89',
        growthStageBn: 'কুশি ও কাইচ থোড় পর্যায় (৪৮ দিন)',
        growthStageEn: 'Active Tillering / Panicle Initiation (Day 48)',
        plantingDate: '2026-10-10',
        areaDecimals: 49.5, // 1.5 bigha
        healthStatus: 'watch',
      },
      {
        id: 'crop-potato-1',
        cropNameBn: 'আলু (কার্ডিনাল)',
        cropNameEn: 'Potato (Cardinal)',
        variety: 'Cardinal',
        growthStageBn: 'কন্দ গঠন পর্যায় (৪২ দিন)',
        growthStageEn: 'Tuber Bulking Stage (Day 42)',
        plantingDate: '2026-10-16',
        areaDecimals: 33, // 1 bigha
        healthStatus: 'healthy',
      },
    ],
    pastDiagnoses: [
      {
        id: 'diag-sample-1',
        date: '2026-11-18',
        crop: 'Boro Rice (BRRI dhan89)',
        summaryBn: 'নিচের দিকের পাতায় প্রাথমিক দাগ পর্যবেক্ষণ — ইউরিয়া কমানো ও পানি ধরে রাখার পরামর্শ দেওয়া হয়েছিল।',
        summaryEn: 'Early lower-leaf spotting observed — advised pausing Urea top-dress and maintaining 3–5 cm water.',
        confidence: 'Moderate (Demo Visual Check)',
      },
    ],
    previousRecommendations: [
      {
        id: 'rec-sample-1',
        date: '2026-11-21',
        agent: 'Climate Intelligence Agent',
        summaryBn: 'কুয়াশাচ্ছন্ন সকালে আলুর নিচের পাতা পরীক্ষা এবং আইলের পানি নিষ্কাশন নালা পরিষ্কার রাখা।',
        summaryEn: 'Inspect lower potato leaves after foggy mornings and clear earthen bund drainage channels.',
        completed: true,
      },
      {
        id: 'rec-sample-2',
        date: '2026-11-24',
        agent: 'Farm Finance Agent',
        summaryBn: 'মহাস্থানগড় হাটে ধান বিক্রির আগে শেরপুর পাইকারি বাজারের পরিবহন খরচসহ তুলনা যাচাই।',
        summaryEn: 'Compare Mahasthangarh Haat vs Sherpur Wholesale net price after transport cost before selling.',
        completed: false,
      },
    ],
  };
}

function createInitialLiveFarmer(): FarmerProfile {
  return {
    id: 'live-farmer-workspace',
    nameBn: 'নতুন কৃষক প্রোফাইল',
    nameEn: 'My Farm Workspace',
    roleLabelBn: 'ব্যক্তিগত খামার প্রোফাইল',
    roleLabelEn: 'Personal Farm Workspace',
    locationId: 'bogura-shibganj',
    districtBn: 'বগুড়া',
    districtEn: 'Bogura',
    upazilaBn: 'শিবগঞ্জ',
    upazilaEn: 'Shibganj',
    totalLandDecimals: 33,
    soilTypeBn: 'দোআঁশ মাটি',
    soilTypeEn: 'Loam Soil',
    preferredLanguage: 'bn',
    consentMemoryStorage: false,
    consentUpdatedAt: null,
    crops: [
      {
        id: 'live-crop-1',
        cropNameBn: 'বোরো ধান (ব্রি ধান-২৮)',
        cropNameEn: 'Boro Rice (BRRI dhan28)',
        variety: 'BRRI dhan28',
        growthStageBn: 'চারা রোপণ পরবর্তী বৃদ্ধি',
        growthStageEn: 'Vegetative Establishment',
        plantingDate: '2026-11-01',
        areaDecimals: 33,
        healthStatus: 'healthy',
      },
    ],
    pastDiagnoses: [],
    previousRecommendations: [],
  };
}

function createInitialDemoTasks(): WorkflowTask[] {
  return [
    {
      id: 'task-1',
      titleBn: 'বোরো ক্ষেতের AWD পাইপে পানির স্তর পরীক্ষা করুন (১৫ সেমি সীমা)',
      titleEn: 'Check AWD water table pipe in Boro Rice plot (15 cm threshold)',
      category: 'irrigation',
      priority: 'high',
      dueDate: '2026-11-28',
      completed: false,
      source: 'Climate & Irrigation Planner',
      createdAt: '2026-11-25T08:00:00.000Z',
    },
    {
      id: 'task-2',
      titleBn: 'বোরো পাতার দাগ ফলো-আপ: উপ-সহকারী কৃষি কর্মকর্তার সাথে পাতার ছবি যাচাই',
      titleEn: 'Follow up on Boro leaf spots with Upazila SAAO officer',
      category: 'diagnosis',
      priority: 'high',
      dueDate: '2026-11-29',
      completed: false,
      source: 'Follow-up Agent',
      createdAt: '2026-11-25T09:00:00.000Z',
    },
    {
      id: 'task-3',
      titleBn: 'রবি আলুর ক্ষেতে কুয়াশা পরবর্তী নিষ্কাশন ও আগাছা পরিষ্কার',
      titleEn: 'Clear Rabi potato ridge drainage after morning fog',
      category: 'weather',
      priority: 'medium',
      dueDate: '2026-11-30',
      completed: false,
      source: 'Climate Intelligence Agent',
      createdAt: '2026-11-26T06:30:00.000Z',
    },
    {
      id: 'task-4',
      titleBn: 'সার ও সেচ ব্যয়ের রসিদ খামার বাজেটে হালনাগাদ করুন',
      titleEn: 'Update fertilizer & irrigation pump receipts in Farm Budget',
      category: 'expense',
      priority: 'low',
      dueDate: '2026-12-01',
      completed: true,
      source: 'Farm Finance Agent',
      createdAt: '2026-11-22T10:00:00.000Z',
    },
  ];
}

class AppStore {
  demoFarmer: FarmerProfile = createInitialDemoFarmer();
  liveFarmer: FarmerProfile = createInitialLiveFarmer();
  demoTasks: WorkflowTask[] = createInitialDemoTasks();
  liveTasks: WorkflowTask[] = [
    {
      id: 'live-task-1',
      titleBn: 'খামার স্মৃতিতে সম্মতি প্রদান ও আপনার জেলা/উপজেলা নির্বাচন করুন',
      titleEn: 'Review farm memory consent and confirm your District/Upazila',
      category: 'expense',
      priority: 'medium',
      dueDate: '2026-11-29',
      completed: false,
      source: 'Onboarding Checklist',
      createdAt: new Date().toISOString(),
    },
  ];

  knowledgeBase: KnowledgeArticle[] = [...INITIAL_KNOWLEDGE_BASE];

  auditEvents: AuditEvent[] = [
    {
      id: 'aud-seed-1',
      timestamp: '2026-11-27T08:15:00.000Z',
      actor: 'demo-farmer-karim',
      actorRole: 'demo_farmer',
      action: 'CROP_DIAGNOSIS_DEMO',
      resource: 'crop_diagnoses/diag-sample-1',
      outcome: 'success',
      details: 'Illustrative initial seed record: Boro rice leaf spot demo assessment logged.',
      isDemoSample: true,
    },
    {
      id: 'aud-seed-2',
      timestamp: '2026-11-27T09:00:00.000Z',
      actor: 'system-safety-agent',
      actorRole: 'system',
      action: 'SAFETY_POLICY_CHECK',
      resource: 'knowledge_base/kb-dae-ipm-05',
      outcome: 'success',
      details: 'Illustrative seed check: Banned pesticide filter (Carbofuran blocklist) active.',
      isDemoSample: true,
    },
  ];

  agentExecutions: AgentExecutionLog[] = [
    {
      id: 'exec-seed-1',
      timestamp: '2026-11-27T08:20:00.000Z',
      mode: 'demo',
      queryPreview: 'ধানের পাতায় চোখের মতো দাগ দেখা যাচ্ছে, এখন কী করব?',
      routedAgents: [
        'Crop Doctor Agent',
        'Knowledge Research Agent',
        'Safety & Verification Agent',
        'Follow-up Agent',
      ],
      executionMode: 'deterministic_demo',
      modelUsed: 'deterministic-demo-orchestrator-v1',
      safetyPassed: true,
      latencyMs: 142,
      isDemoSample: true,
    },
  ];

  feedbackIssues: FeedbackIssue[] = [
    {
      id: 'fb-1',
      timestamp: '2026-11-26T14:10:00.000Z',
      reporter: 'Shibganj Extension Desk (Demo)',
      category: 'agronomy',
      summary: 'Confirm AWD pipe depth guidance reflects 15 cm threshold during tillering.',
      status: 'resolved',
      isDemoSample: true,
    },
    {
      id: 'fb-2',
      timestamp: '2026-11-27T07:45:00.000Z',
      reporter: 'Bogura Cooperative Coordinator (Demo)',
      category: 'data_quality',
      summary: 'Requested explicit sample timestamp badge on Mahasthangarh Haat prices.',
      status: 'reviewed',
      isDemoSample: true,
    },
  ];

  notifications: NotificationAlert[] = [
    {
      id: 'notif-1',
      timestamp: '2026-11-27T06:00:00.000Z',
      district: 'Bogura',
      severity: 'advisory',
      titleBn: 'সকালের ঘন কুয়াশা ও আর্দ্রতা সতর্কতা (নমুনা)',
      titleEn: 'Morning Fog & High Humidity Advisory (Sample)',
      messageBn:
        'শিবগঞ্জ এলাকায় সকালের আর্দ্রতা ৮৬%+. আলু ও বোরো ধানের নিচের পাতা পর্যবেক্ষণ করুন।',
      messageEn:
        'Morning humidity above 86% in Shibganj sample profile. Inspect lower potato and rice leaves.',
      channel: 'in_app',
      isDemoSample: true,
    },
    {
      id: 'notif-2',
      timestamp: '2026-11-27T06:15:00.000Z',
      district: 'Sunamganj',
      severity: 'urgent',
      titleBn: 'হাওর অঞ্চল আগাম ফসল প্রস্তুতি নির্দেশিকা (নমুনা)',
      titleEn: 'Haor Early Harvest Preparedness Notice (Sample)',
      messageBn:
        'তাহিরপুর নমুনা প্রোফাইলে প্রাক-মৌসুমি বৃষ্টিপাত বৃদ্ধির প্রবণতা দেখা গেছে। ৮০% পাকলেই ধান কাটার প্রস্তুতি নিন।',
      messageEn:
        'Sample Tahirpur hydrological profile shows rising pre-monsoon showers. Prepare harvest at 80% maturity.',
      channel: 'sms_demo',
      isDemoSample: true,
    },
  ];

  managedUsers: ManagedUserRecord[] = [
    {
      id: 'usr-1',
      name: 'Abdul Karim & Rahima Khatun (Demo Household)',
      role: 'farmer',
      district: 'Bogura (Shibganj)',
      consentActive: true,
      accountType: 'demo_sample',
    },
    {
      id: 'usr-2',
      name: 'Nasrin Akter (Demo Women Farmer Group)',
      role: 'women_farmer',
      district: 'Cumilla (Chandina)',
      consentActive: true,
      accountType: 'demo_sample',
    },
    {
      id: 'usr-3',
      name: 'Md. Rafiqul Islam (Demo SAAO Extension Worker)',
      role: 'extension_worker',
      district: 'Sunamganj (Tahirpur)',
      consentActive: true,
      accountType: 'demo_sample',
    },
    {
      id: 'usr-4',
      name: 'Shibganj Krishak Samabaya (Demo Cooperative)',
      role: 'cooperative_admin',
      district: 'Bogura',
      consentActive: true,
      accountType: 'demo_sample',
    },
  ];

  // Admin credential state for live /admin route (in-memory claimed hash when ADMIN_PASSCODE is unset)
  claimedAdminHash: { salt: string; hash: string } | null = null;
  readonly sessionSigningSecret =
    process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

  getFarmer(mode: WorkspaceMode): FarmerProfile {
    return mode === 'demo' ? this.demoFarmer : this.liveFarmer;
  }

  setFarmer(mode: WorkspaceMode, next: FarmerProfile): void {
    if (mode === 'demo') {
      this.demoFarmer = next;
    } else {
      this.liveFarmer = next;
    }
  }

  resetLiveFarmer(): FarmerProfile {
    this.liveFarmer = createInitialLiveFarmer();
    return this.liveFarmer;
  }

  getTasks(mode: WorkspaceMode): WorkflowTask[] {
    return mode === 'demo' ? this.demoTasks : this.liveTasks;
  }

  setTasks(mode: WorkspaceMode, tasks: WorkflowTask[]): void {
    if (mode === 'demo') {
      this.demoTasks = tasks;
    } else {
      this.liveTasks = tasks;
    }
  }

  recordAudit(event: Omit<AuditEvent, 'id' | 'timestamp'>): AuditEvent {
    const created: AuditEvent = {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      ...event,
    };
    this.auditEvents.unshift(created);
    if (this.auditEvents.length > 200) {
      this.auditEvents.length = 200;
    }
    return created;
  }

  recordAgentExecution(entry: Omit<AgentExecutionLog, 'id' | 'timestamp'>): AgentExecutionLog {
    const created: AgentExecutionLog = {
      id: `exec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      ...entry,
    };
    this.agentExecutions.unshift(created);
    if (this.agentExecutions.length > 100) {
      this.agentExecutions.length = 100;
    }
    return created;
  }

  hashPasscode(passcode: string, salt = crypto.randomBytes(16).toString('hex')): { salt: string; hash: string } {
    const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
    return { salt, hash: derived };
  }

  verifyPasscode(passcode: string, salt: string, expectedHash: string): boolean {
    const derived = crypto.scryptSync(passcode, salt, 64);
    const expected = Buffer.from(expectedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }

  signAdminToken(actor: string): string {
    const payload = Buffer.from(
      JSON.stringify({
        actor,
        role: 'admin',
        exp: Date.now() + 1000 * 60 * 60 * 4,
      })
    ).toString('base64url');
    const sig = crypto
      .createHmac('sha256', this.sessionSigningSecret)
      .update(payload)
      .digest('base64url');
    return `${payload}.${sig}`;
  }

  verifyAdminToken(token: string): { actor: string; role: string } | null {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payload, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', this.sessionSigningSecret)
      .update(payload)
      .digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    try {
      const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
      if (!parsed.exp || Date.now() > parsed.exp) return null;
      return { actor: parsed.actor, role: parsed.role };
    } catch {
      return null;
    }
  }
}

export const store = new AppStore();

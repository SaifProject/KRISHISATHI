import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ShieldCheck, Layers, Database, FileText, Presentation } from 'lucide-react';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { useLang } from '../context/LangContext';

/* ---------- 1. /audit ---------- */
export function AuditPage() {
  const { t } = useLang();
  const [events, setEvents] = useState<
    { id: string; timestamp: string; actor: string; actorRole: string; action: string; resource: string; outcome: string; details: string; isDemoSample: boolean }[]
  >([]);

  useEffect(() => {
    fetch('/api/audit')
      .then((r) => r.json())
      .then((d) => setEvents(d.events || []))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#1B241E]">
      <PublicHeader />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="space-y-2">
          <h1 className="font-display text-3xl font-bold">{t('অডিট ও কার্যক্রম রেকর্ড (/audit)', 'Audit & Activity Records (/audit)')}</h1>
          <p className="text-sm text-[#57635A]">
            {t(
              'কৃষিসাথী এআই-তে প্রতিটি এআই অর্কেস্ট্রেশন, খামার স্মৃতি পরিবর্তন, সম্মতি হালনাগাদ এবং অ্যাডমিন অনুমোদন প্রকৃতভাবে সার্ভারে রেকর্ড হয়। প্রারম্ভিক বীজ (seed) রেকর্ডগুলো স্পষ্টভাবে চিহ্নিত।',
              'Every AI orchestration run, farm memory update, consent change, and admin authorization check is genuinely recorded on the server. Initial illustrative seed entries are explicitly labeled.'
            )}
          </p>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F2EC] border-b border-stone-200 text-[#57635A]">
                <tr>
                  <th className="py-3 px-4 font-medium">{t('সময় (UTC)', 'Timestamp')}</th>
                  <th className="py-3 px-4 font-medium">{t('অভিনেতা ও ভূমিকা', 'Actor & Role')}</th>
                  <th className="py-3 px-4 font-medium">{t('কার্যক্রম', 'Action')}</th>
                  <th className="py-3 px-4 font-medium">{t('রিসোর্স', 'Resource')}</th>
                  <th className="py-3 px-4 font-medium">{t('ফলাফল', 'Outcome')}</th>
                  <th className="py-3 px-4 font-medium">{t('বিবরণ', 'Details')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {events.map((ev) => (
                  <tr key={ev.id} className="hover:bg-[#FAF9F5]">
                    <td className="py-3 px-4 font-mono text-[#57635A] whitespace-nowrap">
                      {ev.timestamp.slice(0, 19).replace('T', ' ')}
                    </td>
                    <td className="py-3 px-4 font-medium">
                      {ev.actor} · {ev.actorRole}
                    </td>
                    <td className="py-3 px-4 font-mono">{ev.action}</td>
                    <td className="py-3 px-4 text-[#57635A]">{ev.resource}</td>
                    <td className={`py-3 px-4 font-semibold ${ev.outcome === 'success' ? 'text-[#15613B]' : 'text-red-700'}`}>
                      {ev.outcome}
                    </td>
                    <td className="py-3 px-4 text-[#57635A]">
                      {ev.details} {ev.isDemoSample ? '(Seed Sample)' : '(Live Event)'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

/* ---------- 2. /data ---------- */
export function DataGovernancePage() {
  const { t } = useLang();
  const schemas = [
    {
      table: 'farm_profiles',
      purpose: 'Consent-gated location (District/Upazila), land area in decimals, and soil profile.',
      retention: 'User-controlled; instant export (JSON) and immediate delete workflow.',
      owner: 'Individual Farmer',
    },
    {
      table: 'farm_crops & workflow_tasks',
      purpose: 'Plot crop varieties, growth stages, planting dates, and operational reminders.',
      retention: 'Retained only while consent_memory_storage = true.',
      owner: 'Individual Farmer',
    },
    {
      table: 'crop_diagnoses',
      purpose: 'Symptom descriptions, uncertainty tier, and model execution provenance (no raw unconsented image retention).',
      retention: 'Cleared immediately when farmer exercises Delete My Data.',
      owner: 'Individual Farmer',
    },
    {
      table: 'knowledge_articles',
      purpose: 'Categorized BRRI/BARI/DAE/SRDI guidance with explicit provenance tags (verified_guideline vs illustrative_demo).',
      retention: 'Versioned governance catalog.',
      owner: 'Platform Agronomy Editors',
    },
    {
      table: 'audit_events & ai_agent_executions',
      purpose: 'Accountability records of actor, timestamp, action, routed agents, and safety check results.',
      retention: '90-day governance retention (non-PII operational logs).',
      owner: 'System Governance',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#1B241E]">
      <PublicHeader />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#15613B]">
            <Database className="w-4 h-4" />
            <span>{t('ডেটা গভর্ন্যান্স ও ডেটা ডিকশনারি', 'Data Governance & Data Dictionary')}</span>
          </div>
          <h1 className="font-display text-3xl font-bold">
            {t('স্বচ্ছ স্কিমা, উৎস ও ডেটা মালিকানা নীতি', 'Schemas, Data Provenance, Retention & Ownership')}
          </h1>
          <p className="text-sm text-[#57635A]">
            {t(
              'কৃষিসাথী এআই ডেমো ডেটাসেট এবং বাস্তব ব্যবহারকারীর রেকর্ড সম্পূর্ণ আলাদা রাখে। কৃষকের ব্যক্তিগত খামার তথ্য কখনোই অন্য কৃষকের উত্তরে ব্যবহার করা হয় না।',
              'KRISHISATHI AI strictly isolates sample datasets from user workspace data. Farmer records are never cross-pollinated across accounts.'
            )}
          </p>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#F4F2EC] border-b border-stone-200 text-[#57635A]">
              <tr>
                <th className="py-3 px-4 font-semibold">Table / Entity</th>
                <th className="py-3 px-4 font-semibold">Purpose & Fields</th>
                <th className="py-3 px-4 font-semibold">Retention Policy</th>
                <th className="py-3 px-4 font-semibold">Ownership</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {schemas.map((s) => (
                <tr key={s.table}>
                  <td className="py-3.5 px-4 font-mono font-semibold text-[#15613B]">{s.table}</td>
                  <td className="py-3.5 px-4 text-[#1B241E]">{s.purpose}</td>
                  <td className="py-3.5 px-4 text-[#57635A]">{s.retention}</td>
                  <td className="py-3.5 px-4 text-[#1B241E] font-medium">{s.owner}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-2 text-sm">
          <h2 className="font-display text-lg font-bold">Sample Datasets & Provenance Labeling</h2>
          <p className="text-[#57635A]">
            1. <strong>Climate Series (`BANGLADESH_LOCATIONS`)</strong>: Illustrative 7-day temperature, rainfall, and humidity profiles modeled after Agro-Ecological Zones (AEZ-3, AEZ-4, AEZ-13, AEZ-19, AEZ-21). Never presented as live forecasts.<br />
            2. <strong>Market Dataset (`SAMPLE_MARKET_PRICES`)</strong>: Illustrative BDT/kg wholesale and retail benchmarks structured after Department of Agricultural Marketing (DAM) categories.<br />
            3. <strong>PostgreSQL DDL (`db/schema.sql`)</strong>: Reproducible schema with foreign keys, indexes, and Row-Level Security (`farmer_own_profile`, `farmer_own_crops`, `farmer_own_tasks`).
          </p>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

/* ---------- 3. /security ---------- */
export function SecurityPage() {
  const { t } = useLang();
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#1B241E]">
      <PublicHeader />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#15613B]">
            <ShieldCheck className="w-4 h-4" />
            <span>{t('নিরাপত্তা, গোপনীয়তা ও দায়িত্বশীল এআই', 'Security, Privacy & Responsible AI')}</span>
          </div>
          <h1 className="font-display text-3xl font-bold">
            {t('সুরক্ষা স্থাপত্য ও সৎ সীমাবদ্ধতা বিবরণী', 'Implemented Safeguards & Honest Remaining Limitations')}
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-[#15613B]">Implemented Protections</h2>
            <ul className="text-sm text-[#1B241E] space-y-2 list-disc list-inside">
              <li><strong>Server-Only AI Secrets</strong>: `GEMINI_API_KEY` is accessed strictly inside Express (`server/agents.ts`) and never sent to client bundles.</li>
              <li><strong>Role-Based Admin Authorization</strong>: Live `/admin` mutations verify HMAC-signed Bearer tokens backed by `ADMIN_PASSCODE` or scrypt-hashed first-run credentials.</li>
              <li><strong>Strict Image Upload Validation</strong>: Crop Doctor checks MIME allowlist (`image/jpeg`, `image/png`, `image/webp`) and enforces a 4 MB byte limit on the server.</li>
              <li><strong>Prompt-Injection Sanitization</strong>: `sanitizeRetrievedText()` strips instruction-override patterns and script tags from retrieved documents before LLM synthesis.</li>
              <li><strong>Agronomic Safety Guardrails</strong>: Blocks banned pesticides (e.g., Carbofuran/Furadan), rejects unsafe chemical mixing, and attaches non-diagnostic disclaimers + 16123/SAAO escalation.</li>
              <li><strong>Data Minimization & Rights</strong>: No NID or financial account storage; consent toggle, JSON export, and deletion endpoints active.</li>
            </ul>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-amber-800">Honest Limitations & Roadmap</h2>
            <ul className="text-sm text-[#57635A] space-y-2 list-disc list-inside">
              <li><strong>Demo Persistence Scope</strong>: When `DATABASE_URL` is unconfigured, workspace records persist in server process memory (resets on container restart). Production deployment connects `db/schema.sql` to PostgreSQL/Supabase with RLS.</li>
              <li><strong>External Data Connectors</strong>: Live BMD weather, BWDB/FFWC flood telemetry, and DAM daily price APIs are not connected in this standalone build; sample datasets are labeled transparently.</li>
              <li><strong>No Fabricated Certifications</strong>: KRISHISATHI AI makes zero claims of ISO, SOC2, or official Bangladesh government endorsement.</li>
              <li><strong>SMS Gateway</strong>: Telecom SMS delivery is demonstrated via an interactive simulator rather than a live telco short-code integration.</li>
            </ul>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

/* ---------- 4. /architecture ---------- */
export function ArchitecturePage() {
  const { t } = useLang();
  const layers = [
    {
      name: '1. Presentation Layer (React 19 + TypeScript + Tailwind v4)',
      detail: 'Bilingual Bangla/English UI with Noto Sans Bengali, Recharts analytics, and clean separation of /demo-user, /app, /demo-admin, and /admin.',
    },
    {
      name: '2. Backend API & Auth Layer (Express + tsx)',
      detail: 'Validates inputs, enforces 4MB JPEG/PNG/WEBP upload policies, isolates demo vs live state, and verifies scrypt/HMAC Bearer admin tokens.',
    },
    {
      name: '3. Central AI Orchestrator & Model Adapter (server/agents.ts)',
      detail: 'Routes requests across 8 specialized agents. Uses @google/genai (gemini-4-hydrogen) with 18s timeout when GEMINI_API_KEY is present, or explicitly switches to DeterministicDemoAdapter.',
    },
    {
      name: '4. RAG Knowledge Service & Sanitizer (src/lib/knowledge.ts)',
      detail: 'Keyword + metadata ranking across 10 Bangladesh agriculture categories with provenance classification and prompt-injection filtering.',
    },
    {
      name: '5. Persistent Memory & Audit Observability (server/store.ts & db/schema.sql)',
      detail: 'Consent-gated farm profiles, JSON export, deletion workflow, and server-recorded audit trail.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#1B241E]">
      <PublicHeader />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#15613B]">
            <Layers className="w-4 h-4" />
            <span>{t('সিস্টেম আর্কিটেকচার', 'Technical Architecture')}</span>
          </div>
          <h1 className="font-display text-3xl font-bold">
            {t('মডুলার এআই-নেটিভ আর্কিটেকচার ও এজেন্ট অর্কেস্ট্রেশন', 'Modular AI-Native Architecture & Multi-Agent Flow')}
          </h1>
        </div>

        <div className="space-y-4">
          {layers.map((layer) => (
            <div key={layer.name} className="bg-white border border-stone-200 rounded-xl p-5 space-y-1.5">
              <h2 className="font-display text-base font-bold text-[#15613B]">{layer.name}</h2>
              <p className="text-sm text-[#57635A]">{layer.detail}</p>
            </div>
          ))}
        </div>

        <div className="bg-[#F4F2EC] border border-stone-200 rounded-xl p-6 space-y-3">
          <h2 className="font-display text-lg font-bold">Request Flow: Farmer Query → Verified Action</h2>
          <p className="font-mono text-xs text-[#1B241E] leading-relaxed">
            Farmer Query (Bangla/English + Optional Photo) → Express Input & MIME Validator → Intent Router (Selects relevant subset of 8 Agents) → Knowledge Research Agent (RAG + Injection Filter) → Model Adapter (Live Gemini 4 Hydrogen OR Transparent Deterministic Demo Engine) → Safety & Verification Agent (Banned Chemical Filter + Uncertainty + 16123 Escalation) → Follow-up Agent (Creates Workflow Task) → Server Audit Log.
          </p>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

/* ---------- 5. /presentation ---------- */
export function PresentationPage() {
  const { t } = useLang();
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#1B241E]">
      <PublicHeader />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#15613B]">
            <FileText className="w-4 h-4" />
            <span>{t('প্রোডাক্ট প্রেজেন্টেশন', 'Product Presentation')}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            KRISHISATHI AI — {t('বাংলাদেশের বাংলা-প্রধান কৃষি বুদ্ধিমত্তা', "Bangladesh's Agricultural Intelligence OS")}
          </h1>
          <p className="text-base text-[#57635A]">
            {t(
              'সমস্যা, সমাধান, লক্ষ্য ব্যবহারকারী, প্রযুক্তি, প্রভাব এবং রোডম্যাপের পূর্ণাঙ্গ বিবরণ।',
              'A structured executive overview of the problem, multi-agent solution, users, responsible architecture, and roadmap.'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-2">
            <h2 className="font-display text-lg font-bold text-[#15613B]">01. The Problem</h2>
            <p className="text-sm text-[#57635A] leading-relaxed">
              Over 16 million smallholder farm households in Bangladesh face fragmented advisory channels, late fungal/pest detection (such as Boro rice blast and potato late blight), sudden Haor flash-flood risks, high irrigation/urea costs, and opaque market margins—while most digital tools are English-only and disconnected from bigha/maund economics.
            </p>
          </section>
          <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-2">
            <h2 className="font-display text-lg font-bold text-[#15613B]">02. The Solution</h2>
            <p className="text-sm text-[#57635A] leading-relaxed">
              KRISHISATHI AI unifies an 8-agent Bangla/English orchestrator, safe crop symptom screening, AEZ-aware climate readiness checklists, BDT/bigha farm economics, market net-proceeds comparison, and consent-based farm memory in one zero-friction operating system.
            </p>
          </section>
          <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-2">
            <h2 className="font-display text-lg font-bold text-[#15613B]">03. Primary Users</h2>
            <p className="text-sm text-[#57635A] leading-relaxed">
              Smallholder rice & vegetable farmers, women farmers managing diversified plots, Sub-Assistant Agricultural Officers (SAAOs), agricultural cooperatives, researchers, and NGO/development program coordinators.
            </p>
          </section>
          <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-2">
            <h2 className="font-display text-lg font-bold text-[#15613B]">04. Technology & Impact Roadmap</h2>
            <p className="text-sm text-[#57635A] leading-relaxed">
              Phase 1 (Current): Full-stack Bangla/English OS with Gemini server adapter + deterministic fallback, RAG safety, and auditability. Phase 2: Live BMD/FFWC/DAM API connectors and PostgreSQL RLS persistence. Phase 3: Cooperative rollout and South Asia regional localization.
            </p>
          </section>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/pitchdeck" className="px-5 py-2.5 bg-[#15613B] text-white text-sm font-medium rounded-lg">
            {t('১০-স্লাইড পিচ ডেক দেখুন', 'Open 10-Slide Pitch Deck')}
          </Link>
          <Link to="/demo-user" className="px-5 py-2.5 bg-white border border-stone-300 text-sm font-medium rounded-lg">
            {t('লাইভ কৃষক ডেমো', 'Launch Farmer Demo')}
          </Link>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

/* ---------- 6. /pitchdeck (10-Slide Competition Pitch Deck) ---------- */
const PITCH_SLIDES = [
  {
    num: '01 / 10',
    title: 'The Problem: Fragmented Decisions Cost Smallholders Harvest & Margin',
    subtitle: 'Why Bangladesh farmers lose 15–30% of potential net income each season',
    bullets: [
      'Delayed recognition of Rice Blast and Potato Late Blight leads to panic spraying or crop loss.',
      'Excess Urea and unscheduled pump irrigation inflate cultivation costs per bigha.',
      'Climate hazards (Haor flash floods, coastal salinity) arrive as generic alerts without plot-level actions.',
      'English-only tools exclude smallholder and women farmers from actionable intelligence.',
    ],
  },
  {
    num: '02 / 10',
    title: 'The Bangladesh Opportunity',
    subtitle: '16M+ smallholder households adopting mobile connectivity across 64 districts',
    bullets: [
      'Agriculture employs ~45% of rural livelihoods with high smartphone penetration among youth & cooperatives.',
      'Bangla-first voice/text + Bigha/Decimal/Maund native units unlock instant comprehension.',
      'Proven practices like AWD irrigation and Leaf Color Chart (LCC) have huge untapped adoption upside.',
      'Expandable across West Bengal, Assam, Bihar, and South Asian deltaic agriculture.',
    ],
  },
  {
    num: '03 / 10',
    title: 'The Product: KRISHISATHI AI Operating System',
    subtitle: 'Not a generic chatbot—a full seasonal decision workspace',
    bullets: [
      'AI Farm Dashboard linking crops, growth stages, climate risks, market prices, and tasks.',
      'Safe AI Crop Doctor with photo/symptom screening and SAAO / 16123 escalation.',
      'Farm Economics planner calculating BDT break-even prices per kg and per maund.',
      'Consent-based Farm Memory with one-click JSON export and permanent data deletion.',
    ],
  },
  {
    num: '04 / 10',
    title: 'The 8-Agent AI Architecture',
    subtitle: 'Specialized, auditable intelligence with a replaceable Model Adapter',
    bullets: [
      'Central Orchestrator routes requests across Farm Advisor, Crop Doctor, Climate, Market, and Farm Finance Agents.',
      'Knowledge Research Agent retrieves BRRI/BARI/DAE context with prompt-injection sanitization.',
      'Safety & Verification Agent enforces banned-chemical filtering (no Carbofuran) and honest uncertainty.',
      'Follow-up Agent converts recommendations directly into farmer workflow reminders.',
    ],
  },
  {
    num: '05 / 10',
    title: 'Live Product Demonstration',
    subtitle: 'Zero-login public demos ready for immediate judge inspection',
    bullets: [
      '/demo-user: Bogura smallholder household (2.5 bigha Boro Rice & Potato) with 1-click sample leaf diagnosis.',
      '/app: Live personal farmer workspace with consent controls and real-time multi-agent orchestration.',
      '/demo-admin & /admin: Governance console with AI execution logs, knowledge editing, and audit trail.',
      'Works seamlessly with live Gemini AI when configured or transparent Deterministic Demo Engine offline.',
    ],
  },
  {
    num: '06 / 10',
    title: 'Differentiation & Responsible AI Moat',
    subtitle: 'Built for trust, safety, and institutional credibility',
    bullets: [
      'Honest Provenance: Explicitly separates live AI vs demo engine and verified guidelines vs sample datasets.',
      'Never fabricates live weather forecasts, market quotes, or government endorsements.',
      'Bangla-first design with Bengali numerals (৳, বিঘা, মণ) and Noto Sans Bengali typography.',
      'Full technical transparency via public /architecture, /data, /security, and /audit routes.',
    ],
  },
  {
    num: '07 / 10',
    title: 'Sustainable Business Model',
    subtitle: 'Essential farmer safety is permanently free',
    bullets: [
      'Free Core Tier: Bangla AI advisory, disaster/climate safety alerts, Crop Doctor, and budget tools.',
      'Cooperative Subscriptions: Shared plot monitoring, collective input & transport optimization.',
      'Institutional & NGO Dashboards: Consent-governed anonymized regional insights.',
      'Ethical Partnerships: Verified soil-testing labs and fair-price market aggregators.',
    ],
  },
  {
    num: '08 / 10',
    title: 'Impact Measurement Framework',
    subtitle: 'Distinguishing real measured telemetry from illustrative targets',
    bullets: [
      'Tracked Metrics: Crop assessments logged, workflow recommendations completed, and cultivation costs tracked.',
      'Economic Indicator: Reduction in unnecessary Urea/irrigation spend via AWD & LCC adoption.',
      'Inclusion Indicator: Percentage of Bangla-language sessions and women farmer cooperative participation.',
      'Auditability: Every metric traces back to server-recorded events rather than vanity counters.',
    ],
  },
  {
    num: '09 / 10',
    title: 'Bangladesh to South Asia Expansion Strategy',
    subtitle: 'AEZ-by-AEZ rollout starting with high-impact agricultural belts',
    bullets: [
      'Wave 1: Bogura & Rangpur (Boro Rice, Potato, Maize) + Sunamganj Haor (Flash-flood preparedness).',
      'Wave 2: Coastal Khulna & Barishal (Salinity-tolerant rice and Sorjan vegetable beds).',
      'Wave 3: Agricultural cooperative & SAAO extension worker network scaling nationwide.',
      'Wave 4: Cross-border localization for South Asian rice-vegetable smallholders.',
    ],
  },
  {
    num: '10 / 10',
    title: 'Roadmap & Long-Term Vision',
    subtitle: 'From seasonal companion to climate-resilient rural infrastructure',
    bullets: [
      'Q1–Q2: Connect live PostgreSQL/Supabase RLS persistence (db/schema.sql) and real BMD/DAM/FFWC APIs.',
      'Q3: Offline-first PWA synchronization and Bangla voice-note input for low-literacy accessibility.',
      'Q4: Cooperative bulk input purchasing and harvest aggregation workflows.',
      'Vision: Every smallholder farmer in Bangladesh makes climate-safe, profitable decisions in their own language.',
    ],
  },
];

export function PitchDeckPage() {
  const [slideIdx, setSlideIdx] = useState(0);
  const slide = PITCH_SLIDES[slideIdx];

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowRight') setSlideIdx((i) => Math.min(PITCH_SLIDES.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setSlideIdx((i) => Math.max(0, i - 1));
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#1B241E]">
      <PublicHeader />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#15613B]">
            <Presentation className="w-4 h-4" />
            <span>KRISHISATHI AI · Competition & Investor Pitch Deck</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
              disabled={slideIdx === 0}
              className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white disabled:opacity-40 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>
            <span className="text-xs font-mono px-2 tabular-nums">{slide.num}</span>
            <button
              type="button"
              onClick={() => setSlideIdx((i) => Math.min(PITCH_SLIDES.length - 1, i + 1))}
              disabled={slideIdx === PITCH_SLIDES.length - 1}
              className="px-3 py-1.5 rounded-lg bg-[#15613B] text-white disabled:opacity-40 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Active Slide Canvas */}
        <section className="bg-white border border-stone-200 rounded-2xl p-8 sm:p-12 min-h-[380px] flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <div className="text-xs font-mono font-semibold text-[#15613B]">SLIDE {slide.num}</div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#1B241E] text-balance">
              {slide.title}
            </h1>
            <p className="text-base text-[#57635A]">{slide.subtitle}</p>
            <ul className="pt-4 space-y-3 text-sm sm:text-base text-[#1B241E]">
              {slide.bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="font-mono text-xs text-[#15613B] font-bold mt-1">0{i + 1}.</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-6 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3 text-xs text-[#57635A]">
            <span>KRISHISATHI AI · Bangladesh Agricultural Intelligence OS</span>
            <div className="flex gap-3">
              <Link to="/demo-user" className="text-[#15613B] font-medium hover:underline">Farmer Demo (/demo-user)</Link>
              <Link to="/demo-admin" className="text-[#15613B] font-medium hover:underline">Admin Demo (/demo-admin)</Link>
            </div>
          </div>
        </section>

        {/* Slide Index Jump Bar */}
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
          {PITCH_SLIDES.map((s, idx) => (
            <button
              key={s.num}
              type="button"
              onClick={() => setSlideIdx(idx)}
              className={`py-2 rounded-lg text-xs font-mono border cursor-pointer transition-colors ${
                idx === slideIdx
                  ? 'bg-[#15613B] text-white border-[#15613B]'
                  : 'bg-white text-[#57635A] border-stone-200 hover:bg-stone-50'
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

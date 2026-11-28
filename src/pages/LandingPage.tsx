import { Link } from 'react-router-dom';
import { ArrowRight, Bot, Stethoscope, CloudRain, TrendingUp, Calculator, ShieldCheck } from 'lucide-react';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { useLang } from '../context/LangContext';
import { UI_COPY, formatNum } from '../lib/i18n';

export function LandingPage() {
  const { lang, t } = useLang();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#1B241E]">
      <PublicHeader />

      <main className="flex-1">
        {/* 1. Hero Section — Balanced 2-Column Split + Full-Width Proof Strip Below */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold text-[#15613B]">
                {t(UI_COPY.hero.kicker.bn, UI_COPY.hero.kicker.en)}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-bold leading-[1.15] tracking-tight text-[#1B241E] text-balance">
                {t(UI_COPY.hero.headline.bn, UI_COPY.hero.headline.en)}
              </h1>
              <p className="text-base text-[#57635A] leading-relaxed max-w-xl">
                {t(UI_COPY.hero.subheadline.bn, UI_COPY.hero.subheadline.en)}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  to="/demo-user"
                  className="px-6 py-3 bg-[#15613B] hover:bg-[#0F4C2D] text-white text-sm font-medium rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  {t(UI_COPY.hero.primaryCta.bn, UI_COPY.hero.primaryCta.en)}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/app"
                  className="px-5 py-3 bg-white hover:bg-stone-50 text-[#1B241E] border border-stone-300 text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
                >
                  {t(UI_COPY.hero.secondaryCta.bn, UI_COPY.hero.secondaryCta.en)}
                </Link>
              </div>

              <p className="text-xs text-[#57635A]">
                {t(
                  'নিবন্ধন ছাড়াই কৃষক ডেমো ও অ্যাডমিন ডেমো পরীক্ষা করুন · বাংলা ও ইংরেজি সমর্থিত',
                  'No login or payment required for public Farmer & Admin demos · Native Bangla & English'
                )}
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-stone-200 bg-stone-200">
                <img
                  src="/src/assets/images/hero_bangladesh_paddy_1795837728791.jpg"
                  alt={t(
                    'বাংলাদেশের সবুজ বোরো ধান ক্ষেত ও কৃষক',
                    'Irrigated green Boro rice paddy fields in Bangladesh at golden hour'
                  )}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 text-white">
                  <div className="text-xs font-medium text-emerald-200">
                    {t('বগুড়া · সুনামগঞ্জ · রংপুর · খুলনা · কুমিল্লা', 'Bogura · Sunamganj · Rangpur · Khulna · Cumilla')}
                  </div>
                  <div className="text-sm font-semibold mt-1">
                    {t(
                      'বিঘা/শতাংশ, টাকা (৳) ও মৌসুমি পঞ্জিকা অনুযায়ী স্থানীয় কৃষি বুদ্ধিমত্তা',
                      'Built around Bigha/Decimal plots, BDT economics, and Bangladesh agro-ecological zones'
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Illustrative Impact Strip (Explicitly Labeled) */}
          <div className="mt-10 pt-8 border-t border-stone-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57635A]">
              <span className="font-semibold text-[#1B241E]">
                {t('প্ল্যাটফর্ম সক্ষমতা ও দৃষ্টান্তমূলক লক্ষ্যমাত্রা', 'Platform Capabilities & Illustrative Impact Targets')}
              </span>
              <span>
                {t(
                  '* কৃষক-সংখ্যা ও সাশ্রয় সূচকগুলো দৃষ্টান্তমূলক ডেমো মেট্রিক; রিয়েল-টাইম জরিপ হিসেবে নয়।',
                  '* Impact counters represent illustrative demonstration targets, distinct from live production telemetry.'
                )}
              </span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
              <div className="bg-white border border-stone-200 rounded-xl p-5">
                <div className="text-2xl font-bold text-[#15613B]">{formatNum('8', lang)}</div>
                <div className="text-sm font-semibold text-[#1B241E] mt-1">
                  {t('বিশেষায়িত এআই এজেন্ট', 'Specialized AI Agents')}
                </div>
                <div className="text-xs text-[#57635A] mt-0.5">
                  {t('কার্যকর সিস্টেম আর্কিটেকচার', 'Implemented multi-agent orchestrator')}
                </div>
              </div>
              <div className="bg-white border border-stone-200 rounded-xl p-5">
                <div className="text-2xl font-bold text-[#15613B]">{formatNum('10', lang)}</div>
                <div className="text-sm font-semibold text-[#1B241E] mt-1">
                  {t('কৃষি জ্ঞানভান্ডার বিভাগ', 'Knowledge Categories')}
                </div>
                <div className="text-xs text-[#57635A] mt-0.5">
                  {t('BRRI/BARI/DAE নমুনা রেফারেন্সসহ', 'With citation & injection defense')}
                </div>
              </div>
              <div className="bg-white border border-stone-200 rounded-xl p-5">
                <div className="text-2xl font-bold text-[#1B241E]">{formatNum('1,240', lang)}*</div>
                <div className="text-sm font-semibold text-[#1B241E] mt-1">
                  {t('দৃষ্টান্তমূলক কৃষক পাইলট লক্ষ্য', 'Illustrative Pilot Reach')}
                </div>
                <div className="text-xs text-[#57635A] mt-0.5">
                  {t('নমুনা সমবায় ডেমো লক্ষ্যমাত্রা', 'Illustrative cooperative simulation')}
                </div>
              </div>
              <div className="bg-white border border-stone-200 rounded-xl p-5">
                <div className="text-2xl font-bold text-[#1B241E]">
                  {lang === 'bn' ? '১৫-২২%' : '15–22%'}*
                </div>
                <div className="text-sm font-semibold text-[#1B241E] mt-1">
                  {t('সম্ভাব্য সেচ ও সার সাশ্রয়', 'Illustrative Input Savings')}
                </div>
                <div className="text-xs text-[#57635A] mt-0.5">
                  {t('AWD সেচ ও LCC সার নির্দেশিকা ভিত্তিক', 'Based on AWD & LCC sample models')}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Core Modules Bento Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="max-w-2xl mb-8 space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1B241E] text-balance">
              {t('০১. সমন্বিত কৃষি অপারেটিং সিস্টেম', '01. End-to-End Agricultural Operating Modules')}
            </h2>
            <p className="text-sm text-[#57635A]">
              {t(
                'সাজানো গ্রাফ নয়—প্রতিটি মডিউল বাস্তবসম্মত গণনা, নিরাপদ রোগ স্ক্রিনিং এবং বাংলাদেশ-কেন্দ্রিক কর্মপ্রবাহের মাধ্যমে কাজ করে।',
                'Not decorative widgets—every module executes real Bangladesh-specific calculations, multi-agent routing, and transparent workflows.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Wide Marquee Card */}
            <div className="md:col-span-2 bg-white border border-stone-200 rounded-2xl p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#15613B]">
                  <Bot className="w-4 h-4" />
                  <span>{t('মাল্টি-এজেন্ট এআই অর্কেস্ট্রেশন', 'Multi-Agent AI Orchestration')}</span>
                </div>
                <h3 className="font-display text-xl font-bold text-[#1B241E]">
                  {t('৮টি বিশেষায়িত এজেন্ট + নিরাপত্তা ও অনিশ্চয়তা যাচাই', '8 Specialized Agents with Safety & Uncertainty Guardrails')}
                </h3>
                <p className="text-sm text-[#57635A] leading-relaxed">
                  {t(
                    'ফার্ম অ্যাডভাইজর, ক্রপ ডক্টর, জলবায়ু, বাজার, খামার অর্থনীতি, জ্ঞান গবেষণা, নিরাপত্তা যাচাই ও ফলো-আপ এজেন্ট একত্রে বাংলা ও ইংরেজিতে ধাপে ধাপে পরামর্শ দেয়।',
                    'Farm Advisor, Crop Doctor, Climate, Market, Farm Finance, Knowledge Research, Safety & Verification, and Follow-up Agents collaborate with explicit model transparency.'
                  )}
                </p>
              </div>
              <div className="pt-2">
                <Link to="/demo-user" className="text-sm font-medium text-[#15613B] hover:underline inline-flex items-center gap-1">
                  {t('কৃষক ডেমোতে পরীক্ষা করুন', 'Test Multi-Agent Orchestrator')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Crop Doctor Card */}
            <div className="bg-white border border-stone-200 rounded-2xl p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#15613B]">
                  <Stethoscope className="w-4 h-4" />
                  <span>{t('নিরাপদ ক্রপ ডক্টর', 'Safe AI Crop Doctor')}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#1B241E]">
                  {t('ছবি ও লক্ষণ ভিত্তিক স্ক্রিনিং', 'Photo & Symptom Screening')}
                </h3>
                <p className="text-sm text-[#57635A]">
                  {t(
                    'ধানের ব্লাস্ট ও আলুর মড়ক নমুনাসহ অনিশ্চয়তা প্রকাশ, নিষিদ্ধ বিষ ফিল্টার এবং SAAO রেফারেল।',
                    'Includes Rice Blast & Potato Blight samples, uncertainty ratings, banned chemical blocks, and SAAO escalation.'
                  )}
                </p>
              </div>
              <Link to="/demo-user" className="text-xs font-medium text-[#15613B] hover:underline">
                {t('নমুনা রোগ নির্ণয় দেখুন →', 'Try Sample Screening →')}
              </Link>
            </div>

            {/* Climate Card */}
            <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#15613B]">
                <CloudRain className="w-4 h-4" />
                <span>{t('আবহাওয়া ও বন্যা প্রস্তুতি', 'Climate & Flood Readiness')}</span>
              </div>
              <h3 className="font-display text-lg font-bold text-[#1B241E]">
                {t('উপজেলা ভিত্তিক ঝুঁকি ও করণীয়', 'Upazila-Level Action Checklists')}
              </h3>
              <p className="text-sm text-[#57635A]">
                {t(
                  'হাওর ও উপকূলীয় অঞ্চলের ঝুঁকি সতর্কতা কৃষকের সহজ করণীয় চেকলিস্টে রূপান্তর করে।',
                  'Translates Haor flash-flood and coastal salinity profiles into practical farmer checklists with clear sample labels.'
                )}
              </p>
            </div>

            {/* Market Card */}
            <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#15613B]">
                <TrendingUp className="w-4 h-4" />
                <span>{t('স্মার্ট বাজার বুদ্ধিমত্তা', 'Smart Market Intelligence')}</span>
              </div>
              <h3 className="font-display text-lg font-bold text-[#1B241E]">
                {t('পরিবহন ব্যয় বাদে নিট লাভ তুলনা', 'Net Selling Scenario Comparison')}
              </h3>
              <p className="text-sm text-[#57635A]">
                {t(
                  'স্থানীয় হাট বনাম জেলা পাইকারি বাজারের মূল্য ও মণ প্রতি পরিবহন ব্যয় বিশ্লেষণ।',
                  'Compares local haat vs wholesale prices net of transport and handling using transparent sample datasets.'
                )}
              </p>
            </div>

            {/* Economics & Memory Card */}
            <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#15613B]">
                <Calculator className="w-4 h-4" />
                <span>{t('খামার অর্থনীতি ও স্মৃতি', 'Economics & Consent Memory')}</span>
              </div>
              <h3 className="font-display text-lg font-bold text-[#1B241E]">
                {t('বিঘা-টাকা হিসাব ও ডেটা নিয়ন্ত্রণ', 'Bigha-BDT Budgets & Data Rights')}
              </h3>
              <p className="text-sm text-[#57635A]">
                {t(
                  '১ বিঘা = ৩৩ শতাংশ রূপান্তর, ব্রেক-ইভেন দর এবং JSON এক্সপোর্ট ও মুছে ফেলার পূর্ণ অধিকার।',
                  'Instant bigha/decimal/maund conversions, break-even pricing, plus full consent, JSON export, and deletion.'
                )}
              </p>
            </div>
          </div>
        </section>

        {/* 3. Primary Users & Field Grounding */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-stone-200">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1B241E] text-balance">
                {t('০২. বাংলাদেশের গ্রামীণ কৃষি বাস্তবতার জন্য নির্মিত', '02. Built for Farmers, Women Growers & Extension Teams')}
              </h2>
              <p className="text-sm text-[#57635A] leading-relaxed">
                {t(
                  'ক্ষুদ্র কৃষক, নারী কৃষক, উপ-সহকারী কৃষি কর্মকর্তা (SAAO), সমবায় সমিতি এবং কৃষি গবেষকদের দৈনন্দিন সিদ্ধান্ত সহজ করতে সহজ বাংলা ভাষা, কম ডেটা-বান্ধব লেআউট ও স্বচ্ছ তথ্য ব্যবস্থা।',
                  'Designed for smallholders, women farmers managing homestead & field plots, SAAO extension workers, and agricultural cooperatives across Bangladesh.'
                )}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/presentation"
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-stone-300 bg-white hover:bg-stone-50"
                >
                  {t('প্রোডাক্ট প্রেজেন্টেশন', 'Product Presentation')}
                </Link>
                <Link
                  to="/pitchdeck"
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-stone-300 bg-white hover:bg-stone-50"
                >
                  {t('১০-স্লাইড পিচ ডেক', '10-Slide Pitch Deck')}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
                <img
                  src="/src/assets/images/farmer_portrait_rahima_1795837730199.jpg"
                  alt={t('সবজি ক্ষেতে নারী কৃষক রহিমা খাতুন (প্রতীকী)', 'Illustrative portrait of a Bangladeshi woman vegetable farmer')}
                  referrerPolicy="no-referrer"
                  className="w-full h-56 object-cover"
                />
                <div className="p-5 space-y-1.5">
                  <div className="text-xs text-[#57635A]">{t('নারী কৃষক প্রোফাইল (ডেমো)', 'Women Farmer Persona (Illustrative)')}</div>
                  <h3 className="font-semibold text-base text-[#1B241E]">
                    {t('রহিমা খাতুন · সবজি ও বসতবাড়ি চাষ', 'Rahima Khatun · Homestead & Vegetable Plots')}
                  </h3>
                  <p className="text-xs text-[#57635A]">
                    {t(
                      'সহজ বাংলায় রোগ প্রতিরোধ, বাজারদর তুলনা ও দৈনিক কাজের রিমাইন্ডার ব্যবহার করেন।',
                      'Uses Bangla symptom screening, market net-price comparison, and workflow reminders.'
                    )}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
                <img
                  src="/src/assets/images/farmer_portrait_karim_1795837730080.jpg"
                  alt={t('ধান ক্ষেতে কৃষক আব্দুল করিম (প্রতীকী)', 'Illustrative portrait of a Bangladeshi smallholder rice farmer')}
                  referrerPolicy="no-referrer"
                  className="w-full h-56 object-cover"
                />
                <div className="p-5 space-y-1.5">
                  <div className="text-xs text-[#57635A]">{t('ক্ষুদ্র ধান চাষি প্রোফাইল (ডেমো)', 'Smallholder Rice Persona (Illustrative)')}</div>
                  <h3 className="font-semibold text-base text-[#1B241E]">
                    {t('আব্দুল করিম · ২.৫ বিঘা বোরো ও আলু', 'Abdul Karim · 2.5 Bigha Boro & Potato')}
                  </h3>
                  <p className="text-xs text-[#57635A]">
                    {t(
                      'AWD সেচ, বিঘা-হিসাবে উৎপাদন খরচ এবং ব্রেক-ইভেন মূল্য পরিকল্পনা পরিচালনা করেন।',
                      'Tracks AWD irrigation, bigha input costs, and break-even selling thresholds.'
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Sustainable Business Model & Ethics */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-stone-200">
          <div className="max-w-2xl mb-8 space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1B241E]">
              {t('০৩. টেকসই ও নৈতিক ব্যবসায়িক মডেল', '03. Sustainable & Ethical Business Model')}
            </h2>
            <p className="text-sm text-[#57635A]">
              {t(
                'জরুরি দুর্যোগ ও নিরাপত্তা সতর্কতা সব কৃষকের জন্য চিরতরে বিনামূল্যে—কখনোই পেমেন্টের শর্তে সীমাবদ্ধ নয়।',
                'Essential safety and disaster alerts are permanently free for every farmer and are never gated behind paid plans.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-3">
              <div className="text-xs font-semibold text-[#15613B]">{t('স্তর ১ · ক্ষুদ্র কৃষক', 'Tier 1 · Smallholder Farmers')}</div>
              <h3 className="font-display text-xl font-bold text-[#1B241E]">{t('চিরতরে বিনামূল্যে', 'Free Essential Access')}</h3>
              <p className="text-sm text-[#57635A]">
                {t(
                  'বাংলা কৃষি এআই, জরুরি জলবায়ু সতর্কতা, ক্রপ ডক্টর স্ক্রিনিং, বিঘা বাজেট ক্যালকুলেটর ও জ্ঞানভান্ডার।',
                  'Bangla AI guidance, all safety/disaster alerts, crop symptom screening, bigha budget calculator, and knowledge base.'
                )}
              </p>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-3">
              <div className="text-xs font-semibold text-[#15613B]">{t('স্তর ২ · সমবায় ও কৃষি উদ্যোক্তা', 'Tier 2 · Cooperatives & Aggregators')}</div>
              <h3 className="font-display text-xl font-bold text-[#1B241E]">{t('সমবায় সাবস্ক্রিপশন', 'Cooperative Workspace')}</h3>
              <p className="text-sm text-[#57635A]">
                {t(
                  'যৌথ ফসল পরিকল্পনা, সমন্বিত বাজার পরিবহন হিসাব, এবং ঐচ্ছিক প্রিমিয়াম খামার বিশ্লেষণ সুবিধা।',
                  'Multi-farm aggregation, collective market logistics planning, and optional premium intelligence tools.'
                )}
              </p>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-3">
              <div className="text-xs font-semibold text-[#15613B]">{t('স্তর ৩ · উন্নয়ন ও গবেষণা সংস্থা', 'Tier 3 · Institutions & NGOs')}</div>
              <h3 className="font-display text-xl font-bold text-[#1B241E]">{t('ইনস্টিটিউশনাল ড্যাশবোর্ড', 'Institutional Governance')}</h3>
              <p className="text-sm text-[#57635A]">
                {t(
                  'সম্মতিভিত্তিক ও পরিচয়-গোপনকৃত আঞ্চলিক কৃষি প্রবণতা ড্যাশবোর্ড এবং নৈতিক অংশীদারিত্ব।',
                  'Consent-governed anonymized regional insights, auditability, and ethical agricultural service partnerships.'
                )}
              </p>
            </div>
          </div>

          {/* Public Governance & Documentation Quick Access */}
          <div className="mt-8 bg-[#F4F2EC] border border-stone-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#15613B] shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-[#1B241E]">
                <span className="font-semibold">
                  {t('দায়িত্বশীল এআই ও স্বচ্ছ গভর্ন্যান্স: ', 'Responsible AI & Open Governance: ')}
                </span>
                {t(
                  'আমাদের আর্কিটেকচার, ডেটা ডিকশনারি, নিরাপত্তা সীমাবদ্ধতা ও অডিট লগ সবার জন্য উন্মুক্ত।',
                  'Explore our live system architecture, data dictionary, security posture, and audit trail without login walls.'
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0 text-xs font-medium">
              <Link to="/architecture" className="px-3 py-2 rounded-lg bg-white border border-stone-300 hover:bg-stone-50">
                /architecture
              </Link>
              <Link to="/data" className="px-3 py-2 rounded-lg bg-white border border-stone-300 hover:bg-stone-50">
                /data
              </Link>
              <Link to="/security" className="px-3 py-2 rounded-lg bg-white border border-stone-300 hover:bg-stone-50">
                /security
              </Link>
              <Link to="/audit" className="px-3 py-2 rounded-lg bg-white border border-stone-300 hover:bg-stone-50">
                /audit
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

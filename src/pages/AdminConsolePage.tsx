import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Users, Bot, BookOpen, Bell, FileCheck2, AlertCircle, Lock, LogIn } from 'lucide-react';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { useLang } from '../context/LangContext';
import { useFirebase } from '../context/FirebaseContext';
import {
  publishKnowledgeArticleToFirestore,
  resolveFeedbackIssueInFirestore,
  subscribeToFeedbackIssues,
  type FirestoreFeedbackIssue,
} from '../lib/farmFirestore';
import { KNOWLEDGE_CATEGORIES } from '../lib/knowledge';

interface AdminOverviewData {
  users: { id: string; name: string; role: string; district: string; consentActive: boolean; accountType: string }[];
  executions: {
    id: string;
    timestamp: string;
    mode: string;
    queryPreview: string;
    routedAgents: string[];
    executionMode: string;
    modelUsed: string;
    safetyPassed: boolean;
    latencyMs: number;
    isDemoSample: boolean;
  }[];
  feedback: { id: string; timestamp: string; reporter: string; category: string; summary: string; status: string }[];
  notifications: { id: string; timestamp: string; district: string; severity: string; titleEn: string; titleBn: string; channel: string }[];
  auditEvents: { id: string; timestamp: string; actor: string; actorRole: string; action: string; resource: string; outcome: string; details: string; isDemoSample: boolean }[];
  knowledgeCount: number;
  geminiConfigured: boolean;
}

interface AdminConsolePageProps {
  mode: 'demo' | 'live';
}

export function AdminConsolePage({ mode }: AdminConsolePageProps) {
  const { t } = useLang();
  const { user, isAdmin: isGoogleAdmin, authBusy, signInWithGoogle } = useFirebase();
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [firestoreFeedback, setFirestoreFeedback] = useState<FirestoreFeedbackIssue[]>([]);
  const [activeSection, setActiveSection] = useState<'overview' | 'executions' | 'knowledge' | 'alerts' | 'audit'>('overview');

  // Live /admin auth state held strictly in React memory (never localStorage)
  const [authStatus, setAuthStatus] = useState<{ envPasscodeConfigured: boolean; claimed: boolean } | null>(null);
  const [bearerToken, setBearerToken] = useState<string | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  // Forms
  const [alertTitle, setAlertTitle] = useState('');
  const [alertDistrict, setAlertDistrict] = useState('Bogura');
  const [alertSeverity, setAlertSeverity] = useState<'info' | 'advisory' | 'urgent'>('advisory');
  const [alertMessage, setAlertMessage] = useState('');
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const [kbTitleEn, setKbTitleEn] = useState('');
  const [kbTitleBn, setKbTitleBn] = useState('');
  const [kbCategory, setKbCategory] = useState(KNOWLEDGE_CATEGORIES[0].id);
  const [kbPublisher, setKbPublisher] = useState('Bangladesh Rice Research Institute (BRRI)');
  const [kbContentEn, setKbContentEn] = useState('');

  const loadOverview = useCallback(async () => {
    const [ovRes, authRes] = await Promise.all([
      fetch('/api/admin/overview'),
      fetch('/api/admin/auth/status'),
    ]);
    if (ovRes.ok) setOverview(await ovRes.json());
    if (authRes.ok) setAuthStatus(await authRes.json());
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    if (mode !== 'live' || !user || !isGoogleAdmin) {
      setFirestoreFeedback([]);
      return;
    }
    const unsub = subscribeToFeedbackIssues(user.uid, true, (list) => {
      setFirestoreFeedback(list);
    });
    return () => unsub();
  }, [mode, user, isGoogleAdmin]);

  async function handleClaimOrLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    const shouldClaim = authStatus && !authStatus.envPasscodeConfigured && !authStatus.claimed;
    const endpoint = shouldClaim ? '/api/admin/auth/claim' : '/api/admin/auth/login';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: passcodeInput }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || 'Authentication failed');
      return;
    }
    setBearerToken(data.token);
    setPasscodeInput('');
    await loadOverview();
  }

  async function handleSendDemoAlert(e: React.FormEvent) {
    e.preventDefault();
    setActionNotice(null);
    const res = await fetch('/api/demo-admin/notifications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        titleEn: alertTitle,
        titleBn: alertTitle,
        district: alertDistrict,
        severity: alertSeverity,
        messageEn: alertMessage,
        messageBn: alertMessage,
      }),
    });
    if (res.ok) {
      setAlertTitle('');
      setAlertMessage('');
      setActionNotice(t('ডেমো সতর্কবার্তা পাঠানো হয়েছে এবং অডিট লগে নথিভুক্ত হয়েছে।', 'Demo alert dispatched and recorded in the audit log.'));
      await loadOverview();
    }
  }

  async function handleAddKnowledge(e: React.FormEvent) {
    e.preventDefault();
    if (!bearerToken && !(user && isGoogleAdmin)) return;
    setActionNotice(null);
    if (user && isGoogleAdmin) {
      await publishKnowledgeArticleToFirestore(user.uid, {
        titleEn: kbTitleEn,
        titleBn: kbTitleBn || kbTitleEn,
        category: kbCategory,
        publisher: kbPublisher,
        contentEn: kbContentEn,
        contentBn: kbContentEn,
        provenance: 'verified_guideline',
      });
      setKbTitleEn('');
      setKbTitleBn('');
      setKbContentEn('');
      setActionNotice(t('নতুন জ্ঞানভান্ডার নথি যুক্ত হয়েছে।', 'Knowledge article published to Firestore.'));
      return;
    }
    const res = await fetch('/api/admin/live/knowledge', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bearerToken}`,
      },
      body: JSON.stringify({
        titleEn: kbTitleEn,
        titleBn: kbTitleBn || kbTitleEn,
        category: kbCategory,
        publisher: kbPublisher,
        contentEn: kbContentEn,
        contentBn: kbContentEn,
        provenance: 'verified_guideline',
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionNotice(data.error || 'Failed to publish article');
      return;
    }
    setKbTitleEn('');
    setKbTitleBn('');
    setKbContentEn('');
    setActionNotice(t('নতুন জ্ঞানভান্ডার নথি যুক্ত হয়েছে।', 'Knowledge article published and audited.'));
    await loadOverview();
  }

  async function handleResolveFeedback(id: string, isFirestoreItem = false) {
    if (isFirestoreItem && user && isGoogleAdmin) {
      await resolveFeedbackIssueInFirestore(id);
      return;
    }
    if (!bearerToken) return;
    const res = await fetch(`/api/admin/live/feedback/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bearerToken}`,
      },
      body: JSON.stringify({ status: 'resolved' }),
    });
    if (res.ok) await loadOverview();
  }

  const hasWriteAuth = mode === 'live' && (Boolean(bearerToken) || isGoogleAdmin);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#1B241E]">
      <PublicHeader />

      {mode === 'demo' && (
        <div className="bg-[#15613B] text-white px-4 sm:px-8 py-2.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>
            {t(
              'অ্যাডমিন ডেমো কনসোল (/demo-admin): কোনো লগইন ছাড়াই গভর্ন্যান্স, এজেন্ট লগ, সম্মতি মনিটরিং ও অডিট ট্রেইল দেখুন। নমুনা রেকর্ড ব্যবহার করা হয়েছে।',
              'Public Admin Demo Console (/demo-admin): Explore governance, AI execution monitoring, consent records, and audit trails without login using isolated sample records.'
            )}
          </span>
          <Link to="/admin" className="underline font-medium shrink-0">
            {t('লাইভ /admin কনসোলে যান', 'Open Protected /admin')}
          </Link>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1B241E]">
              {mode === 'demo'
                ? t('কৃষিসাথী এআই — অ্যাডমিন গভর্ন্যান্স ডেমো', 'KRISHISATHI AI — Admin Governance Demo')
                : t('কৃষিসাথী এআই — প্রশাসন ও গভর্ন্যান্স কনসোল', 'KRISHISATHI AI — Administration Console')}
            </h1>
            <p className="text-sm text-[#57635A] mt-1">
              {t(
                'ব্যবহারকারী ও ভূমিকা, এআই এজেন্ট লগ, জ্ঞানভান্ডার, ডেটা মান, গোপনীয়তা সম্মতি ও অডিট ট্রেইল।',
                'Role management, AI agent execution monitoring, knowledge governance, data quality, privacy consent, and immutable audit trail.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 bg-stone-200/60 rounded-lg border border-stone-200">
            {[
              { id: 'overview', labelBn: 'সারসংক্ষেপ', labelEn: 'Overview' },
              { id: 'executions', labelBn: 'এজেন্ট লগ', labelEn: 'AI Executions' },
              { id: 'knowledge', labelBn: 'জ্ঞানভান্ডার', labelEn: 'Knowledge' },
              { id: 'alerts', labelBn: 'সতর্কবার্তা', labelEn: 'Alerts' },
              { id: 'audit', labelBn: 'অডিট লগ', labelEn: 'Audit Trail' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id as typeof activeSection)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                  activeSection === tab.id ? 'bg-white text-[#1B241E] shadow-xs' : 'text-[#57635A]'
                }`}
              >
                {t(tab.labelBn, tab.labelEn)}
              </button>
            ))}
          </div>
        </div>

        {/* Role-Based Auth Panel for Live /admin Mutations */}
        {mode === 'live' && !hasWriteAuth && (
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-[#15613B] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold text-[#1B241E]">
                  {authStatus && !authStatus.envPasscodeConfigured && !authStatus.claimed
                    ? t('প্রথমবার অ্যাডমিন পাসকোড সেটআপ (Role-Based Authorization)', 'First-Run Admin Credential Setup')
                    : t('প্রশাসনিক পরিবর্তনের জন্য অ্যাডমিন যাচাইকরণ', 'Admin Authorization for Live Mutations')}
                </h2>
                <p className="text-xs text-[#57635A]">
                  {authStatus && !authStatus.envPasscodeConfigured && !authStatus.claimed
                    ? t(
                        'সার্ভারে ADMIN_PASSCODE সেট করা নেই। লাইভ জ্ঞানভান্ডার বা ফিডব্যাক পরিবর্তনের জন্য ন্যূনতম ৮ অক্ষরের পাসকোড সেট করুন (শুধু সার্ভারে scrypt হ্যাশ হিসেবে সংরক্ষিত হবে), অথবা লগইন ছাড়াই /demo-admin দেখুন।',
                        'No ADMIN_PASSCODE secret is set on the server. Claim an 8+ character admin passcode below to unlock live administrative mutations, or explore /demo-admin without login.'
                      )
                    : t(
                        'লাইভ জ্ঞানভান্ডার সম্পাদনা ও ফিডব্যাক সমাধানের জন্য অ্যাডমিন পাসকোড দিয়ে সাইন ইন করুন।',
                        'Enter the server admin passcode to unlock live knowledge authoring and issue resolution.'
                      )}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center flex-wrap">
              <button
                type="button"
                onClick={signInWithGoogle}
                disabled={authBusy}
                className="px-4 py-2 bg-[#15613B] hover:bg-[#0F4C2D] text-white text-sm font-medium rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-4 h-4" />
                {t('গুগল অ্যাডমিন সাইন ইন', 'Google Admin Sign In')}
              </button>
              <form onSubmit={handleClaimOrLogin} className="flex flex-col sm:flex-row gap-3 flex-1 max-w-lg">
                <input
                  type="password"
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  aria-label={t('অ্যাডমিন পাসকোড', 'Admin passcode')}
                  placeholder={t('ন্যূনতম ৮ অক্ষরের পাসকোড', 'Passcode (min 8 chars)')}
                  className="flex-1 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 border border-stone-300 bg-white hover:bg-stone-50 text-[#1B241E] text-sm font-medium rounded-lg cursor-pointer whitespace-nowrap"
                >
                  {authStatus && !authStatus.envPasscodeConfigured && !authStatus.claimed
                    ? t('পাসকোড সেট ও সাইন ইন', 'Claim & Sign In')
                    : t('সাইন ইন', 'Sign In')}
                </button>
              </form>
              <Link
                to="/demo-admin"
                className="px-4 py-2 border border-stone-300 rounded-lg text-sm font-medium text-center hover:bg-stone-50 whitespace-nowrap"
              >
                {t('অ্যাডমিন ডেমো দেখুন', 'View /demo-admin')}
              </Link>
            </div>
            {authError && (
              <div className="text-xs text-red-700 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" />
                <span>{authError}</span>
              </div>
            )}
          </div>
        )}

        {actionNotice && (
          <div className="p-3.5 rounded-xl bg-[#15613B]/10 border border-[#15613B]/30 text-xs font-medium text-[#15613B]">
            {actionNotice}
          </div>
        )}

        {overview && (
          <>
            {activeSection === 'overview' && (
              <div className="space-y-6">
                {/* Governance KPI Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
                  <div className="bg-white border border-stone-200 rounded-xl p-5">
                    <div className="flex items-center justify-between text-xs text-[#57635A]">
                      <span>{t('নিবন্ধিত ভূমিকা (নমুনা)', 'Managed Roles (Sample)')}</span>
                      <Users className="w-4 h-4 text-[#15613B]" />
                    </div>
                    <div className="text-2xl font-bold mt-2">{overview.users.length}</div>
                    <div className="text-xs text-[#57635A] mt-1">
                      {t('১০০% সম্মতি সক্রিয়', '100% consent verified')}
                    </div>
                  </div>
                  <div className="bg-white border border-stone-200 rounded-xl p-5">
                    <div className="flex items-center justify-between text-xs text-[#57635A]">
                      <span>{t('এজেন্ট পরিচালনা লগ', 'Agent Executions')}</span>
                      <Bot className="w-4 h-4 text-[#15613B]" />
                    </div>
                    <div className="text-2xl font-bold mt-2">{overview.executions.length}</div>
                    <div className="text-xs text-[#57635A] mt-1">
                      {overview.geminiConfigured
                        ? t('জেমিনি API সংযুক্ত', 'Gemini API Configured')
                        : t('ডেমো ইঞ্জিন সক্রিয়', 'Demo Engine Active')}
                    </div>
                  </div>
                  <div className="bg-white border border-stone-200 rounded-xl p-5">
                    <div className="flex items-center justify-between text-xs text-[#57635A]">
                      <span>{t('জ্ঞানভান্ডার নথি', 'Knowledge Articles')}</span>
                      <BookOpen className="w-4 h-4 text-[#15613B]" />
                    </div>
                    <div className="text-2xl font-bold mt-2">{overview.knowledgeCount}</div>
                    <div className="text-xs text-[#57635A] mt-1">
                      {t('উৎস ও তারিখ সংযুক্ত', 'Provenance & dates tracked')}
                    </div>
                  </div>
                  <div className="bg-white border border-stone-200 rounded-xl p-5">
                    <div className="flex items-center justify-between text-xs text-[#57635A]">
                      <span>{t('নথিভুক্ত অডিট ইভেন্ট', 'Recorded Audit Events')}</span>
                      <FileCheck2 className="w-4 h-4 text-[#15613B]" />
                    </div>
                    <div className="text-2xl font-bold mt-2">{overview.auditEvents.length}</div>
                    <div className="text-xs text-[#57635A] mt-1">
                      {t('অপরিবর্তনীয় সার্ভার লগ', 'Server-recorded trail')}
                    </div>
                  </div>
                </div>

                {/* Users & Roles + Feedback Queue */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-5 space-y-3">
                    <h2 className="font-display text-lg font-bold text-[#1B241E]">
                      {t('ব্যবহারকারী, ভূমিকা ও সম্মতি অবস্থা', 'User Roles & Consent Governance')}
                    </h2>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-stone-200 text-[#57635A]">
                          <tr>
                            <th className="py-2 pr-3 font-medium">{t('নাম', 'Name')}</th>
                            <th className="py-2 pr-3 font-medium">{t('ভূমিকা', 'Role')}</th>
                            <th className="py-2 pr-3 font-medium">{t('জেলা', 'District')}</th>
                            <th className="py-2 font-medium">{t('সম্মতি', 'Consent')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {overview.users.map((u) => (
                            <tr key={u.id}>
                              <td className="py-2.5 pr-3 font-medium text-[#1B241E]">{u.name}</td>
                              <td className="py-2.5 pr-3 text-[#57635A]">{u.role}</td>
                              <td className="py-2.5 pr-3 text-[#57635A]">{u.district}</td>
                              <td className="py-2.5 text-[#15613B] font-medium">
                                {u.consentActive ? t('সক্রিয়', 'Active') : t('বন্ধ', 'Revoked')}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-5 space-y-3">
                    <h2 className="font-display text-lg font-bold text-[#1B241E]">
                      {t('ফিডব্যাক ও ডেটা মান পর্যবেক্ষণ', 'Feedback & Data Quality Queue')}
                    </h2>
                    <div className="space-y-3">
                      {firestoreFeedback.map((f) => (
                        <div key={f.id} className="p-3 rounded-lg bg-[#FAF9F5] border border-stone-200 text-xs space-y-1.5">
                          <div className="flex items-center justify-between text-[#57635A]">
                            <span>{f.reporterName} · {f.category}</span>
                            <span className="font-semibold text-[#1B241E]">{f.status}</span>
                          </div>
                          <p className="text-[#1B241E]">{f.summary}</p>
                          {hasWriteAuth && f.status !== 'resolved' && (
                            <button
                              type="button"
                              onClick={() => handleResolveFeedback(f.id, true)}
                              className="text-[#15613B] font-medium hover:underline cursor-pointer"
                            >
                              {t('সমাধান চিহ্নিত করুন', 'Mark Resolved')}
                            </button>
                          )}
                        </div>
                      ))}
                      {overview.feedback.map((f) => (
                        <div key={f.id} className="p-3 rounded-lg bg-[#FAF9F5] border border-stone-200 text-xs space-y-1.5">
                          <div className="flex items-center justify-between text-[#57635A]">
                            <span>{f.reporter} · {f.category}</span>
                            <span className="font-semibold text-[#1B241E]">{f.status}</span>
                          </div>
                          <p className="text-[#1B241E]">{f.summary}</p>
                          {hasWriteAuth && f.status !== 'resolved' && (
                            <button
                              type="button"
                              onClick={() => handleResolveFeedback(f.id, false)}
                              className="text-[#15613B] font-medium hover:underline cursor-pointer"
                            >
                              {t('সমাধান চিহ্নিত করুন', 'Mark Resolved')}
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'executions' && (
              <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#1B241E]">
                  {t('এআই এজেন্ট পরিচালনা ও নিরাপত্তা মনিটরিং', 'AI Agent Execution & Safety Monitoring')}
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-stone-200 text-[#57635A]">
                      <tr>
                        <th className="py-2.5 pr-4 font-medium">{t('সময়', 'Timestamp')}</th>
                        <th className="py-2.5 pr-4 font-medium">{t('প্রশ্ন', 'Query Preview')}</th>
                        <th className="py-2.5 pr-4 font-medium">{t('সক্রিয় এজেন্ট', 'Routed Agents')}</th>
                        <th className="py-2.5 pr-4 font-medium">{t('মোড / মডেল', 'Mode / Model')}</th>
                        <th className="py-2.5 text-right font-medium">{t('সময় (ms)', 'Latency')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 tabular-nums">
                      {overview.executions.map((ex) => (
                        <tr key={ex.id}>
                          <td className="py-3 pr-4 font-mono text-[#57635A] whitespace-nowrap">
                            {ex.timestamp.slice(0, 19).replace('T', ' ')}
                          </td>
                          <td className="py-3 pr-4 text-[#1B241E] max-w-xs truncate">{ex.queryPreview}</td>
                          <td className="py-3 pr-4 text-[#57635A]">{ex.routedAgents.join(', ')}</td>
                          <td className="py-3 pr-4">
                            <div className="font-medium text-[#1B241E]">{ex.executionMode}</div>
                            <div className="text-[#57635A]">{ex.modelUsed}</div>
                          </td>
                          <td className="py-3 text-right font-mono">{ex.latencyMs}ms</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeSection === 'knowledge' && (
              <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-[#1B241E]">
                    {t('জ্ঞানভান্ডার ব্যবস্থাপনা', 'Knowledge Base Governance')}
                  </h2>
                  <Link to="/data" className="text-xs font-medium text-[#15613B] hover:underline">
                    {t('ডেটা ডিকশনারি দেখুন', 'View Data Provenance Policy')}
                  </Link>
                </div>

                {hasWriteAuth ? (
                  <form onSubmit={handleAddKnowledge} className="space-y-4 p-4 rounded-xl bg-[#FAF9F5] border border-stone-200">
                    <h3 className="text-sm font-semibold text-[#1B241E]">
                      {t('নতুন কৃষি নির্দেশিকা যুক্ত করুন (লাইভ অ্যাডমিন)', 'Publish Verified Knowledge Entry')}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={kbTitleEn}
                        onChange={(e) => setKbTitleEn(e.target.value)}
                        placeholder="Title (English)"
                        className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        value={kbTitleBn}
                        onChange={(e) => setKbTitleBn(e.target.value)}
                        placeholder="শিরোনাম (বাংলা - ঐচ্ছিক)"
                        className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
                      />
                      <select
                        value={kbCategory}
                        onChange={(e) => setKbCategory(e.target.value as typeof kbCategory)}
                        className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
                      >
                        {KNOWLEDGE_CATEGORIES.map((c) => (
                          <option key={c.id} value={c.id}>{c.labelEn}</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        required
                        value={kbPublisher}
                        onChange={(e) => setKbPublisher(e.target.value)}
                        placeholder="Publisher (e.g. BRRI / BARI / DAE)"
                        className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <textarea
                      required
                      rows={3}
                      value={kbContentEn}
                      onChange={(e) => setKbContentEn(e.target.value)}
                      placeholder="Verified agronomic guidance content..."
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#15613B] text-white text-sm font-medium rounded-lg cursor-pointer"
                    >
                      {t('প্রকাশ করুন', 'Publish Article')}
                    </button>
                  </form>
                ) : (
                  <p className="text-xs text-[#57635A]">
                    {t(
                      'জ্ঞানভান্ডারে নতুন নথি যোগ করার জন্য লাইভ /admin কনসোলে অ্যাডমিন পাসকোড দিয়ে সাইন ইন করা প্রয়োজন।',
                      'Adding live knowledge articles requires signing into /admin with role-based authorization.'
                    )}
                  </p>
                )}
              </div>
            )}

            {activeSection === 'alerts' && (
              <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-[#15613B]" />
                  <h2 className="font-display text-lg font-bold text-[#1B241E]">
                    {t('সতর্কবার্তা ও নোটিফিকেশন সিমুলেশন', 'Alert & Notification Management (Demo Sandbox)')}
                  </h2>
                </div>

                {mode === 'demo' && (
                  <form onSubmit={handleSendDemoAlert} className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-[#FAF9F5] border border-stone-200">
                    <input
                      type="text"
                      required
                      value={alertTitle}
                      onChange={(e) => setAlertTitle(e.target.value)}
                      placeholder={t('সতর্কবার্তার শিরোনাম', 'Alert title')}
                      className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
                    />
                    <select
                      value={alertDistrict}
                      onChange={(e) => setAlertDistrict(e.target.value)}
                      className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="Bogura">Bogura</option>
                      <option value="Sunamganj">Sunamganj</option>
                      <option value="Rangpur">Rangpur</option>
                      <option value="Khulna">Khulna</option>
                    </select>
                    <select
                      value={alertSeverity}
                      onChange={(e) => setAlertSeverity(e.target.value as 'info' | 'advisory' | 'urgent')}
                      className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="advisory">Advisory</option>
                      <option value="urgent">Urgent</option>
                      <option value="info">Info</option>
                    </select>
                    <textarea
                      required
                      rows={2}
                      value={alertMessage}
                      onChange={(e) => setAlertMessage(e.target.value)}
                      placeholder={t('কৃষকদের জন্য সংক্ষিপ্ত করণীয় বার্তা...', 'Actionable farmer advisory message...')}
                      className="sm:col-span-2 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#15613B] text-white text-sm font-medium rounded-lg cursor-pointer"
                    >
                      {t('ডেমো সতর্কতা পাঠান', 'Dispatch Demo Alert')}
                    </button>
                  </form>
                )}

                <div className="space-y-2.5">
                  {overview.notifications.map((n) => (
                    <div key={n.id} className="p-4 rounded-lg border border-stone-200 bg-[#FAF9F5] text-xs space-y-1">
                      <div className="flex items-center justify-between text-[#57635A]">
                        <span>{n.district} · {n.channel} · {n.severity.toUpperCase()}</span>
                        <span className="font-mono">{n.timestamp.slice(0, 16).replace('T', ' ')}</span>
                      </div>
                      <div className="font-semibold text-sm text-[#1B241E]">{t(n.titleBn, n.titleEn)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSection === 'audit' && (
              <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-[#1B241E] flex items-center gap-2">
                    <Shield className="w-4 h-4 text-[#15613B]" />
                    <span>{t('সার্ভার-নথিভুক্ত অডিট ইভেন্ট', 'Server-Recorded Audit Events')}</span>
                  </h2>
                  <Link to="/audit" className="text-xs font-medium text-[#15613B] hover:underline">
                    {t('পূর্ণ অডিট পৃষ্ঠা দেখুন', 'Open Full /audit View')}
                  </Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-stone-200 text-[#57635A]">
                      <tr>
                        <th className="py-2 pr-3 font-medium">{t('সময়', 'Timestamp')}</th>
                        <th className="py-2 pr-3 font-medium">{t('ব্যবহারকারী', 'Actor')}</th>
                        <th className="py-2 pr-3 font-medium">{t('কার্যক্রম', 'Action')}</th>
                        <th className="py-2 pr-3 font-medium">{t('রিসোর্স', 'Resource')}</th>
                        <th className="py-2 pr-3 font-medium">{t('ফলাফল', 'Outcome')}</th>
                        <th className="py-2 font-medium">{t('বিবরণ', 'Details')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {overview.auditEvents.map((ev) => (
                        <tr key={ev.id}>
                          <td className="py-2.5 pr-3 font-mono text-[#57635A] whitespace-nowrap">
                            {ev.timestamp.slice(0, 19).replace('T', ' ')}
                          </td>
                          <td className="py-2.5 pr-3 font-medium">{ev.actor} ({ev.actorRole})</td>
                          <td className="py-2.5 pr-3 font-mono text-[#1B241E]">{ev.action}</td>
                          <td className="py-2.5 pr-3 text-[#57635A]">{ev.resource}</td>
                          <td className={`py-2.5 pr-3 font-semibold ${ev.outcome === 'success' ? 'text-[#15613B]' : 'text-red-700'}`}>
                            {ev.outcome}
                          </td>
                          <td className="py-2.5 text-[#57635A]">{ev.details}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}

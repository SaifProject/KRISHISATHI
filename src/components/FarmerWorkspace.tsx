import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Bot,
  Stethoscope,
  CloudRain,
  TrendingUp,
  Calculator,
  Database,
  BookOpen,
  CheckSquare,
  ArrowLeft,
  LogIn,
  LogOut,
  AlertCircle,
} from 'lucide-react';
import { useLang } from '../context/LangContext';
import { useFirebase } from '../context/FirebaseContext';
import { UI_COPY } from '../lib/i18n';
import {
  addWorkflowTaskToFirestore,
  deleteAllFarmerMemory,
  deleteWorkflowTaskInFirestore,
  saveConsentedDiagnosisToFirestore,
  saveConsentedRecommendationToFirestore,
  saveFarmProfile,
  subscribeToFarmerWorkspace,
  toggleWorkflowTaskInFirestore,
} from '../lib/farmFirestore';
import type { FarmerProfile, WorkflowTask, WorkspaceTab } from '../types/workspace';
import { DashboardOverview } from './workspace/DashboardOverview';
import { KrishiAiAssistant } from './workspace/KrishiAiAssistant';
import { CropDoctorPanel } from './workspace/CropDoctorPanel';
import { ClimatePanel } from './workspace/ClimatePanel';
import { MarketPanel } from './workspace/MarketPanel';
import { EconomicsPanel } from './workspace/EconomicsPanel';
import { FarmMemoryPanel } from './workspace/FarmMemoryPanel';
import { KnowledgeBasePanel } from './workspace/KnowledgeBasePanel';
import { WorkflowPanel } from './workspace/WorkflowPanel';

interface FarmerWorkspaceProps {
  mode: 'demo' | 'live';
}

export function FarmerWorkspace({ mode }: FarmerWorkspaceProps) {
  const { lang, setLang, t } = useLang();
  const { user, authReady, authBusy, authError, signInWithGoogle, signOutUser } = useFirebase();
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('dashboard');
  const [baseFarmer, setBaseFarmer] = useState<Omit<FarmerProfile, 'pastDiagnoses' | 'previousRecommendations'> | null>(null);
  const [diagnoses, setDiagnoses] = useState<FarmerProfile['pastDiagnoses']>([]);
  const [recommendations, setRecommendations] = useState<FarmerProfile['previousRecommendations']>([]);
  const [tasks, setTasks] = useState<WorkflowTask[]>([]);
  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const farmer: FarmerProfile | null = baseFarmer
    ? {
        ...baseFarmer,
        pastDiagnoses: diagnoses,
        previousRecommendations: recommendations,
      }
    : null;

  const loadHealth = useCallback(async () => {
    try {
      const healthRes = await fetch('/api/health');
      if (healthRes.ok) {
        const h = await healthRes.json();
        setGeminiConfigured(Boolean(h.geminiConfigured));
      }
    } catch {
      // Non-fatal
    }
  }, []);

  const loadDemoWorkspace = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [farmRes] = await Promise.all([fetch('/api/farm?mode=demo'), loadHealth()]);
      if (!farmRes.ok) throw new Error('Failed to load workspace data');
      const farmData = await farmRes.json();
      const { pastDiagnoses = [], previousRecommendations = [], ...rest } = farmData.farmer;
      setBaseFarmer(rest);
      setDiagnoses(pastDiagnoses);
      setRecommendations(previousRecommendations);
      setTasks(farmData.tasks || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load workspace');
    } finally {
      setLoading(false);
    }
  }, [loadHealth]);

  useEffect(() => {
    if (mode === 'demo') {
      loadDemoWorkspace();
      return;
    }

    loadHealth();
    if (!authReady) {
      setLoading(true);
      return;
    }
    if (!user) {
      setBaseFarmer(null);
      setTasks([]);
      setDiagnoses([]);
      setRecommendations([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const unsub = subscribeToFarmerWorkspace(user.uid, {
      onFarm: (farmDoc) => {
        setBaseFarmer(farmDoc);
        setLoading(false);
      },
      onTasks: (list) => setTasks(list),
      onDiagnoses: (list) => setDiagnoses(list),
      onRecommendations: (list) => setRecommendations(list),
      onError: (err) => {
        setError(err.message);
        setLoading(false);
      },
    });
    return () => unsub();
  }, [mode, authReady, user, loadDemoWorkspace, loadHealth]);

  async function handleUpdateFarmer(patch: Partial<FarmerProfile>) {
    if (mode === 'live' && user && farmer) {
      await saveFarmProfile(user.uid, farmer, patch);
      return;
    }
    const res = await fetch(`/api/farm?mode=${mode}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = await res.json();
      const { pastDiagnoses = [], previousRecommendations = [], ...rest } = data.farmer;
      setBaseFarmer(rest);
      setDiagnoses(pastDiagnoses);
      setRecommendations(previousRecommendations);
    }
  }

  async function handleDeleteMemory() {
    if (mode === 'live' && user) {
      await deleteAllFarmerMemory(user);
      return;
    }
    const res = await fetch(`/api/farm?mode=${mode}`, { method: 'DELETE' });
    if (res.ok) {
      const data = await res.json();
      const { pastDiagnoses = [], previousRecommendations = [], ...rest } = data.farmer;
      setBaseFarmer(rest);
      setDiagnoses(pastDiagnoses);
      setRecommendations(previousRecommendations);
      setTasks(data.tasks || []);
    }
  }

  async function handleAddTask(task: Omit<WorkflowTask, 'id' | 'completed' | 'createdAt'>) {
    if (mode === 'live' && user) {
      await addWorkflowTaskToFirestore(user.uid, task);
      return;
    }
    const res = await fetch(`/api/tasks?mode=${mode}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task),
    });
    if (res.ok) {
      const data = await res.json();
      setTasks(data.tasks || []);
    }
  }

  async function handleToggleTask(id: string) {
    const current = tasks.find((item) => item.id === id);
    const nextCompleted = current ? !current.completed : true;
    if (mode === 'live' && user) {
      await toggleWorkflowTaskInFirestore(user.uid, id, nextCompleted);
      return;
    }
    const res = await fetch(`/api/tasks/${id}?mode=${mode}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: nextCompleted }),
    });
    if (res.ok) {
      const data = await res.json();
      setTasks(data.tasks || []);
    }
  }

  async function handleDeleteTask(id: string) {
    if (mode === 'live' && user) {
      await deleteWorkflowTaskInFirestore(user.uid, id);
      return;
    }
    const res = await fetch(`/api/tasks/${id}?mode=${mode}`, { method: 'DELETE' });
    if (res.ok) {
      const data = await res.json();
      setTasks(data.tasks || []);
    }
  }

  async function handleRecordDiagnosis(diag: {
    crop: string;
    summaryBn: string;
    summaryEn: string;
    confidence: string;
  }) {
    if (mode === 'live' && user) {
      await saveConsentedDiagnosisToFirestore(user.uid, diag);
    }
  }

  async function handleRecordRecommendation(rec: {
    agent: string;
    summaryBn: string;
    summaryEn: string;
  }) {
    if (mode === 'live' && user) {
      await saveConsentedRecommendationToFirestore(user.uid, rec);
    }
  }

  const navTabs: { id: WorkspaceTab; labelBn: string; labelEn: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', labelBn: UI_COPY.tabs.dashboard.bn, labelEn: UI_COPY.tabs.dashboard.en, icon: LayoutDashboard },
    { id: 'assistant', labelBn: UI_COPY.tabs.assistant.bn, labelEn: UI_COPY.tabs.assistant.en, icon: Bot },
    { id: 'doctor', labelBn: UI_COPY.tabs.doctor.bn, labelEn: UI_COPY.tabs.doctor.en, icon: Stethoscope },
    { id: 'climate', labelBn: UI_COPY.tabs.climate.bn, labelEn: UI_COPY.tabs.climate.en, icon: CloudRain },
    { id: 'market', labelBn: UI_COPY.tabs.market.bn, labelEn: UI_COPY.tabs.market.en, icon: TrendingUp },
    { id: 'economics', labelBn: UI_COPY.tabs.economics.bn, labelEn: UI_COPY.tabs.economics.en, icon: Calculator },
    { id: 'memory', labelBn: UI_COPY.tabs.memory.bn, labelEn: UI_COPY.tabs.memory.en, icon: Database },
    { id: 'knowledge', labelBn: UI_COPY.tabs.knowledge.bn, labelEn: UI_COPY.tabs.knowledge.en, icon: BookOpen },
    { id: 'workflows', labelBn: UI_COPY.tabs.workflows.bn, labelEn: UI_COPY.tabs.workflows.en, icon: CheckSquare },
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F5] text-[#1B241E] flex flex-col">
      {/* Workspace Top Bar */}
      <header className="sticky top-0 z-30 bg-[#FAF9F5]/95 backdrop-blur-sm border-b border-stone-200 px-3 sm:px-4 lg:px-6 h-14 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            to="/"
            aria-label={t('হোমে ফিরুন', 'Back to Home')}
            className="text-xs font-medium text-[#57635A] hover:text-[#1B241E] inline-flex items-center gap-1 shrink-0 p-1"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">{t('হোম', 'Home')}</span>
          </Link>
          <span className="hidden sm:inline text-stone-300">/</span>
          <span className="font-display font-bold text-sm sm:text-base text-[#15613B] whitespace-nowrap shrink-0">
            {t(UI_COPY.brand.bn, UI_COPY.brand.en)}
          </span>
          <span className="text-xs text-[#57635A] hidden md:inline truncate">
            · {mode === 'demo' ? t('প্রস্তুত কৃষক ডেমো (বিনা লগইনে)', 'Public Farmer Demo (No Login)') : t('মূল ফার্ম ওএস', 'Farmer Operating System')}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {mode === 'live' && user && (
            <button
              type="button"
              onClick={signOutUser}
              aria-label={t('সাইন আউট', 'Sign out')}
              className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-[#1B241E] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5 text-[#57635A]" />
              <span className="hidden sm:inline">{user.displayName || user.email}</span>
              <span>{t('সাইন আউট', 'Sign Out')}</span>
            </button>
          )}
          <div className="flex items-center p-0.5 bg-stone-200/70 rounded-lg border border-stone-200">
            <button
              type="button"
              onClick={() => setLang('bn')}
              className={`px-2 py-1 text-xs font-medium rounded-md cursor-pointer ${
                lang === 'bn' ? 'bg-white text-[#1B241E] shadow-xs' : 'text-[#57635A]'
              }`}
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2 py-1 text-xs font-medium rounded-md cursor-pointer ${
                lang === 'en' ? 'bg-white text-[#1B241E] shadow-xs' : 'text-[#57635A]'
              }`}
            >
              EN
            </button>
          </div>
          <Link
            to={mode === 'demo' ? '/demo-admin' : '/admin'}
            className="px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-[#1B241E] whitespace-nowrap"
          >
            {mode === 'demo' ? t('অ্যাডমিন ডেমো', 'Admin') : t('অ্যাডমিন', 'Admin')}
          </Link>
        </div>
      </header>

      {/* Demo Isolation Notice */}
      {mode === 'demo' && (
        <div className="bg-[#15613B] text-white px-4 lg:px-6 py-2 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>
            {t(
              'ডেমো মোড সক্রিয়: বগুড়ার শিবগঞ্জ উপজেলার নমুনা কৃষক পরিবার (আব্দুল করিম ও রহিমা খাতুন) প্রোফাইল লোড করা হয়েছে—ব্যক্তিগত তথ্যের সাথে মিশ্রিত নয়।',
              'Demo Mode Active: Isolated sample profile loaded for Abdul Karim & Rahima Khatun (Shibganj, Bogura) — zero login required and separate from live records.'
            )}
          </span>
          <Link to="/app" className="underline font-medium shrink-0">
            {t('মূল ফার্ম ওএস-এ যান', 'Switch to Live /app')}
          </Link>
        </div>
      )}

      {/* Workspace Body: Sidebar + Main Viewport */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-[1440px] w-full mx-auto">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 border-r border-stone-200 bg-[#F4F2EC]/60 p-4">
          <nav aria-label={t('ফার্ম ওএস নেভিগেশন', 'Farm OS Navigation')} className="space-y-1">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors text-left cursor-pointer ${
                    active
                      ? 'bg-[#15613B] text-white'
                      : 'text-[#1B241E] hover:bg-stone-200/70'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t(tab.labelBn, tab.labelEn)}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-8 pt-4 border-t border-stone-200 space-y-2 text-xs text-[#57635A] px-2">
            <div className="font-semibold text-[#1B241E]">{t('ডকুমেন্টেশন ও গভর্ন্যান্স', 'Documentation')}</div>
            <Link to="/audit" className="block hover:text-[#15613B]">{t('অডিট লগ (/audit)', 'Audit Log (/audit)')}</Link>
            <Link to="/data" className="block hover:text-[#15613B]">{t('ডেটা গভর্ন্যান্স (/data)', 'Data Dictionary (/data)')}</Link>
            <Link to="/security" className="block hover:text-[#15613B]">{t('নিরাপত্তা ও গোপনীয়তা (/security)', 'Security (/security)')}</Link>
            <Link to="/architecture" className="block hover:text-[#15613B]">{t('আর্কিটেকচার (/architecture)', 'Architecture (/architecture)')}</Link>
          </div>
        </aside>

        {/* Mobile Horizontal Tab Strip */}
        <div className="lg:hidden border-b border-stone-200 bg-[#F4F2EC] px-3 py-2 overflow-x-auto flex gap-1.5">
          {navTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'bg-[#15613B] text-white' : 'bg-white text-[#1B241E] border border-stone-200'
                }`}
              >
                {t(tab.labelBn, tab.labelEn)}
              </button>
            );
          })}
        </div>

        {/* Main Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          {mode === 'live' && authReady && !user ? (
            <div className="max-w-xl mx-auto bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-5 my-6">
              <div className="space-y-2">
                <h1 className="font-display text-2xl font-bold text-[#1B241E]">
                  {t('আপনার ব্যক্তিগত খামার ওএস-এ সাইন ইন করুন', 'Sign In to Your Personal Farm Workspace')}
                </h1>
                <p className="text-sm text-[#57635A] leading-relaxed">
                  {t(
                    'আপনার জেলা, ফসল, রোগ নির্ণয়ের স্মৃতি এবং কাজের তালিকা স্থায়ীভাবে সংরক্ষণের জন্য গুগল অ্যাকাউন্ট দিয়ে সাইন ইন করুন। কোনো লগইন ছাড়াই পরীক্ষা করতে চাইলে পাবলিক ডেমো ব্যবহার করুন।',
                    'Sign in with Google to persist your personal farm profile, consented crop diagnoses, and workflow tasks across sessions—or try the public demo without signing in.'
                  )}
                </p>
              </div>
              {authError && (
                <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  disabled={authBusy}
                  className="px-5 py-2.5 bg-[#15613B] hover:bg-[#0F4C2D] disabled:opacity-60 text-white text-sm font-medium rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  {authBusy
                    ? t('সাইন ইন হচ্ছে...', 'Signing in...')
                    : t('গুগল দিয়ে সাইন ইন করুন', 'Sign In with Google')}
                </button>
                <Link
                  to="/demo-user"
                  className="px-5 py-2.5 border border-stone-300 bg-white hover:bg-stone-50 text-[#1B241E] text-sm font-medium rounded-lg text-center"
                >
                  {t('লগইন ছাড়াই ডেমো দেখুন (/demo-user)', 'Open Public Demo (/demo-user)')}
                </Link>
              </div>
            </div>
          ) : loading ? (
            <div className="space-y-4">
              <div className="h-28 bg-stone-200/70 rounded-xl animate-pulse" />
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="h-32 bg-stone-200/70 rounded-xl animate-pulse" />
                <div className="h-32 bg-stone-200/70 rounded-xl animate-pulse" />
                <div className="h-32 bg-stone-200/70 rounded-xl animate-pulse" />
                <div className="h-32 bg-stone-200/70 rounded-xl animate-pulse" />
              </div>
            </div>
          ) : error || !farmer ? (
            <div className="bg-white border border-red-200 rounded-xl p-6 text-sm text-red-800 space-y-3">
              <p>{error || 'Unable to load farm profile.'}</p>
              <button
                type="button"
                onClick={mode === 'demo' ? loadDemoWorkspace : () => window.location.reload()}
                className="px-4 py-2 bg-[#15613B] text-white rounded-lg text-xs font-medium cursor-pointer"
              >
                {t('পুনরায় চেষ্টা করুন', 'Retry')}
              </button>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardOverview
                  farmer={farmer}
                  tasks={tasks}
                  onNavigateTab={setActiveTab}
                  onToggleTask={handleToggleTask}
                />
              )}
              {activeTab === 'assistant' && (
                <KrishiAiAssistant
                  mode={mode}
                  farmer={farmer}
                  geminiConfigured={geminiConfigured}
                  onAddTask={handleAddTask}
                  onRecordRecommendation={handleRecordRecommendation}
                />
              )}
              {activeTab === 'doctor' && (
                <CropDoctorPanel
                  mode={mode}
                  farmer={farmer}
                  geminiConfigured={geminiConfigured}
                  onAddTask={handleAddTask}
                  onRecordDiagnosis={handleRecordDiagnosis}
                />
              )}
              {activeTab === 'climate' && (
                <ClimatePanel initialLocationId={farmer.locationId} />
              )}
              {activeTab === 'market' && <MarketPanel />}
              {activeTab === 'economics' && <EconomicsPanel />}
              {activeTab === 'memory' && (
                <FarmMemoryPanel
                  mode={mode}
                  farmer={farmer}
                  tasks={tasks}
                  onUpdateFarmer={handleUpdateFarmer}
                  onDeleteMemory={handleDeleteMemory}
                />
              )}
              {activeTab === 'knowledge' && <KnowledgeBasePanel />}
              {activeTab === 'workflows' && (
                <WorkflowPanel
                  tasks={tasks}
                  onAddTask={handleAddTask}
                  onToggleTask={handleToggleTask}
                  onDeleteTask={handleDeleteTask}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

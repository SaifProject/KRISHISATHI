import React, { useState } from 'react';
import { Send, Bot, ShieldCheck, BookOpen, PlusCircle, AlertCircle } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import type { FarmerProfile, OrchestratorResponse, WorkflowTask } from '../../types/workspace';

interface KrishiAiAssistantProps {
  mode: 'demo' | 'live';
  farmer: FarmerProfile;
  geminiConfigured: boolean;
  onAddTask: (task: Omit<WorkflowTask, 'id' | 'completed' | 'createdAt'>) => Promise<void>;
  onRecordRecommendation?: (rec: {
    agent: string;
    summaryBn: string;
    summaryEn: string;
  }) => Promise<void>;
}

const SAMPLE_PROMPTS = [
  {
    bn: 'বোরো ধানের পাতায় চোখের মতো বাদামি দাগ দেখা যাচ্ছে ও কুয়াশা বেশি—কী ব্যবস্থা নেব?',
    en: 'My Boro rice leaves show diamond-shaped brown spots during morning fog—what safe steps should I take?',
  },
  {
    bn: 'আমার ২.৫ বিঘা জমির বোরো ধানে সেচ খরচ কমাতে AWD পদ্ধতি ও বাজেট পরামর্শ দিন।',
    en: 'How can I reduce irrigation costs on my 2.5 bigha Boro rice plot using AWD and plan my budget?',
  },
  {
    bn: 'বগুড়ার মহাস্থানগড় বনাম শেরপুর বাজারে ধান বিক্রির কোন সিদ্ধান্ত লাভজনক হবে?',
    en: 'Should I sell Boro paddy at Mahasthangarh Haat or Sherpur Wholesale considering transport costs?',
  },
];

export function KrishiAiAssistant({
  mode,
  farmer,
  geminiConfigured,
  onAddTask,
  onRecordRecommendation,
}: KrishiAiAssistantProps) {
  const { lang, t } = useLang();
  const [query, setQuery] = useState('');
  const [preferDemoEngine, setPreferDemoEngine] = useState(!geminiConfigured);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<OrchestratorResponse | null>(null);
  const [taskAdded, setTaskAdded] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setError(t('অনুগ্রহ করে বাংলা বা ইংরেজিতে আপনার প্রশ্ন লিখুন।', 'Please enter a question in Bangla or English.'));
      return;
    }
    setError(null);
    setTaskAdded(false);
    setLoading(true);
    try {
      const res = await fetch(`/api/ai/orchestrate?mode=${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: trimmed,
          lang,
          preferDemoEngine,
          farmerContext: mode === 'live' ? farmer : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to run multi-agent orchestrator');
      }
      setResult(data);
      if (mode === 'live' && farmer.consentMemoryStorage && onRecordRecommendation) {
        const summary = String(data.answerSummary || '').slice(0, 220);
        if (summary) {
          await onRecordRecommendation({
            agent: (data.routedAgents && data.routedAgents[0]) || 'Farm Advisor Agent',
            summaryBn: summary,
            summaryEn: summary,
          });
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveFollowUp() {
    if (!result?.suggestedFollowUpTask) return;
    await onAddTask({
      ...result.suggestedFollowUpTask,
      source: 'Follow-up Agent',
    });
    setTaskAdded(true);
  }

  return (
    <div className="space-y-6">
      {/* Architecture & Engine Transparency Header */}
      <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#1B241E]">
              {t('কৃষি এআই — মাল্টি-এজেন্ট কৃষি বুদ্ধিমত্তা', 'KRISHI AI — Multi-Agent Orchestrator')}
            </h1>
            <p className="text-sm text-[#57635A] mt-1">
              {t(
                'সেন্ট্রাল অর্কেস্ট্রেটর আপনার প্রশ্ন বিশ্লেষণ করে ৮টি বিশেষায়িত এজেন্টের মধ্যে প্রাসঙ্গিক এজেন্টগুলোকে সমন্বয় করে।',
                'Central orchestrator routes your Bangla or English request across 8 specialized agricultural agents with source citations and safety checks.'
              )}
            </p>
          </div>

          <div className="flex items-center gap-2 p-1 bg-stone-100 border border-stone-200 rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => setPreferDemoEngine(false)}
              disabled={!geminiConfigured}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                !preferDemoEngine && geminiConfigured
                  ? 'bg-white text-[#15613B] shadow-xs'
                  : 'text-[#57635A] disabled:opacity-50 disabled:cursor-not-allowed'
              }`}
            >
              {geminiConfigured
                ? t('লাইভ জেমিনি এআই (সক্রিয়)', 'Live Gemini Model')
                : t('লাইভ এআই (API কনফিগার নেই)', 'Live AI (Unconfigured)')}
            </button>
            <button
              type="button"
              onClick={() => setPreferDemoEngine(true)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                preferDemoEngine || !geminiConfigured
                  ? 'bg-white text-[#1B241E] shadow-xs'
                  : 'text-[#57635A]'
              }`}
            >
              {t('ডেমো অর্কেস্ট্রেটর ইঞ্জিন', 'Deterministic Demo Engine')}
            </button>
          </div>
        </div>

        {/* Sample Prompts */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#57635A]">
            {t('দ্রুত পরীক্ষার জন্য নমুনা প্রশ্ন নির্বাচন করুন:', 'Quick sample prompts:')}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {SAMPLE_PROMPTS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setQuery(t(p.bn, p.en))}
                className="text-left p-3 text-xs text-[#1B241E] bg-[#FAF9F5] hover:bg-stone-100 border border-stone-200 rounded-lg transition-colors cursor-pointer"
              >
                {t(p.bn, p.en)}
              </button>
            ))}
          </div>
        </div>

        {/* Query Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <label htmlFor="krishi-ai-query" className="block text-sm font-medium text-[#1B241E]">
            {t('বাংলা বা ইংরেজিতে আপনার খামার বিষয়ক প্রশ্ন লিখুন', 'Ask your farming question in Bangla or English')}
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <textarea
              id="krishi-ai-query"
              rows={3}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(
                'যেমন: আমার বোরো ধানে সেচ দেওয়ার সঠিক সময় কখন এবং কত ইউরিয়া প্রয়োজন?',
                'Example: When should I irrigate my Boro rice using AWD, and how can I check blast risk?'
              )}
              className="flex-1 rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-[#1B241E] focus:outline-none focus:ring-2 focus:ring-[#15613B]"
            />
            <button
              type="submit"
              disabled={loading}
              className="sm:w-44 px-5 py-3 bg-[#15613B] hover:bg-[#0F4C2D] disabled:opacity-60 text-white text-sm font-medium rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
              {loading ? t('বিশ্লেষণ চলছে...', 'Orchestrating...') : t('পরামর্শ নিন', 'Run Agents')}
            </button>
          </div>
          {error && (
            <div role="alert" className="text-xs text-red-700 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </form>

        <p className="text-xs text-[#57635A]">
          {t(
            `সক্রিয় খামার প্রেক্ষাপট: ${farmer.districtBn} (${farmer.upazilaBn}) · সম্মতি স্মৃতি: ${farmer.consentMemoryStorage ? 'চালু' : 'বন্ধ'}`,
            `Active Farm Context: ${farmer.districtEn} (${farmer.upazilaEn}) · Memory Consent: ${farmer.consentMemoryStorage ? 'Enabled' : 'Disabled'}`
          )}
        </p>
      </div>

      {/* Multi-Agent Response Output */}
      {result && (
        <div className="space-y-6">
          {/* Execution Disclosure Banner */}
          <div className="bg-[#F4F2EC] border border-stone-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="text-[#1B241E] font-medium">
              {result.executionMode === 'live_gemini'
                ? t(`লাইভ এআই মডেল: ${result.modelUsed}`, `Live AI Model: ${result.modelUsed}`)
                : t(`ডেমো সিমুলেশন ইঞ্জিন: ${result.modelUsed}`, `Deterministic Demo Engine: ${result.modelUsed}`)}
              <span className="text-[#57635A] font-normal ml-2 tabular-nums">
                · {result.latencyMs}ms · {result.routedAgents.length}/8 {t('এজেন্ট সক্রিয়', 'agents active')}
              </span>
            </div>
            {result.fallbackReason && (
              <span className="text-[#57635A]">{result.fallbackReason}</span>
            )}
          </div>

          {/* Primary Answer & Step-by-Step Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white border border-stone-200 rounded-xl p-6 space-y-5">
              <div className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#1B241E]">
                  {t('সমন্বিত কৃষি পরামর্শ', 'Synthesized Agronomic Guidance')}
                </h2>
                <p className="text-sm text-[#1B241E] leading-relaxed">{result.answerSummary}</p>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-stone-100">
                <h3 className="text-sm font-semibold text-[#1B241E]">
                  {t('ধাপে ধাপে করণীয়', 'Step-by-Step Recommendations')}
                </h3>
                <ol className="space-y-2 list-decimal list-inside text-sm text-[#1B241E]">
                  {result.stepByStepRecommendations.map((step, i) => (
                    <li key={i} className="leading-relaxed">
                      {step.replace(/^\d+[\.)]\s*/, '')}
                    </li>
                  ))}
                </ol>
              </div>

              {result.clarifyingQuestions.length > 0 && (
                <div className="space-y-2 pt-4 border-t border-stone-100">
                  <h3 className="text-sm font-semibold text-[#1B241E]">
                    {t('আরও নির্ভুল পরামর্শের জন্য সম্পূরক প্রশ্ন', 'Clarifying Questions')}
                  </h3>
                  <ul className="space-y-1.5 text-sm text-[#57635A] list-disc list-inside">
                    {result.clarifyingQuestions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Safety & Uncertainty Verification */}
              <div className="p-4 rounded-lg bg-[#FAF9F5] border border-stone-200 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#15613B]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{t('নিরাপত্তা ও অনিশ্চয়তা যাচাইকরণ', 'Safety & Uncertainty Verification')}</span>
                </div>
                <p className="text-xs text-[#1B241E]">{result.uncertaintyAssessment}</p>
                {result.safetyVerification.warnings.map((w, i) => (
                  <p key={i} className="text-xs text-amber-800 font-medium">
                    {w}
                  </p>
                ))}
                <p className="text-xs text-[#57635A]">{result.safetyVerification.escalationAdvice}</p>
              </div>

              {/* Follow-up Action Integration */}
              {result.suggestedFollowUpTask && (
                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-stone-100">
                  <div className="text-xs text-[#1B241E]">
                    <span className="font-semibold">{t('ফলো-আপ এজেন্ট প্রস্তাব:', 'Follow-up Agent Suggestion:')} </span>
                    {t(result.suggestedFollowUpTask.titleBn, result.suggestedFollowUpTask.titleEn)} ({result.suggestedFollowUpTask.dueDate})
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveFollowUp}
                    disabled={taskAdded}
                    className="px-3.5 py-2 text-xs font-medium rounded-lg border border-[#15613B] text-[#15613B] hover:bg-[#15613B] hover:text-white disabled:opacity-60 transition-colors inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    {taskAdded ? t('কাজের তালিকায় যুক্ত হয়েছে', 'Added to Workflow Tasks') : t('কাজের তালিকায় যোগ করুন', 'Add to Tasks')}
                  </button>
                </div>
              )}
            </div>

            {/* Right Column: 8-Agent Execution Trace & Citations */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-3">
                <h3 className="text-sm font-semibold text-[#1B241E] flex items-center gap-2">
                  <Bot className="w-4 h-4 text-[#15613B]" />
                  <span>{t('৮-এজেন্ট অর্কেস্ট্রেশন ট্রেস', '8-Agent Execution Trace')}</span>
                </h3>
                <div className="divide-y divide-stone-100">
                  {result.agentContributions.map((c) => (
                    <div key={c.agent} className="py-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className={c.status === 'executed' ? 'font-semibold text-[#1B241E]' : 'text-[#57635A]'}>
                          {c.agent}
                        </span>
                        <span className={c.status === 'executed' ? 'text-[#15613B] font-medium' : 'text-[#57635A]'}>
                          {c.status === 'executed' ? t('সক্রিয়', 'Executed') : t('স্থগিত', 'Skipped')}
                        </span>
                      </div>
                      <p className="text-[#57635A] mt-0.5">{c.summary}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-3">
                <h3 className="text-sm font-semibold text-[#1B241E] flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#15613B]" />
                  <span>{t('উদ্ধৃত জ্ঞানসূত্র (RAG)', 'Knowledge Citations (RAG)')}</span>
                </h3>
                {result.citations.length === 0 ? (
                  <p className="text-xs text-[#57635A]">{t('সরাসরি কোনো নথি পাওয়া যায়নি।', 'No matching articles cited.')}</p>
                ) : (
                  <ul className="space-y-3">
                    {result.citations.map((cit) => (
                      <li key={cit.id} className="text-xs border-b border-stone-100 pb-2.5 last:border-b-0 last:pb-0">
                        <div className="font-medium text-[#1B241E]">{cit.title}</div>
                        <div className="text-[#57635A] mt-0.5">
                          {cit.publisher} · {cit.date}
                        </div>
                        <a
                          href={cit.referenceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#15613B] hover:underline mt-0.5 inline-block"
                        >
                          {t('উৎস দেখুন', 'Reference Portal')}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

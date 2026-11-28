import { ArrowRight, CloudRain, Sprout, TrendingUp, Wallet, AlertTriangle, CheckSquare, Sparkles } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import { formatBdt, formatNum } from '../../lib/i18n';
import {
  BANGLADESH_LOCATIONS,
  SAMPLE_MARKET_PRICES,
  getBanglaAgriculturalSeason,
} from '../../lib/climateMarketData';
import {
  BANGLADESH_CROP_SCENARIOS,
  calculateFarmBudget,
  fromDecimals,
  scaleScenarioToLand,
} from '../../lib/economics';
import type { FarmerProfile, WorkflowTask, WorkspaceTab } from '../../types/workspace';

interface DashboardOverviewProps {
  farmer: FarmerProfile;
  tasks: WorkflowTask[];
  onNavigateTab: (tab: WorkspaceTab) => void;
  onToggleTask: (taskId: string) => void;
}

export function DashboardOverview({
  farmer,
  tasks,
  onNavigateTab,
  onToggleTask,
}: DashboardOverviewProps) {
  const { lang, t } = useLang();
  const season = getBanglaAgriculturalSeason();
  const location =
    BANGLADESH_LOCATIONS.find((l) => l.id === farmer.locationId) || BANGLADESH_LOCATIONS[0];

  const totalBigha = Number(fromDecimals(farmer.totalLandDecimals, 'bigha').toFixed(2));
  const pendingTasks = tasks.filter((item) => !item.completed);
  const completedCount = tasks.filter((item) => item.completed).length;

  // Baseline estimated cultivation budget scaled to farmer land
  const sampleBudget = calculateFarmBudget(
    scaleScenarioToLand(BANGLADESH_CROP_SCENARIOS[0], Math.max(0.5, totalBigha), 'bigha')
  );

  const marketSnap =
    SAMPLE_MARKET_PRICES.find((m) => m.districtEn === farmer.districtEn) ||
    SAMPLE_MARKET_PRICES[0];

  const watchCrops = farmer.crops.filter((c) => c.healthStatus !== 'healthy');

  return (
    <div className="space-y-6">
      {/* Farm Context Header Strip */}
      <div className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#57635A]">
            {t(farmer.roleLabelBn, farmer.roleLabelEn)} · {t(season.banglaMonthApproxBn, season.banglaMonthApproxEn)} · {t(season.seasonBn, season.seasonEn)}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1B241E] tracking-tight">
            {t(farmer.nameBn, farmer.nameEn)}
          </h1>
          <p className="text-sm text-[#57635A]">
            {t(
              `${farmer.upazilaBn}, ${farmer.districtBn} · মোট জমি: ${formatNum(totalBigha, 'bn')} বিঘা (${formatNum(farmer.totalLandDecimals, 'bn')} শতাংশ) · ${farmer.soilTypeBn}`,
              `${farmer.upazilaEn}, ${farmer.districtEn} · Total Land: ${totalBigha} Bigha (${farmer.totalLandDecimals} Decimals) · ${farmer.soilTypeEn}`
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateTab('doctor')}
            className="px-4 py-2.5 text-sm font-medium rounded-lg border border-stone-300 bg-white text-[#1B241E] hover:bg-stone-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            {t('ফসলের রোগ পরীক্ষা করুন', 'Run Crop Doctor')}
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('assistant')}
            className="px-4 py-2.5 text-sm font-medium rounded-lg bg-[#15613B] hover:bg-[#0F4C2D] text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            {t('কৃষি এআই-কে জিজ্ঞাসা করুন', 'Ask Krishi AI')}
          </button>
        </div>
      </div>

      {/* 4 Key Operational Summary Cards — each links directly to its workspace module */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab('climate')}
          className="text-left bg-white border border-stone-200 hover:border-[#15613B]/50 rounded-xl p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-[#57635A] mb-2">
            <span>{t('জলবায়ু ও বন্যা ঝুঁকি (নমুনা)', 'Climate & Flood Risk (Sample)')}</span>
            <CloudRain className="w-4 h-4 text-[#15613B]" />
          </div>
          <div className="text-xl font-bold text-[#1B241E] tabular-nums">
            {t(
              location.floodRiskLevel === 'High'
                ? 'উচ্চ ঝুঁকি'
                : location.floodRiskLevel === 'Moderate'
                  ? 'মাঝারি ঝুঁকি'
                  : 'নিম্ন ঝুঁকি',
              `${location.floodRiskLevel} Risk`
            )}
          </div>
          <p className="mt-1.5 text-xs text-[#57635A] line-clamp-2">
            {t(
              `${location.upazilaBn} · সর্বোচ্চ ${formatNum(location.sampleSeries[0].tempMaxC, 'bn')}°সে · আর্দ্রতা ${formatNum(location.sampleSeries[0].humidityPct, 'bn')}%`,
              `${location.upazilaEn} · High ${location.sampleSeries[0].tempMaxC}°C · Humidity ${location.sampleSeries[0].humidityPct}%`
            )}
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#15613B] group-hover:underline">
            {t('প্রস্তুতি তালিকা দেখুন', 'Open Climate Readiness')}
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('economics')}
          className="text-left bg-white border border-stone-200 hover:border-[#15613B]/50 rounded-xl p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-[#57635A] mb-2">
            <span>{t('আনুমানিক চাষাবাদ ব্যয় (নমুনা)', 'Est. Cultivation Cost (Sample)')}</span>
            <Wallet className="w-4 h-4 text-[#15613B]" />
          </div>
          <div className="text-xl font-bold text-[#1B241E] tabular-nums">
            {formatBdt(sampleBudget.totalCostBdt, lang)}
          </div>
          <p className="mt-1.5 text-xs text-[#57635A]">
            {t(
              `ব্রেক-ইভেন দর: ${formatBdt(sampleBudget.breakEvenPricePerKgBdt, 'bn')}/কেজি (${formatNum(totalBigha, 'bn')} বিঘায়)`,
              `Break-even: ৳${sampleBudget.breakEvenPricePerKgBdt}/kg across ${totalBigha} bigha`
            )}
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#15613B] group-hover:underline">
            {t('বাজেট হিসাব করুন', 'Open Farm Budget')}
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('market')}
          className="text-left bg-white border border-stone-200 hover:border-[#15613B]/50 rounded-xl p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-[#57635A] mb-2">
            <span>{t('বাজারদর নির্দেশক (নমুনা)', 'Market Reference (Sample)')}</span>
            <TrendingUp className="w-4 h-4 text-[#15613B]" />
          </div>
          <div className="text-xl font-bold text-[#1B241E] tabular-nums">
            {formatBdt(marketSnap.wholesalePricePerKgBdt, lang)}/{t('কেজি', 'kg')}
          </div>
          <p className="mt-1.5 text-xs text-[#57635A] line-clamp-2">
            {t(marketSnap.marketBn, marketSnap.marketEn)} · {t(marketSnap.cropNameBn, marketSnap.cropNameEn)}
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#15613B] group-hover:underline">
            {t('বাজার তুলনা করুন', 'Compare Markets')}
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('doctor')}
          className="text-left bg-white border border-stone-200 hover:border-[#15613B]/50 rounded-xl p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-[#57635A] mb-2">
            <span>{t('ফসলের স্বাস্থ্য সতর্কতা', 'Crop Health Alerts')}</span>
            <AlertTriangle className={`w-4 h-4 ${watchCrops.length > 0 ? 'text-amber-700' : 'text-[#15613B]'}`} />
          </div>
          <div className="text-xl font-bold text-[#1B241E] tabular-nums">
            {t(
              `${formatNum(watchCrops.length, 'bn')}টি পর্যবেক্ষণ`,
              `${watchCrops.length} Plot(s) on Watch`
            )}
          </div>
          <p className="mt-1.5 text-xs text-[#57635A]">
            {watchCrops.length > 0
              ? t(watchCrops[0].cropNameBn, watchCrops[0].cropNameEn)
              : t('সব ফসল স্বাভাবিক অবস্থায় আছে', 'All registered plots nominal')}
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#15613B] group-hover:underline">
            {t('রোগ নির্ণয় ও ছবি পরীক্ষা', 'Diagnose Symptoms')}
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>
      </div>

      {/* Main 2-column detail grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Registered Crops & Growth Stage Overview */}
        <section className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#1B241E]">
                {t('নিবন্ধিত ফসল ও বৃদ্ধির ধাপ', 'Registered Crops & Growth Stages')}
              </h2>
              <p className="text-xs text-[#57635A]">
                {t('আপনার খামারের চলমান ফসল ও জমি বিভাজন', 'Active plot allocations and phenological stage')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('memory')}
              className="text-xs font-medium text-[#15613B] hover:underline whitespace-nowrap cursor-pointer"
            >
              {t('তথ্য সম্পাদনা', 'Edit Farm Profile')}
            </button>
          </div>

          <div className="divide-y divide-stone-100">
            {farmer.crops.map((crop) => {
              const cropBigha = Number(fromDecimals(crop.areaDecimals, 'bigha').toFixed(2));
              return (
                <div
                  key={crop.id}
                  className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Sprout className="w-4 h-4 text-[#15613B] shrink-0" />
                      <span className="font-semibold text-sm text-[#1B241E]">
                        {t(crop.cropNameBn, crop.cropNameEn)}
                      </span>
                    </div>
                    <p className="text-xs text-[#57635A]">
                      {t(crop.growthStageBn, crop.growthStageEn)} · {t('রোপণ:', 'Planted:')} {crop.plantingDate}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs tabular-nums">
                    <span className="text-[#1B241E] font-medium">
                      {t(
                        `${formatNum(cropBigha, 'bn')} বিঘা (${formatNum(crop.areaDecimals, 'bn')} শতক)`,
                        `${cropBigha} Bigha (${crop.areaDecimals} dec)`
                      )}
                    </span>
                    <span
                      className={`font-semibold ${
                        crop.healthStatus === 'healthy'
                          ? 'text-[#15613B]'
                          : crop.healthStatus === 'watch'
                            ? 'text-amber-700'
                            : 'text-red-700'
                      }`}
                    >
                      {crop.healthStatus === 'healthy'
                        ? t('স্বাভাবিক', 'Healthy')
                        : crop.healthStatus === 'watch'
                          ? t('নজরদারি প্রয়োজন', 'Monitor')
                          : t('সতর্কতা', 'Alert')}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* AI Recommendations & Recent Activity */}
          <div className="pt-4 border-t border-stone-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#1B241E] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#15613B]" />
                {t('সাম্প্রতিক এআই পরামর্শ ও ইতিহাস', 'Recent AI Recommendations')}
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab('assistant')}
                className="text-xs font-medium text-[#15613B] hover:underline cursor-pointer"
              >
                {t('নতুন প্রশ্ন করুন', 'Open AI Workspace')}
              </button>
            </div>
            {farmer.previousRecommendations.length === 0 ? (
              <p className="text-xs text-[#57635A]">
                {t(
                  'এখনো কোনো সংরক্ষিত পরামর্শ নেই। কৃষি এআই বা ক্রপ ডক্টর ব্যবহার করে পরামর্শ তৈরি করুন।',
                  'No stored recommendations yet. Use Krishi AI or Crop Doctor to generate contextual steps.'
                )}
              </p>
            ) : (
              <ul className="space-y-2">
                {farmer.previousRecommendations.slice(0, 3).map((rec) => (
                  <li key={rec.id} className="text-xs text-[#1B241E] bg-[#FAF9F5] border border-stone-200 rounded-lg p-3">
                    <div className="text-[#57635A] mb-1">
                      {rec.agent} · {rec.date} · {rec.completed ? t('সম্পন্ন', 'Completed') : t('চলমান', 'Pending')}
                    </div>
                    <div>{t(rec.summaryBn, rec.summaryEn)}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Upcoming Agricultural Activities & Workflows */}
        <section className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#1B241E]">
                {t('আসন্ন কৃষি কাজ ও ফলো-আপ', 'Upcoming Activities & Follow-ups')}
              </h2>
              <p className="text-xs text-[#57635A] tabular-nums">
                {t(
                  `${formatNum(pendingTasks.length, 'bn')}টি বাকি · ${formatNum(completedCount, 'bn')}টি সম্পন্ন`,
                  `${pendingTasks.length} pending · ${completedCount} completed`
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('workflows')}
              className="text-xs font-medium text-[#15613B] hover:underline whitespace-nowrap cursor-pointer"
            >
              {t('সব কাজ দেখুন', 'Manage Tasks')}
            </button>
          </div>

          {tasks.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#57635A] border border-dashed border-stone-300 rounded-lg">
              {t('কোনো সক্রিয় কাজ নেই। কাজের তালিকা ট্যাবে নতুন রিমাইন্ডার যোগ করুন।', 'No tasks scheduled yet.')}
            </div>
          ) : (
            <div className="space-y-2.5">
              {tasks.slice(0, 5).map((task) => (
                <div
                  key={task.id}
                  className="flex items-start gap-3 p-3 rounded-lg border border-stone-200 bg-[#FAF9F5]"
                >
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    aria-label={t(`কাজ পরিবর্তন: ${task.titleBn}`, `Toggle task: ${task.titleEn}`)}
                    className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                      task.completed
                        ? 'bg-[#15613B] border-[#15613B] text-white'
                        : 'bg-white border-stone-400 hover:border-[#15613B]'
                    }`}
                  >
                    {task.completed && <CheckSquare className="w-3.5 h-3.5" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-medium ${
                        task.completed ? 'line-through text-[#57635A]' : 'text-[#1B241E]'
                      }`}
                    >
                      {t(task.titleBn, task.titleEn)}
                    </p>
                    <p className="text-xs text-[#57635A] mt-0.5 tabular-nums">
                      {task.dueDate} · {task.source} ·{' '}
                      <span
                        className={
                          task.priority === 'high'
                            ? 'text-red-700 font-medium'
                            : task.priority === 'medium'
                              ? 'text-amber-700 font-medium'
                              : 'text-[#57635A]'
                        }
                      >
                        {task.priority === 'high'
                          ? t('জরুরি', 'High')
                          : task.priority === 'medium'
                            ? t('মাঝারি', 'Medium')
                            : t('সাধারণ', 'Low')}
                      </span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-stone-200 flex items-center justify-between text-xs text-[#57635A]">
            <button
              type="button"
              onClick={() => onNavigateTab('knowledge')}
              className="font-medium text-[#15613B] hover:underline cursor-pointer"
            >
              {t('বাংলাদেশ কৃষি জ্ঞানভান্ডার (BRRI/BARI)', 'Browse Knowledge Library')}
            </button>
            <span>{t('কল সেন্টার: ১৬১২৩', 'Helpline: 16123')}</span>
          </div>
        </section>
      </div>
    </div>
  );
}

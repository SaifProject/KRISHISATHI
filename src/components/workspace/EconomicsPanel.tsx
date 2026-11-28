import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useLang } from '../../context/LangContext';
import {
  BANGLADESH_CROP_SCENARIOS,
  calculateFarmBudget,
  scaleScenarioToLand,
  type FarmBudgetInput,
  type LandUnit,
} from '../../lib/economics';
import { formatBdt, formatNum } from '../../lib/i18n';

export function EconomicsPanel() {
  const { lang, t } = useLang();
  const [input, setInput] = useState<FarmBudgetInput>(() =>
    scaleScenarioToLand(BANGLADESH_CROP_SCENARIOS[0], 2, 'bigha')
  );

  const result = useMemo(() => calculateFarmBudget(input), [input]);

  const comparisonData = useMemo(() => {
    return BANGLADESH_CROP_SCENARIOS.map((sc) => {
      const scaled = scaleScenarioToLand(sc, input.landArea, input.landUnit);
      const calc = calculateFarmBudget(scaled);
      return {
        name: lang === 'bn' ? sc.cropNameBn.split(' ')[0] : sc.cropNameEn.split(' ')[0],
        cost: calc.totalCostBdt,
        revenue: calc.expectedRevenueBdt,
        profit: calc.netProfitBdt,
      };
    });
  }, [input.landArea, input.landUnit, lang]);

  function applyPreset(scenarioId: string) {
    const found = BANGLADESH_CROP_SCENARIOS.find((s) => s.id === scenarioId);
    if (!found) return;
    setInput(scaleScenarioToLand(found, input.landArea, input.landUnit));
  }

  function updateNumber(field: keyof FarmBudgetInput, val: string) {
    const num = Math.max(0, Number(val) || 0);
    setInput((prev) => ({ ...prev, [field]: num }));
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#1B241E]">
              {t('খামার অর্থনীতি ও বাজেট পরিকল্পনা', 'Farm Economics & Crop Budget Planner')}
            </h1>
            <p className="text-sm text-[#57635A] mt-0.5">
              {t(
                'বিঘা/শতাংশ রূপান্তর (১ বিঘা = ৩৩ শতাংশ), উৎপাদন ব্যয়, ব্রেক-ইভেন দর এবং ফসল তুলনা। আপনার প্রদত্ত তথ্য ও আনুমানিক হিসাব স্পষ্টভাবে আলাদা রাখা হয়েছে।',
                'Supports BDT, Bigha (1 bigha = 33 decimals), and Maund (40 kg). User assumptions and calculated estimates are clearly separated.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {BANGLADESH_CROP_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => applyPreset(sc.id)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-300 bg-[#FAF9F5] hover:bg-stone-100 text-[#1B241E] transition-colors cursor-pointer whitespace-nowrap"
              >
                {t(sc.cropNameBn, sc.cropNameEn)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2 border-t border-stone-200">
          {/* Left: User-Provided Assumptions */}
          <div className="lg:col-span-6 space-y-4 rounded-xl p-5 bg-[#FAF9F5]">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#1B241E]">
                {t('১. কৃষকের প্রদত্ত হিসাব (Assumptions)', '1. Farmer Assumptions')}
              </h2>
              <span className="text-xs text-[#57635A]">
                {t(input.cropNameBn, input.cropNameEn)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="econ-area" className="block text-xs font-medium text-[#57635A] mb-1">
                  {t('জমির পরিমাণ', 'Land Area')}
                </label>
                <input
                  id="econ-area"
                  type="number"
                  min={0.1}
                  step={0.1}
                  value={input.landArea}
                  onChange={(e) => updateNumber('landArea', e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="econ-unit" className="block text-xs font-medium text-[#57635A] mb-1">
                  {t('একক', 'Unit')}
                </label>
                <select
                  id="econ-unit"
                  value={input.landUnit}
                  onChange={(e) => setInput((prev) => ({ ...prev, landUnit: e.target.value as LandUnit }))}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="bigha">{t('বিঘা (৩৩ শতাংশ)', 'Bigha (33 dec)')}</option>
                  <option value="decimal">{t('শতাংশ (Decimal)', 'Decimal')}</option>
                  <option value="acre">{t('একর (১০০ শতাংশ)', 'Acre (100 dec)')}</option>
                  <option value="hectare">{t('হেক্টর', 'Hectare')}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { key: 'seedCostBdt' as const, labelBn: 'বীজ খরচ (৳)', labelEn: 'Seed Cost (৳)' },
                { key: 'fertilizerCostBdt' as const, labelBn: 'সার খরচ (৳)', labelEn: 'Fertilizer (৳)' },
                { key: 'laborCostBdt' as const, labelBn: 'শ্রমিক মজুরি (৳)', labelEn: 'Labor Cost (৳)' },
                { key: 'irrigationCostBdt' as const, labelBn: 'সেচ খরচ (৳)', labelEn: 'Irrigation (৳)' },
                { key: 'transportCostBdt' as const, labelBn: 'পরিবহন খরচ (৳)', labelEn: 'Transport (৳)' },
                { key: 'otherCostBdt' as const, labelBn: 'অন্যান্য খরচ (৳)', labelEn: 'Other Costs (৳)' },
              ].map((field) => (
                <div key={field.key}>
                  <label htmlFor={`econ-${field.key}`} className="block text-xs font-medium text-[#57635A] mb-1">
                    {t(field.labelBn, field.labelEn)}
                  </label>
                  <input
                    id={`econ-${field.key}`}
                    type="number"
                    min={0}
                    value={input[field.key]}
                    onChange={(e) => updateNumber(field.key, e.target.value)}
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm tabular-nums"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-stone-200">
              <div>
                <label htmlFor="econ-yield" className="block text-xs font-medium text-[#57635A] mb-1">
                  {t('সম্ভাব্য ফলন (কেজি)', 'Expected Yield (kg)')}
                </label>
                <input
                  id="econ-yield"
                  type="number"
                  min={0}
                  value={input.expectedYieldKg}
                  onChange={(e) => updateNumber('expectedYieldKg', e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="econ-price" className="block text-xs font-medium text-[#57635A] mb-1">
                  {t('সম্ভাব্য বিক্রয় দর (৳/কেজি)', 'Est. Price (৳/kg)')}
                </label>
                <input
                  id="econ-price"
                  type="number"
                  min={0}
                  step={0.5}
                  value={input.estimatedSellingPricePerKgBdt}
                  onChange={(e) => updateNumber('estimatedSellingPricePerKgBdt', e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm tabular-nums"
                />
              </div>
            </div>
          </div>

          {/* Right: Calculated Estimates */}
          <div className="lg:col-span-6 space-y-4 p-2 sm:p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#1B241E]">
                {t('২. হিসাবকৃত ফলাফল (Calculated Estimates)', '2. Calculated Financial Estimates')}
              </h2>
              <span className="text-xs text-[#57635A] tabular-nums">
                {formatNum(result.areaInBigha, lang)} {t('বিঘা', 'Bigha')} · {formatNum(result.areaInDecimals, lang)} {t('শতাংশ', 'Dec')}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 tabular-nums">
              <div className="p-3.5 rounded-lg bg-[#FAF9F5] border border-stone-200">
                <div className="text-xs text-[#57635A]">{t('মোট চাষাবাদ খরচ', 'Total Cultivation Cost')}</div>
                <div className="text-xl font-bold text-[#1B241E] mt-1">{formatBdt(result.totalCostBdt, lang)}</div>
                <div className="text-[11px] text-[#57635A] mt-0.5">
                  {formatBdt(result.costPerBighaBdt, lang)}/{t('বিঘা', 'bigha')}
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[#FAF9F5] border border-stone-200">
                <div className="text-xs text-[#57635A]">{t('সম্ভাব্য মোট আয়', 'Estimated Gross Revenue')}</div>
                <div className="text-xl font-bold text-[#1B241E] mt-1">{formatBdt(result.expectedRevenueBdt, lang)}</div>
                <div className="text-[11px] text-[#57635A] mt-0.5">
                  {formatNum(result.yieldInMaund, lang)} {t('মণ', 'maund')} · {formatBdt(result.estimatedPricePerMaundBdt, lang)}/{t('মণ', 'maund')}
                </div>
              </div>

              <div
                className={`p-3.5 rounded-lg border ${
                  result.isProfitable
                    ? 'bg-[#15613B]/5 border-[#15613B]/30'
                    : 'bg-red-50 border-red-200'
                }`}
              >
                <div className="text-xs text-[#57635A]">
                  {result.isProfitable ? t('সম্ভাব্য নিট লাভ', 'Estimated Net Profit') : t('সম্ভাব্য নিট ক্ষতি', 'Estimated Net Loss')}
                </div>
                <div
                  className={`text-xl font-bold mt-1 ${
                    result.isProfitable ? 'text-[#15613B]' : 'text-red-700'
                  }`}
                >
                  {formatBdt(result.netProfitBdt, lang)}
                </div>
                <div className="text-[11px] text-[#57635A] mt-0.5">
                  ROI: {formatNum(result.roiPercent, lang)}% · {t('মার্জিন:', 'Margin:')} {formatNum(result.profitMarginPercent, lang)}%
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[#FAF9F5] border border-stone-200">
                <div className="text-xs text-[#57635A]">{t('ব্রেক-ইভেন (খরচ ওঠানোর) দর', 'Break-Even Selling Price')}</div>
                <div className="text-xl font-bold text-[#1B241E] mt-1">
                  {formatBdt(result.breakEvenPricePerKgBdt, lang)}/{t('কেজি', 'kg')}
                </div>
                <div className="text-[11px] text-[#57635A] mt-0.5">
                  {formatBdt(result.breakEvenPricePerMaundBdt, lang)}/{t('মণ', 'maund')}
                </div>
              </div>
            </div>

            {/* Multi-Crop Scenario Comparison Chart */}
            <div className="pt-2">
              <h3 className="text-xs font-semibold text-[#1B241E] mb-2">
                {t('একই জমিতে ফসল ভিত্তিক তুলনা (নমুনা ব্যয় ও আয়)', 'Multi-Crop Scenario Comparison (Same Land Area)')}
              </h3>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={comparisonData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#57635A' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#57635A' }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="cost" name={t('খরচ (৳)', 'Cost (৳)')} fill="#A8A29E" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="revenue" name={t('আয় (৳)', 'Revenue (৳)')} fill="#15613B" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

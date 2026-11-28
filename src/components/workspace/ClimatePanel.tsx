import { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { CloudRain, ShieldAlert, CheckSquare } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import { BANGLADESH_LOCATIONS } from '../../lib/climateMarketData';
import { formatNum } from '../../lib/i18n';

interface ClimatePanelProps {
  initialLocationId: string;
}

export function ClimatePanel({ initialLocationId }: ClimatePanelProps) {
  const { lang, t } = useLang();
  const [selectedId, setSelectedId] = useState(initialLocationId || BANGLADESH_LOCATIONS[0].id);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const location =
    BANGLADESH_LOCATIONS.find((l) => l.id === selectedId) || BANGLADESH_LOCATIONS[0];

  const chartData = location.sampleSeries.map((pt) => ({
    name: lang === 'bn' ? pt.dayBn : pt.dayEn,
    tempMax: pt.tempMaxC,
    tempMin: pt.tempMinC,
    rainMm: pt.rainfallMm,
  }));

  function toggleChecklist(idx: number) {
    const key = `${location.id}-${idx}`;
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <div className="space-y-6">
      {/* Freshness & Provenance Notice */}
      <div className="bg-amber-50/70 border border-amber-200 rounded-xl px-5 py-3.5 text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="font-semibold">
            {t('নমুনা জলবায়ু ও দুর্যোগ প্রোফাইল (লাইভ পূর্বাভাস নয়): ', 'Illustrative Sample Climate Profile (Not Live Forecast): ')}
          </span>
          {t(
            'কোনো বাহ্যিক আবহাওয়া API যুক্ত না থাকায় ঐতিহাসিক ধাঁচের দৃষ্টান্তমূলক তথ্য দেখানো হচ্ছে। সরকারি সতর্কবার্তার জন্য BMD ও BWDB/FFWC অনুসরণ করুন।',
            'External weather APIs are not connected; displaying clearly labeled historical-pattern sample series. Consult BMD and BWDB/FFWC for live alerts.'
          )}
        </div>
        <span className="font-mono text-[11px] shrink-0">
          {t('উৎস: AEZ নমুনা ডেটাসেট · ২৬-১১-২০২৬', 'Source: AEZ Sample · 2026-11-26')}
        </span>
      </div>

      {/* Location Selector + Flood Risk Overview */}
      <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#1B241E]">
              {t('জলবায়ু ও দুর্যোগ বুদ্ধিমত্তা', 'Climate & Disaster Intelligence')}
            </h1>
            <p className="text-sm text-[#57635A] mt-0.5">
              {location.aez} · {t('বিভাগ:', 'Division:')} {location.divisionEn}
            </p>
          </div>

          <div className="w-full md:w-72">
            <label htmlFor="climate-location" className="block text-xs font-medium text-[#57635A] mb-1">
              {t('জেলা ও উপজেলা নির্বাচন করুন', 'Select District & Upazila')}
            </label>
            <select
              id="climate-location"
              value={location.id}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-[#1B241E]"
            >
              {BANGLADESH_LOCATIONS.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {t(`${loc.districtBn} — ${loc.upazilaBn}`, `${loc.districtEn} — ${loc.upazilaEn}`)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Rainfall & Temperature Chart */}
          <div className="lg:col-span-7 border border-stone-200 rounded-xl p-4 bg-[#FAF9F5]">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-[#1B241E]">
                {t('৭-দিনের নমুনা তাপমাত্রা (°সে) ও বৃষ্টিপাত (মিমি)', '7-Day Sample Temperature (°C) & Rainfall (mm)')}
              </h2>
              <span className="text-xs text-[#57635A]">{t('নমুনা ধারা', 'Sample Series')}</span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#57635A' }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 12, fill: '#57635A' }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12, fill: '#57635A' }} />
                  <Tooltip />
                  <Bar
                    yAxisId="right"
                    dataKey="rainMm"
                    name={t('বৃষ্টিপাত (মিমি)', 'Rainfall (mm)')}
                    fill="#3B82F6"
                    radius={[4, 4, 0, 0]}
                    barSize={24}
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="tempMax"
                    name={t('সর্বোচ্চ তাপমাত্রা (°সে)', 'Max Temp (°C)')}
                    stroke="#15613B"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="tempMin"
                    name={t('সর্বনিম্ন তাপমাত্রা (°সে)', 'Min Temp (°C)')}
                    stroke="#B45309"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Crop-Specific Hazard Translation & Flood Awareness */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-4 rounded-xl border border-stone-200 bg-white space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#57635A] flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-amber-700" />
                  {t('আঞ্চলিক বন্যা ও জলবায়ু ঝুঁকি', 'Regional Flood & Hazard Awareness')}
                </span>
                <span
                  className={`font-semibold ${
                    location.floodRiskLevel === 'High'
                      ? 'text-red-700'
                      : location.floodRiskLevel === 'Moderate'
                        ? 'text-amber-700'
                        : 'text-[#15613B]'
                  }`}
                >
                  {t(
                    location.floodRiskLevel === 'High'
                      ? 'উচ্চ ঝুঁকি'
                      : location.floodRiskLevel === 'Moderate'
                        ? 'মাঝারি ঝুঁকি'
                        : 'নিম্ন ঝুঁকি',
                    `${location.floodRiskLevel} Risk`
                  )}
                </span>
              </div>
              <p className="text-sm text-[#1B241E] leading-relaxed">
                {t(location.climateHazardSummaryBn, location.climateHazardSummaryEn)}
              </p>
              <p className="text-xs text-[#57635A] pt-1">
                {t('প্রধান ফসল:', 'Key Crops:')}{' '}
                {(lang === 'bn' ? location.primaryCropsBn : location.primaryCropsEn).join(' · ')}
              </p>
            </div>

            <div className="p-4 rounded-xl border border-stone-200 bg-white space-y-3">
              <h3 className="text-sm font-semibold text-[#1B241E] flex items-center gap-2">
                <CloudRain className="w-4 h-4 text-[#15613B]" />
                {t('কৃষকের করণীয় প্রস্তুতি চেকলিস্ট', 'Farmer Preparedness Checklist')}
              </h3>
              <div className="space-y-2">
                {(lang === 'bn'
                  ? location.climateActionChecklistBn
                  : location.climateActionChecklistEn
                ).map((item, idx) => {
                  const checked = Boolean(checkedItems[`${location.id}-${idx}`]);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleChecklist(idx)}
                      className="w-full text-left flex items-start gap-2.5 p-2.5 rounded-lg border border-stone-200 hover:bg-[#FAF9F5] transition-colors cursor-pointer"
                    >
                      <span
                        className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                          checked ? 'bg-[#15613B] border-[#15613B] text-white' : 'border-stone-400 bg-white'
                        }`}
                      >
                        {checked && <CheckSquare className="w-3 h-3" />}
                      </span>
                      <span className={`text-xs ${checked ? 'line-through text-[#57635A]' : 'text-[#1B241E]'}`}>
                        {item}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Sample Alert History Table */}
        <div className="pt-2">
          <h3 className="text-sm font-semibold text-[#1B241E] mb-3">
            {t('নমুনা দৈনিক পর্যবেক্ষণ সারণি', 'Sample Daily Observation Table')}
          </h3>
          <div className="overflow-x-auto border border-stone-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F2EC] text-[#57635A] border-b border-stone-200">
                <tr>
                  <th className="py-2.5 px-4 font-medium">{t('দিন', 'Day')}</th>
                  <th className="py-2.5 px-4 font-medium text-right">{t('সর্বোচ্চ (°সে)', 'Max (°C)')}</th>
                  <th className="py-2.5 px-4 font-medium text-right">{t('সর্বনিম্ন (°সে)', 'Min (°C)')}</th>
                  <th className="py-2.5 px-4 font-medium text-right">{t('বৃষ্টিপাত (মিমি)', 'Rain (mm)')}</th>
                  <th className="py-2.5 px-4 font-medium text-right">{t('আর্দ্রতা (%)', 'Humidity (%)')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 tabular-nums">
                {location.sampleSeries.map((pt, i) => (
                  <tr key={i} className="hover:bg-[#FAF9F5]">
                    <td className="py-2.5 px-4 font-medium text-[#1B241E]">{t(pt.dayBn, pt.dayEn)}</td>
                    <td className="py-2.5 px-4 text-right">{formatNum(pt.tempMaxC, lang)}°C</td>
                    <td className="py-2.5 px-4 text-right">{formatNum(pt.tempMinC, lang)}°C</td>
                    <td className="py-2.5 px-4 text-right">{formatNum(pt.rainfallMm, lang)}</td>
                    <td className="py-2.5 px-4 text-right">{formatNum(pt.humidityPct, lang)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

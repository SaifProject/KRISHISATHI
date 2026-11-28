import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useLang } from '../../context/LangContext';
import { SAMPLE_MARKET_PRICES } from '../../lib/climateMarketData';
import { formatBdt, formatNum } from '../../lib/i18n';
import { KG_PER_MAUND } from '../../lib/economics';

export function MarketPanel() {
  const { lang, t } = useLang();
  const [cropFilter, setCropFilter] = useState<string>('all');
  const [districtFilter, setDistrictFilter] = useState<string>('all');
  const [quantityMaund, setQuantityMaund] = useState<number>(25); // 25 maund = 1000 kg

  const filtered = useMemo(() => {
    return SAMPLE_MARKET_PRICES.filter((row) => {
      if (cropFilter !== 'all' && row.cropId !== cropFilter) return false;
      if (districtFilter !== 'all' && row.districtEn !== districtFilter) return false;
      return true;
    });
  }, [cropFilter, districtFilter]);

  const activeRecord = filtered[0] || SAMPLE_MARKET_PRICES[0];
  const quantityKg = Math.max(1, quantityMaund) * KG_PER_MAUND;

  const scenarios = useMemo(() => {
    return filtered.map((m) => {
      const grossRevenue = m.wholesalePricePerKgBdt * quantityKg;
      const transportCost = m.transportPerKgFromFarmBdt * quantityKg;
      const haatFee = Math.round(grossRevenue * 0.015); // 1.5% illustrative market handling
      const netProceeds = grossRevenue - transportCost - haatFee;
      return {
        record: m,
        grossRevenue,
        transportCost,
        haatFee,
        netProceeds,
        netPerKg: netProceeds / quantityKg,
      };
    });
  }, [filtered, quantityKg]);

  const bestScenario = scenarios.reduce(
    (best, cur) => (cur.netProceeds > best.netProceeds ? cur : best),
    scenarios[0]
  );

  return (
    <div className="space-y-6">
      <div className="bg-amber-50/70 border border-amber-200 rounded-xl px-5 py-3.5 text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="font-semibold">
            {t('স্বচ্ছ নমুনা বাজার ডেটাসেট (লাইভ বাজার ফিড নয়): ', 'Transparent Sample Market Dataset (Not Live Feed): ')}
          </span>
          {t(
            'কৃষি বিপণন অধিদপ্তরের (DAM) কাঠামো অনুসরণে নমুনা মূল্য প্রদর্শিত হয়েছে।',
            'Prices are illustrative benchmarks modeled on DAM market structures and are never fabricated as live quotes.'
          )}
        </div>
        <span className="font-mono text-[11px] shrink-0">{activeRecord.sampleDate}</span>
      </div>

      <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#1B241E]">
              {t('স্মার্ট বাজার বুদ্ধিমত্তা', 'Smart Market Intelligence')}
            </h1>
            <p className="text-sm text-[#57635A] mt-0.5">
              {t(
                'ফসল ও জেলাভিত্তিক বাজারদর তুলনা, পরিবহন ব্যয় এবং মণ/কেজি ভিত্তিক নিট আয় বিশ্লেষণ।',
                'Compare wholesale prices, transport deductions, historical trends, and net selling scenarios in BDT.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="mkt-crop" className="block text-xs font-medium text-[#57635A] mb-1">
                {t('ফসল', 'Crop')}
              </label>
              <select
                id="mkt-crop"
                value={cropFilter}
                onChange={(e) => setCropFilter(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                <option value="all">{t('সব ফসল', 'All Crops')}</option>
                <option value="boro-rice">{t('বোরো ধান', 'Boro Paddy / Rice')}</option>
                <option value="potato">{t('আলু', 'Potato')}</option>
                <option value="maize">{t('ভুট্টা', 'Maize')}</option>
                <option value="brinjal">{t('বেগুন', 'Brinjal')}</option>
              </select>
            </div>

            <div>
              <label htmlFor="mkt-district" className="block text-xs font-medium text-[#57635A] mb-1">
                {t('জেলা', 'District')}
              </label>
              <select
                id="mkt-district"
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                <option value="all">{t('সব জেলা', 'All Districts')}</option>
                <option value="Bogura">{t('বগুড়া', 'Bogura')}</option>
                <option value="Rangpur">{t('রংপুর', 'Rangpur')}</option>
                <option value="Rajshahi">{t('রাজশাহী', 'Rajshahi')}</option>
                <option value="Cumilla">{t('কুমিল্লা', 'Cumilla')}</option>
              </select>
            </div>

            <div>
              <label htmlFor="mkt-qty" className="block text-xs font-medium text-[#57635A] mb-1">
                {t('বিক্রয় পরিমাণ (মণ)', 'Quantity (Maund · ৪০ কেজি)')}
              </label>
              <input
                id="mkt-qty"
                type="number"
                min={1}
                max={500}
                value={quantityMaund}
                onChange={(e) => setQuantityMaund(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm tabular-nums"
              />
            </div>
          </div>
        </div>

        {/* Comparison Table */}
        {filtered.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-stone-300 rounded-xl text-sm text-[#57635A]">
            {t('নির্বাচিত ফিল্টারে কোনো নমুনা বাজার পাওয়া যায়নি।', 'No sample markets match these filters.')}
          </div>
        ) : (
          <div className="overflow-x-auto border border-stone-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F2EC] text-[#57635A] border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4 font-medium">{t('বাজার ও জেলা', 'Market & District')}</th>
                  <th className="py-3 px-4 font-medium">{t('ফসল ও জাত', 'Crop & Variety')}</th>
                  <th className="py-3 px-4 font-medium text-right">{t('পাইকারি/কেজি', 'Wholesale/kg')}</th>
                  <th className="py-3 px-4 font-medium text-right">{t('খুচরা/কেজি', 'Retail/kg')}</th>
                  <th className="py-3 px-4 font-medium text-right">{t('পরিবহন/কেজি', 'Transport/kg')}</th>
                  <th className="py-3 px-4 font-medium text-right">
                    {t(`নিট আয় (${formatNum(quantityMaund, 'bn')} মণ)`, `Net Proceeds (${quantityMaund} maund)`)}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 tabular-nums">
                {scenarios.map(({ record, netProceeds, netPerKg }) => {
                  const isBest = bestScenario && bestScenario.record.id === record.id && scenarios.length > 1;
                  return (
                    <tr key={record.id} className={isBest ? 'bg-[#15613B]/5' : 'hover:bg-[#FAF9F5]'}>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#1B241E]">{t(record.marketBn, record.marketEn)}</div>
                        <div className="text-[#57635A]">{t(record.districtBn, record.districtEn)}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-[#1B241E]">{t(record.cropNameBn, record.cropNameEn)}</div>
                        <div className="text-[#57635A]">{t(record.varietyBn, record.varietyEn)}</div>
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-[#1B241E]">
                        {formatBdt(record.wholesalePricePerKgBdt, lang)}
                      </td>
                      <td className="py-3 px-4 text-right text-[#57635A]">
                        {formatBdt(record.retailPricePerKgBdt, lang)}
                      </td>
                      <td className="py-3 px-4 text-right text-[#57635A]">
                        {formatBdt(record.transportPerKgFromFarmBdt, lang)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="font-bold text-[#15613B]">{formatBdt(netProceeds, lang)}</div>
                        <div className="text-[11px] text-[#57635A]">
                          {t(`নিট ~৳${formatNum(netPerKg.toFixed(1), 'bn')}/কেজি`, `Net ~৳${netPerKg.toFixed(1)}/kg`)}
                          {isBest ? ` · ${t('সর্বোত্তম বিকল্প', 'Best Net')}` : ''}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* 5-Week Historical Price Chart + Selling Scenario Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 border border-stone-200 rounded-xl p-4 bg-[#FAF9F5]">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-[#1B241E]">
                {t(
                  `৫-সপ্তাহের নমুনা মূল্য প্রবণতা — ${activeRecord.marketBn}`,
                  `5-Week Sample Price Trend — ${activeRecord.marketEn}`
                )}
              </h2>
              <span className="text-xs text-[#57635A]">{t('পাইকারি ৳/কেজি', 'Wholesale ৳/kg')}</span>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={activeRecord.weeklyHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                  <XAxis dataKey="week" tick={{ fontSize: 12, fill: '#57635A' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#57635A' }} domain={['auto', 'auto']} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="priceBdt"
                    name={t('পাইকারি দর (৳/কেজি)', 'Wholesale (৳/kg)')}
                    stroke="#15613B"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 border border-stone-200 rounded-xl p-5 space-y-3 bg-white">
            <h3 className="text-sm font-semibold text-[#1B241E]">
              {t('বিক্রয় পরিস্থিতি বিশ্লেষণ', 'Suggested Selling Scenario')}
            </h3>
            {bestScenario && (
              <div className="space-y-2.5 text-xs">
                <p className="text-[#1B241E] leading-relaxed">
                  {t(
                    `${formatNum(quantityMaund, 'bn')} মণ (${formatNum(quantityKg, 'bn')} কেজি) বিক্রয়ের ক্ষেত্রে নমুনা তথ্য অনুযায়ী ${bestScenario.record.marketBn} সর্বোচ্চ নিট আয় দেখাচ্ছে।`,
                    `For ${quantityMaund} maund (${quantityKg} kg), the sample dataset favors ${bestScenario.record.marketEn} after transport & 1.5% handling allowance.`
                  )}
                </p>
                <div className="border-t border-stone-100 pt-2.5 space-y-1.5 tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#57635A]">{t('মোট বিক্রয় মূল্য:', 'Gross Revenue:')}</span>
                    <span className="font-medium text-[#1B241E]">{formatBdt(bestScenario.grossRevenue, lang)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#57635A]">{t('পরিবহন ব্যয় (আনুমানিক):', 'Est. Transport Cost:')}</span>
                    <span className="text-red-700">- {formatBdt(bestScenario.transportCost, lang)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#57635A]">{t('হাট/আড়ত খরচ (১.৫% অনুমান):', 'Haat/Handling (1.5% est.):')}</span>
                    <span className="text-red-700">- {formatBdt(bestScenario.haatFee, lang)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-stone-200 text-sm font-bold text-[#15613B]">
                    <span>{t('আনুমানিক নিট প্রাপ্তি:', 'Estimated Net Proceeds:')}</span>
                    <span>{formatBdt(bestScenario.netProceeds, lang)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

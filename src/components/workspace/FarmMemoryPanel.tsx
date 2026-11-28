import React, { useEffect, useState } from 'react';
import { Download, Trash2, ShieldCheck, Save } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import { BANGLADESH_LOCATIONS } from '../../lib/climateMarketData';
import type { FarmerProfile, WorkflowTask } from '../../types/workspace';

interface FarmMemoryPanelProps {
  mode: 'demo' | 'live';
  farmer: FarmerProfile;
  tasks?: WorkflowTask[];
  onUpdateFarmer: (patch: Partial<FarmerProfile>) => Promise<void>;
  onDeleteMemory: () => Promise<void>;
}

export function FarmMemoryPanel({
  mode,
  farmer,
  tasks = [],
  onUpdateFarmer,
  onDeleteMemory,
}: FarmMemoryPanelProps) {
  const { t } = useLang();
  const [nameBn, setNameBn] = useState(farmer.nameBn);
  const [nameEn, setNameEn] = useState(farmer.nameEn);
  const [locationId, setLocationId] = useState(farmer.locationId);
  const [totalLandDecimals, setTotalLandDecimals] = useState(farmer.totalLandDecimals);
  const [soilTypeBn, setSoilTypeBn] = useState(farmer.soilTypeBn);
  const [consent, setConsent] = useState(farmer.consentMemoryStorage);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setNameBn(farmer.nameBn);
    setNameEn(farmer.nameEn);
    setLocationId(farmer.locationId);
    setTotalLandDecimals(farmer.totalLandDecimals);
    setSoilTypeBn(farmer.soilTypeBn);
    setConsent(farmer.consentMemoryStorage);
  }, [farmer]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      await onUpdateFarmer({
        nameBn,
        nameEn,
        locationId,
        totalLandDecimals,
        soilTypeBn,
        consentMemoryStorage: consent,
      });
      setNotice(
        t('আপনার খামার স্মৃতি ও সম্মতি তথ্য সংরক্ষিত হয়েছে।', 'Your farm profile and consent settings have been updated.')
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleExport() {
    let payload: unknown;
    if (mode === 'live') {
      payload = {
        exportedAt: new Date().toISOString(),
        mode,
        farmer,
        tasks,
      };
    } else {
      const res = await fetch(`/api/farm/export?mode=${mode}`);
      payload = await res.json();
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `krishisathi-farm-memory-${mode}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice(t('খামার তথ্য JSON ফাইল হিসেবে ডাউনলোড করা হয়েছে।', 'Farm memory exported as JSON.'));
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#1B241E]">
              {t('ব্যক্তিগত খামার স্মৃতি ও ডেটা সম্মতি', 'Personalized Farm Memory & Consent')}
            </h1>
            <p className="text-sm text-[#57635A] mt-0.5">
              {t(
                'আপনার খামারের তথ্য দেখুন, সংশোধন করুন, JSON হিসেবে রপ্তানি করুন অথবা মুছে ফেলুন। কোনো কৃষকের ব্যক্তিগত তথ্য অন্য কৃষকের উত্তরে ব্যবহার করা হয় না।',
                'View, edit, export, or delete your stored farm memory. Private records are strictly isolated per farmer and never shared across accounts.'
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExport}
              className="px-3.5 py-2 text-xs font-medium rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-[#1B241E] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {t('তথ্য এক্সপোর্ট (JSON)', 'Export JSON')}
            </button>
            {mode === 'live' && (
              <button
                type="button"
                onClick={() => setConfirmDelete((v) => !v)}
                className="px-3.5 py-2 text-xs font-medium rounded-lg border border-red-300 bg-red-50 hover:bg-red-100 text-red-800 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t('সব তথ্য মুছুন', 'Delete My Data')}
              </button>
            )}
          </div>
        </div>

        {confirmDelete && mode === 'live' && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-red-900">
            <span>
              {t(
                'আপনি কি নিশ্চিতভাবে আপনার সংরক্ষিত খামার স্মৃতি, রোগ নির্ণয়ের ইতিহাস ও কাজের তালিকা মুছে ফেলতে চান?',
                'Are you sure you want to permanently clear your stored farm profile, diagnosis history, and tasks?'
              )}
            </span>
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-1.5 rounded border border-stone-300 bg-white text-[#1B241E] cursor-pointer"
              >
                {t('বাতিল', 'Cancel')}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onDeleteMemory();
                  setConfirmDelete(false);
                  setNotice(t('আপনার সব খামার তথ্য মুছে ফেলা হয়েছে।', 'All personal farm memory records have been deleted.'));
                }}
                className="px-3 py-1.5 rounded bg-red-700 text-white font-medium cursor-pointer"
              >
                {t('নিশ্চিত মুছুন', 'Confirm Delete')}
              </button>
            </div>
          </div>
        )}

        {notice && (
          <div className="p-3.5 rounded-lg bg-[#15613B]/10 border border-[#15613B]/30 text-xs text-[#15613B] font-medium">
            {notice}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          {/* Consent Switch */}
          <div className="p-4 rounded-xl bg-[#FAF9F5] border border-stone-200 flex items-start gap-3">
            <input
              id="memory-consent-checkbox"
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-1 w-4 h-4 accent-[#15613B]"
            />
            <label htmlFor="memory-consent-checkbox" className="text-xs text-[#1B241E] space-y-1 cursor-pointer">
              <div className="font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#15613B]" />
                <span>
                  {t(
                    'স্পষ্ট সম্মতি: আমি আমার খামারের অবস্থান, ফসল ও পূর্বের পরামর্শ সংরক্ষণে সম্মতি দিচ্ছি',
                    'Explicit Consent: Store my farm location, crop profile, and past diagnosis history for contextual AI guidance'
                  )}
                </span>
              </div>
              <p className="text-[#57635A]">
                {t(
                  'জাতীয় পরিচয়পত্র বা ব্যাংক হিসাবের মতো সংবেদনশীল ব্যক্তিগত তথ্য এখানে সংরক্ষণ করা হয় না। যেকোনো সময় সম্মতি প্রত্যাহার বা তথ্য মুছে ফেলা যায়।',
                  'Data Minimization: Sensitive PII (NID, bank accounts) is never required or stored. You may revoke consent or erase records at any time.'
                )}
              </p>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="mem-name-bn" className="block text-xs font-medium text-[#57635A] mb-1">
                {t('খামারের নাম (বাংলা)', 'Farm / Household Name (Bangla)')}
              </label>
              <input
                id="mem-name-bn"
                type="text"
                value={nameBn}
                onChange={(e) => setNameBn(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="mem-name-en" className="block text-xs font-medium text-[#57635A] mb-1">
                {t('খামারের নাম (ইংরেজি)', 'Farm / Household Name (English)')}
              </label>
              <input
                id="mem-name-en"
                type="text"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="mem-location" className="block text-xs font-medium text-[#57635A] mb-1">
                {t('জেলা ও উপজেলা', 'District & Upazila')}
              </label>
              <select
                id="mem-location"
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                {BANGLADESH_LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {t(`${loc.districtBn} — ${loc.upazilaBn}`, `${loc.districtEn} — ${loc.upazilaEn}`)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="mem-land" className="block text-xs font-medium text-[#57635A] mb-1">
                {t('মোট জমির পরিমাণ (শতাংশ / Decimal)', 'Total Land Area (Decimals)')}
              </label>
              <input
                id="mem-land"
                type="number"
                min={1}
                step={0.5}
                value={totalLandDecimals}
                onChange={(e) => setTotalLandDecimals(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm tabular-nums"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="mem-soil" className="block text-xs font-medium text-[#57635A] mb-1">
                {t('মাটির ধরন', 'Soil Type')}
              </label>
              <input
                id="mem-soil"
                type="text"
                value={soilTypeBn}
                onChange={(e) => setSoilTypeBn(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 bg-[#15613B] hover:bg-[#0F4C2D] text-white text-sm font-medium rounded-lg inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? t('সংরক্ষণ হচ্ছে...', 'Saving...') : t('পরিবর্তন সংরক্ষণ করুন', 'Save Memory Settings')}
          </button>
        </form>
      </div>

      {/* Stored Diagnosis & Recommendation History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[#1B241E]">
            {t('পূর্বের রোগ নির্ণয়ের স্মৃতি', 'Stored Crop Diagnosis History')}
          </h2>
          {farmer.pastDiagnoses.length === 0 ? (
            <p className="text-xs text-[#57635A]">
              {t('কোনো সংরক্ষিত রোগ নির্ণয়ের তথ্য নেই।', 'No stored diagnosis records yet.')}
            </p>
          ) : (
            <ul className="space-y-2.5">
              {farmer.pastDiagnoses.map((d) => (
                <li key={d.id} className="p-3 rounded-lg bg-[#FAF9F5] border border-stone-200 text-xs">
                  <div className="font-semibold text-[#1B241E]">
                    {d.crop} · {d.date}
                  </div>
                  <p className="text-[#57635A] mt-1">{t(d.summaryBn, d.summaryEn)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[#1B241E]">
            {t('সংরক্ষিত পূর্ববর্তী পরামর্শসমূহ', 'Stored AI Recommendations')}
          </h2>
          {farmer.previousRecommendations.length === 0 ? (
            <p className="text-xs text-[#57635A]">
              {t('কোনো সংরক্ষিত পরামর্শ নেই।', 'No stored recommendations yet.')}
            </p>
          ) : (
            <ul className="space-y-2.5">
              {farmer.previousRecommendations.map((r) => (
                <li key={r.id} className="p-3 rounded-lg bg-[#FAF9F5] border border-stone-200 text-xs">
                  <div className="font-semibold text-[#1B241E]">
                    {r.agent} · {r.date}
                  </div>
                  <p className="text-[#57635A] mt-1">{t(r.summaryBn, r.summaryEn)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

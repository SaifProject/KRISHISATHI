import React, { useState } from 'react';
import { Upload, Stethoscope, ShieldAlert, PlusCircle, AlertCircle } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import { BANGLADESH_LOCATIONS } from '../../lib/climateMarketData';
import type { FarmerProfile, OrchestratorResponse, WorkflowTask } from '../../types/workspace';

interface CropDoctorPanelProps {
  mode: 'demo' | 'live';
  farmer: FarmerProfile;
  geminiConfigured: boolean;
  onAddTask: (task: Omit<WorkflowTask, 'id' | 'completed' | 'createdAt'>) => Promise<void>;
  onRecordDiagnosis?: (diag: {
    crop: string;
    summaryBn: string;
    summaryEn: string;
    confidence: string;
  }) => Promise<void>;
}

const SAMPLE_SPECIMENS = [
  {
    id: 'rice-blast',
    imageUrl: '/src/assets/images/crop_rice_blast_sample_1795837730027.jpg',
    cropName: 'Boro Rice (BRRI dhan89)',
    stageBn: 'কুশি ও কাইচ থোড় পর্যায়',
    stageEn: 'Active Tillering / Panicle Initiation',
    symptomsBn: 'ধানের পাতায় চোখের বা মাকু আকৃতির ধূসর কেন্দ্র ও বাদামি কিনারার দাগ দেখা যাচ্ছে। সকালের দিকে প্রচুর কুয়াশা ও আর্দ্রতা ছিল।',
    symptomsEn: 'Diamond-shaped gray-centered lesions with brown margins appearing on Boro rice leaves after humid foggy mornings.',
    labelBn: 'নমুনা ১: ধানের পাতা ব্লাস্ট',
    labelEn: 'Sample 1: Rice Leaf Blast',
  },
  {
    id: 'potato-blight',
    imageUrl: '/src/assets/images/crop_potato_blight_sample_1795837730256.jpg',
    cropName: 'Potato (Cardinal)',
    stageBn: 'কন্দ গঠন পর্যায়',
    stageEn: 'Tuber Bulking Stage',
    symptomsBn: 'আলু গাছের নিচের পাতায় কালচে ভেজা দাগ এবং পাতার চারপাশে হালকা হলদে ভাব দেখা যাচ্ছে।',
    symptomsEn: 'Dark brown water-soaked lesions with pale chlorotic edges on lower potato leaves after winter fog.',
    labelBn: 'নমুনা ২: আলুর মড়ক (লেট ব্লাইট)',
    labelEn: 'Sample 2: Potato Late Blight',
  },
];

export function CropDoctorPanel({
  mode,
  farmer,
  geminiConfigured,
  onAddTask,
  onRecordDiagnosis,
}: CropDoctorPanelProps) {
  const { lang, t } = useLang();
  const [cropName, setCropName] = useState('Boro Rice (BRRI dhan89)');
  const [district, setDistrict] = useState(farmer.districtEn);
  const [stage, setStage] = useState('Active Tillering');
  const [symptoms, setSymptoms] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | undefined>(undefined);
  const [imageMimeType, setImageMimeType] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [diagnosis, setDiagnosis] = useState<OrchestratorResponse | null>(null);
  const [taskAdded, setTaskAdded] = useState(false);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError(t('শুধুমাত্র JPEG, PNG বা WEBP ছবি আপলোড করা যাবে।', 'Only JPEG, PNG, or WEBP images are allowed.'));
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError(t('ছবির আকার ৪ মেগাবাইটের কম হতে হবে।', 'Image file must be under 4MB.'));
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setPreviewUrl(dataUrl);
      setImageBase64(dataUrl);
      setImageMimeType(file.type);
    };
    reader.readAsDataURL(file);
  }

  async function loadSampleSpecimen(sample: (typeof SAMPLE_SPECIMENS)[number]) {
    setError(null);
    setCropName(sample.cropName);
    setStage(t(sample.stageBn, sample.stageEn));
    setSymptoms(t(sample.symptomsBn, sample.symptomsEn));
    setPreviewUrl(sample.imageUrl);
    try {
      const resp = await fetch(sample.imageUrl);
      const blob = await resp.blob();
      const reader = new FileReader();
      reader.onload = () => {
        setImageBase64(String(reader.result || ''));
        setImageMimeType(blob.type || 'image/jpeg');
      };
      reader.readAsDataURL(blob);
    } catch {
      setImageBase64(undefined);
      setImageMimeType(undefined);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!symptoms.trim()) {
      setError(t('দয়া করে ফসলের লক্ষণ বাংলা বা ইংরেজিতে লিখুন অথবা একটি নমুনা ছবি নির্বাচন করুন।', 'Please describe symptoms or load a sample specimen before submitting.'));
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
          query: `Crop Doctor Screening — Crop: ${cropName}, District: ${district}, Stage: ${stage}. Symptoms: ${symptoms}`,
          lang,
          preferDemoEngine: !geminiConfigured,
          farmerContext: mode === 'live' ? farmer : undefined,
          cropDoctorContext: {
            cropName,
            district,
            cultivationStage: stage,
            imageBase64,
            imageMimeType,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Diagnosis request failed');
      }
      setDiagnosis(data);
      if (mode === 'live' && farmer.consentMemoryStorage && onRecordDiagnosis) {
        const summary = String(data.answerSummary || '').slice(0, 220);
        if (summary) {
          await onRecordDiagnosis({
            crop: cropName,
            summaryBn: summary,
            summaryEn: summary,
            confidence: String(data.uncertaintyAssessment || 'Moderate').slice(0, 90),
          });
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#1B241E]">
              {t('এআই ক্রপ ডক্টর — নিরাপদ রোগ স্ক্রিনিং', 'AI Crop Doctor — Safe Symptom Screening')}
            </h1>
            <p className="text-sm text-[#57635A] mt-1">
              {t(
                'ফসলের ছবি ও লক্ষণ বিশ্লেষণ করে সম্ভাব্য কারণ, অনিশ্চয়তা, নিরাপদ প্রতিরোধ ব্যবস্থা এবং কৃষি কর্মকর্তার পরামর্শ কখন নেবেন তা জানুন।',
                'Submit crop stage, location, symptom notes, and an optional leaf photo to review possible causes, uncertainty, and safe preventive actions.'
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            {SAMPLE_SPECIMENS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => loadSampleSpecimen(s)}
                className="px-3.5 py-2 text-xs font-medium rounded-lg border border-stone-300 bg-[#FAF9F5] hover:bg-stone-100 text-[#1B241E] transition-colors cursor-pointer whitespace-nowrap"
              >
                {t(s.labelBn, s.labelEn)}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="doc-crop" className="block text-xs font-medium text-[#1B241E] mb-1">
                  {t('ফসলের ধরন', 'Crop Type')}
                </label>
                <select
                  id="doc-crop"
                  value={cropName}
                  onChange={(e) => setCropName(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-[#1B241E]"
                >
                  <option value="Boro Rice (BRRI dhan89)">{t('বোরো ধান (ব্রি-৮৯)', 'Boro Rice (BRRI dhan89)')}</option>
                  <option value="Aman Rice (BRRI dhan49)">{t('আমন ধান (ব্রি-৪৯)', 'Aman Rice (BRRI dhan49)')}</option>
                  <option value="Potato (Cardinal)">{t('আলু (কার্ডিনাল)', 'Potato (Cardinal)')}</option>
                  <option value="Brinjal (Tal)">{t('বেগুন', 'Brinjal')}</option>
                  <option value="Hybrid Maize">{t('হাইব্রিড ভুট্টা', 'Hybrid Maize')}</option>
                </select>
              </div>

              <div>
                <label htmlFor="doc-district" className="block text-xs font-medium text-[#1B241E] mb-1">
                  {t('জেলা', 'District')}
                </label>
                <select
                  id="doc-district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-[#1B241E]"
                >
                  {BANGLADESH_LOCATIONS.map((loc) => (
                    <option key={loc.id} value={loc.districtEn}>
                      {t(loc.districtBn, loc.districtEn)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="doc-stage" className="block text-xs font-medium text-[#1B241E] mb-1">
                  {t('চাষাবাদের ধাপ', 'Cultivation Stage')}
                </label>
                <input
                  id="doc-stage"
                  type="text"
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-[#1B241E]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="doc-symptoms" className="block text-xs font-medium text-[#1B241E] mb-1">
                {t('লক্ষণের বিবরণ (বাংলা বা ইংরেজিতে)', 'Describe Symptoms (Bangla or English)')}
              </label>
              <textarea
                id="doc-symptoms"
                rows={4}
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder={t(
                  'পাতার রঙ, দাগের আকৃতি, কবে থেকে শুরু হয়েছে এবং জমিতে পানি কেমন আছে তা লিখুন...',
                  'Describe leaf spot color, shape, when it started, and current soil moisture...'
                )}
                className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-[#1B241E]"
              />
            </div>

            {error && (
              <div role="alert" className="text-xs text-red-700 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-[#15613B] hover:bg-[#0F4C2D] disabled:opacity-60 text-white text-sm font-medium rounded-lg inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Stethoscope className="w-4 h-4" />
              {loading ? t('পরীক্ষা করা হচ্ছে...', 'Analyzing Specimen...') : t('রোগ নির্ণয় অনুরোধ পাঠান', 'Submit Screening Request')}
            </button>
          </div>

          {/* Photo Upload / Preview */}
          <div className="lg:col-span-5 space-y-3">
            <label
              htmlFor="crop-photo-upload"
              className="block text-xs font-medium text-[#1B241E]"
            >
              {t('আক্রান্ত পাতার ছবি আপলোড (ঐচ্ছিক, JPEG/PNG/WEBP ≤ ৪ MB)', 'Plant Photo Upload (Optional, JPEG/PNG/WEBP ≤ 4MB)')}
            </label>
            <div className="border border-dashed border-stone-300 rounded-xl p-4 bg-[#FAF9F5] flex flex-col items-center justify-center gap-3 min-h-[220px]">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt={t('আক্রান্ত ফসলের নমুনা ছবি', 'Uploaded crop specimen preview')}
                  referrerPolicy="no-referrer"
                  className="w-full h-44 object-cover rounded-lg border border-stone-200"
                />
              ) : (
                <div className="text-center text-xs text-[#57635A] space-y-1">
                  <Upload className="w-7 h-7 mx-auto text-[#15613B]" />
                  <p>{t('উপরের নমুনা বাটনে ক্লিক করুন অথবা নিজের ছবি নির্বাচন করুন', 'Upload a leaf photo or click a sample specimen button above')}</p>
                </div>
              )}
              <input
                id="crop-photo-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="text-xs text-[#57635A] file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border file:border-stone-300 file:text-xs file:font-medium file:bg-white file:text-[#1B241E] hover:file:bg-stone-50"
              />
            </div>
          </div>
        </form>
      </div>

      {/* Diagnosis Result Card */}
      {diagnosis && (
        <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-stone-100">
            <div>
              <h2 className="font-display text-xl font-bold text-[#1B241E]">
                {t('প্রাথমিক ক্রপ ডক্টর মূল্যায়ন', 'Preliminary Crop Doctor Assessment')}
              </h2>
              <p className="text-xs text-[#57635A] mt-0.5">
                {diagnosis.executionMode === 'live_gemini'
                  ? `Live Model: ${diagnosis.modelUsed}`
                  : `Demo Simulation Engine: ${diagnosis.modelUsed}`}
              </p>
            </div>
            {diagnosis.suggestedFollowUpTask && (
              <button
                type="button"
                onClick={async () => {
                  if (!diagnosis.suggestedFollowUpTask) return;
                  await onAddTask({
                    ...diagnosis.suggestedFollowUpTask,
                    source: 'Crop Doctor Follow-up',
                  });
                  setTaskAdded(true);
                }}
                disabled={taskAdded}
                className="px-3.5 py-2 text-xs font-medium rounded-lg border border-[#15613B] text-[#15613B] hover:bg-[#15613B] hover:text-white disabled:opacity-60 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                {taskAdded ? t('ফলো-আপ যুক্ত হয়েছে', 'Follow-up Scheduled') : t('ফলো-আপ রিমাইন্ডার যোগ করুন', 'Schedule Follow-up')}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-[#1B241E] mb-1">
                  {t('সম্ভাব্য কারণসমূহ', 'Possible Causes')}
                </h3>
                <p className="text-sm text-[#1B241E] leading-relaxed">{diagnosis.answerSummary}</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#1B241E] mb-1">
                  {t('নিশ্চয়তা ও অনিশ্চয়তা মূল্যায়ন', 'Confidence & Uncertainty Assessment')}
                </h3>
                <p className="text-xs text-[#57635A] leading-relaxed">{diagnosis.uncertaintyAssessment}</p>
              </div>
              {diagnosis.clarifyingQuestions.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-[#1B241E] mb-1">
                    {t('সম্পূরক প্রশ্ন', 'Additional Clarifying Questions')}
                  </h3>
                  <ul className="list-disc list-inside text-xs text-[#57635A] space-y-1">
                    {diagnosis.clarifyingQuestions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-[#1B241E] mb-1.5">
                  {t('নিরাপদ প্রতিরোধ ও পরবর্তী পদক্ষেপ', 'Safe Preventive Measures & Next Steps')}
                </h3>
                <ol className="list-decimal list-inside text-sm text-[#1B241E] space-y-1.5">
                  {diagnosis.stepByStepRecommendations.map((step, i) => (
                    <li key={i}>{step.replace(/^\d+[\.)]\s*/, '')}</li>
                  ))}
                </ol>
              </div>

              <div className="p-4 rounded-lg bg-amber-50/70 border border-amber-200 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                  <ShieldAlert className="w-4 h-4" />
                  <span>{t('কখন কৃষি কর্মকর্তার সাথে যোগাযোগ করবেন', 'When to Contact an Extension Officer')}</span>
                </div>
                {diagnosis.safetyVerification.warnings.map((w, i) => (
                  <p key={i} className="text-xs text-amber-900">{w}</p>
                ))}
                <p className="text-xs text-amber-900">{diagnosis.safetyVerification.escalationAdvice}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

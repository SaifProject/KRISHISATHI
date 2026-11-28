import { useEffect, useMemo, useState } from 'react';
import { Search, ExternalLink, ShieldCheck } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import { subscribeToKnowledgeArticles } from '../../lib/farmFirestore';
import {
  INITIAL_KNOWLEDGE_BASE,
  KNOWLEDGE_CATEGORIES,
  retrieveKnowledge,
  type KnowledgeArticle,
  type KnowledgeCategory,
} from '../../lib/knowledge';

export function KnowledgeBasePanel() {
  const { lang, t } = useLang();
  const [baseArticles, setBaseArticles] = useState<KnowledgeArticle[]>(INITIAL_KNOWLEDGE_BASE);
  const [firestoreArticles, setFirestoreArticles] = useState<KnowledgeArticle[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<KnowledgeCategory | 'All'>('All');

  useEffect(() => {
    fetch('/api/knowledge')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.articles)) setBaseArticles(data.articles);
      })
      .catch(() => {
        // Fallback already loaded
      });
    const unsub = subscribeToKnowledgeArticles((list) => {
      setFirestoreArticles(list);
    });
    return () => unsub();
  }, []);

  const articles = useMemo(() => {
    const seen = new Set(firestoreArticles.map((a) => a.id));
    return [...firestoreArticles, ...baseArticles.filter((a) => !seen.has(a.id))];
  }, [firestoreArticles, baseArticles]);

  const hits = useMemo(() => {
    return retrieveKnowledge(query, articles, category, 12);
  }, [query, articles, category]);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#1B241E]">
              {t('বাংলাদেশ কৃষি জ্ঞানভান্ডার ও RAG রিট্রিভাল', 'Agricultural Knowledge Library & Retrieval')}
            </h1>
            <p className="text-sm text-[#57635A] mt-0.5">
              {t(
                'BRRI, BARI, DAE, SRDI ও BWDB-এর আদলে ১০টি কৃষি বিভাগের নমুনা ও যাচাইকৃত নির্দেশিকা, উৎস উদ্ধৃতি এবং প্রম্পট-ইনজেকশন সুরক্ষা।',
                '10 structured agricultural categories prioritizing Bangladeshi research institutions with provenance tags and prompt-injection filtering.'
              )}
            </p>
          </div>
          <div className="text-xs text-[#15613B] font-medium flex items-center gap-1.5 shrink-0">
            <ShieldCheck className="w-4 h-4" />
            <span>{t('ইনজেকশন-সুরক্ষিত RAG রিট্রিভার সক্রিয়', 'Prompt-Injection Sanitizer Active')}</span>
          </div>
        </div>

        {/* Search + Category Select */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8 relative">
            <Search className="w-4 h-4 text-[#57635A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={t('জ্ঞানভান্ডারে খুঁজুন', 'Search agricultural knowledge')}
              placeholder={t(
                'বাংলা বা ইংরেজিতে খুঁজুন (যেমন: ব্লাস্ট, AWD সেচ, আলুর মড়ক, ১৬১২৩)...',
                'Search in Bangla or English (e.g., blast, AWD irrigation, potato blight, 16123)...'
              )}
              className="w-full rounded-lg border border-stone-300 bg-white pl-10 pr-4 py-2.5 text-sm text-[#1B241E]"
            />
          </div>
          <div className="md:col-span-4">
            <select
              aria-label={t('বিভাগ নির্বাচন', 'Filter by category')}
              value={category}
              onChange={(e) => setCategory(e.target.value as KnowledgeCategory | 'All')}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-[#1B241E]"
            >
              <option value="All">{t('সকল ১০টি কৃষি বিভাগ', 'All 10 Categories')}</option>
              {KNOWLEDGE_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {lang === 'bn' ? c.labelBn : c.labelEn}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      {hits.length === 0 ? (
        <div className="bg-white border border-dashed border-stone-300 rounded-xl p-10 text-center text-sm text-[#57635A]">
          {t('কোনো মিল পাওয়া যায়নি। অন্য শব্দ দিয়ে অনুসন্ধান করুন।', 'No matching knowledge documents found. Try a broader query.')}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hits.map(({ article, score, matchedTerms }) => (
            <article
              key={article.id}
              className="bg-white border border-stone-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="text-xs text-[#57635A]">
                  <span>{t(article.categoryBn, article.category)}</span>
                  <span aria-hidden="true"> · </span>
                  <span
                    className={
                      article.provenance === 'verified_guideline'
                        ? 'text-[#15613B] font-semibold'
                        : 'text-amber-800 font-medium'
                    }
                  >
                    {article.provenance === 'verified_guideline'
                      ? t('যাচাইকৃত নির্দেশিকা', 'Verified Public Directory')
                      : t('নমুনা ডেমো লাইব্রেরি', 'Illustrative Demo Content')}
                  </span>
                  {query.trim() && (
                    <>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono">Rank {score.toFixed(1)}</span>
                    </>
                  )}
                </div>

                <h2 className="font-display text-lg font-bold text-[#1B241E]">
                  {t(article.titleBn, article.titleEn)}
                </h2>
                <p className="text-sm text-[#1B241E] leading-relaxed">
                  {t(article.contentBn, article.contentEn)}
                </p>
                {matchedTerms.length > 0 && (
                  <p className="text-[11px] text-[#57635A]">
                    {t('মিলে যাওয়া শব্দ:', 'Matched terms:')} {matchedTerms.join(', ')}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-3 text-xs text-[#57635A]">
                <span className="truncate">
                  {article.publisher} · {article.publishedDate}
                </span>
                <a
                  href={article.referenceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#15613B] font-medium hover:underline inline-flex items-center gap-1 shrink-0"
                >
                  {t('রেফারেন্স', 'Source')}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

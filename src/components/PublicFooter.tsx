import { Link } from 'react-router-dom';
import { useLang } from '../context/LangContext';
import { UI_COPY } from '../lib/i18n';

export function PublicFooter() {
  const { t } = useLang();

  return (
    <footer className="border-t border-stone-200 bg-[#F4F2EC] text-[#57635A] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="font-display text-lg font-bold text-[#15613B]">
              {t(UI_COPY.brand.bn, UI_COPY.brand.en)}
            </div>
            <p className="text-sm leading-relaxed">
              {t(
                'বাংলাদেশের ক্ষুদ্র ও নারী কৃষক, কৃষি সম্প্রসারণ কর্মী এবং সমবায় সমিতির জন্য বাংলা-প্রধান এআই কৃষি অপারেটিং সিস্টেম।',
                'Bangla-first agricultural intelligence operating system for smallholder farmers, women farmers, extension workers, and cooperatives in Bangladesh.'
              )}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#1B241E] mb-3">
              {t('অ্যাপ্লিকেশন রুট', 'Application Routes')}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/app" className="hover:text-[#15613B]">
                  {t('মূল ফার্ম ওএস (/app)', 'Farmer OS (/app)')}
                </Link>
              </li>
              <li>
                <Link to="/demo-user" className="hover:text-[#15613B]">
                  {t('কৃষক ডেমো (/demo-user)', 'Farmer Demo (/demo-user)')}
                </Link>
              </li>
              <li>
                <Link to="/demo-admin" className="hover:text-[#15613B]">
                  {t('অ্যাডমিন ডেমো (/demo-admin)', 'Admin Demo (/demo-admin)')}
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#15613B]">
                  {t('প্রশাসন কনসোল (/admin)', 'Admin Console (/admin)')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#1B241E] mb-3">
              {t('গভর্ন্যান্স ও ডকুমেন্টেশন', 'Governance & Docs')}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/architecture" className="hover:text-[#15613B]">
                  {t('সিস্টেম আর্কিটেকচার', 'Technical Architecture')}
                </Link>
              </li>
              <li>
                <Link to="/data" className="hover:text-[#15613B]">
                  {t('ডেটা গভর্ন্যান্স ও ডিকশনারি', 'Data Governance')}
                </Link>
              </li>
              <li>
                <Link to="/security" className="hover:text-[#15613B]">
                  {t('নিরাপত্তা ও গোপনীয়তা', 'Security & Privacy')}
                </Link>
              </li>
              <li>
                <Link to="/audit" className="hover:text-[#15613B]">
                  {t('অডিট ও কার্যক্রম লগ', 'Audit & Activity Log')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#1B241E] mb-3">
              {t('উপস্থাপনা ও জরুরি সহায়তা', 'Showcase & Helpline')}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/presentation" className="hover:text-[#15613B]">
                  {t('প্রোডাক্ট প্রেজেন্টেশন', 'Product Presentation')}
                </Link>
              </li>
              <li>
                <Link to="/pitchdeck" className="hover:text-[#15613B]">
                  {t('১০-স্লাইড পিচ ডেক', '10-Slide Pitch Deck')}
                </Link>
              </li>
              <li className="pt-2 text-xs text-[#57635A]">
                {t(
                  'সরকারি কৃষি কল সেন্টার (বাংলাদেশ): ১৬১২৩',
                  'Bangladesh Govt Krishi Call Center: 16123'
                )}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-stone-200 flex flex-col sm:flex-row justify-between gap-3 text-xs">
          <span>
            {t(
              'কৃষিসাথী এআই · স্বচ্ছ ও দায়িত্বশীল কৃষি বুদ্ধিমত্তা',
              'KRISHISATHI AI · Transparent & Responsible Agricultural Intelligence'
            )}
          </span>
          <span>
            {t(
              'নমুনা আবহাওয়া ও বাজারদর স্পষ্টভাবে চিহ্নিত · অনুমোদিত সরকারি প্রতিষ্ঠান নয়',
              'Sample climate & market figures explicitly labeled · Independent platform'
            )}
          </span>
        </div>
      </div>
    </footer>
  );
}

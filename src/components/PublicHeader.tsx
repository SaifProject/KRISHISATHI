import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useLang } from '../context/LangContext';
import { UI_COPY } from '../lib/i18n';

export function PublicHeader() {
  const { lang, setLang, t } = useLang();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/', label: t(UI_COPY.nav.platform.bn, UI_COPY.nav.platform.en) },
    { to: '/demo-user', label: t(UI_COPY.nav.demoUser.bn, UI_COPY.nav.demoUser.en) },
    { to: '/demo-admin', label: t(UI_COPY.nav.demoAdmin.bn, UI_COPY.nav.demoAdmin.en) },
    { to: '/architecture', label: t(UI_COPY.nav.architecture.bn, UI_COPY.nav.architecture.en) },
    { to: '/pitchdeck', label: t(UI_COPY.nav.pitchDeck.bn, UI_COPY.nav.pitchDeck.en) },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F5]/95 backdrop-blur-sm border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/"
          className="font-display text-lg font-bold tracking-tight text-[#15613B] whitespace-nowrap shrink-0"
        >
          {t(UI_COPY.brand.bn, UI_COPY.brand.en)}
        </Link>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#57635A]"
        >
          {navItems.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
                  active
                    ? 'text-[#15613B] border-[#15613B] font-semibold'
                    : 'border-transparent hover:text-[#1B241E] hover:border-stone-300'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Language Switcher & Primary Action */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <div
            role="group"
            aria-label={t('ভাষা পরিবর্তন করুন', 'Switch language')}
            className="flex items-center p-0.5 bg-stone-200/70 rounded-lg border border-stone-200"
          >
            <button
              type="button"
              onClick={() => setLang('bn')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'bn'
                  ? 'bg-white text-[#1B241E] shadow-xs'
                  : 'text-[#57635A] hover:text-[#1B241E]'
              }`}
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'en'
                  ? 'bg-white text-[#1B241E] shadow-xs'
                  : 'text-[#57635A] hover:text-[#1B241E]'
              }`}
            >
              EN
            </button>
          </div>
          <Link
            to="/app"
            className="px-4 py-2 text-sm font-medium text-white bg-[#15613B] hover:bg-[#0F4C2D] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {t(UI_COPY.nav.openApp.bn, UI_COPY.nav.openApp.en)}
          </Link>
        </div>

        {/* Mobile menu controls */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
            aria-label={t('ভাষা পরিবর্তন করুন', 'Switch language')}
            className="px-2.5 py-1.5 text-xs font-medium border border-stone-300 rounded-md bg-white text-[#1B241E] whitespace-nowrap shrink-0"
          >
            {lang === 'bn' ? 'EN' : 'বাংলা'}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={t('মেনু খুলুন', 'Toggle menu')}
            aria-expanded={mobileOpen}
            className="p-2 rounded-md text-[#1B241E] hover:bg-stone-200/60 min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-stone-200 bg-[#FAF9F5] px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#1B241E] hover:bg-stone-200/60"
            >
              {item.label}
            </Link>
          ))}
          <Link
            to="/app"
            onClick={() => setMobileOpen(false)}
            className="block text-center py-2.5 px-4 rounded-lg text-sm font-medium text-white bg-[#15613B]"
          >
            {t(UI_COPY.nav.openApp.bn, UI_COPY.nav.openApp.en)}
          </Link>
        </div>
      )}
    </header>
  );
}

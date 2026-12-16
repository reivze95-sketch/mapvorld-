import { Globe } from 'lucide-react';
import { LanguageCode, SidebarTab } from '../types/geo';
import { TranslationStrings } from '../i18n/translations';

interface HeaderProps {
  lang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
  activeTab: SidebarTab;
  onSelectTab: (tab: SidebarTab) => void;
  savedCount: number;
  t: TranslationStrings;
}

const LANGUAGES: { code: LanguageCode; label: string }[] = [
  { code: 'ru', label: 'RU' },
  { code: 'en', label: 'EN' },
  { code: 'uz', label: 'UZ' },
];

export function Header({
  lang,
  onChangeLang,
  activeTab,
  onSelectTab,
  savedCount,
  t,
}: HeaderProps) {
  const navItems: { id: SidebarTab; label: string }[] = [
    { id: 'search', label: t.nav.search },
    { id: 'popular', label: t.nav.popular },
    { id: 'saved', label: savedCount > 0 ? `${t.nav.saved} (${savedCount})` : t.nav.saved },
    { id: 'measure', label: t.nav.measure },
  ];

  return (
    <header className="h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8 shrink-0 z-30">
      {/* Zone 1: Brand Wordmark */}
      <button
        type="button"
        onClick={() => onSelectTab('search')}
        className="flex items-center gap-2.5 text-slate-900 hover:text-sky-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-md px-1 py-1"
        aria-label="MAPWORLD"
      >
        <span className="w-7 h-7 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0">
          <Globe className="w-4 h-4" strokeWidth={2.2} />
        </span>
        <span className="text-lg font-bold tracking-tight">MAPWORLD</span>
      </button>

      {/* Zone 2: Clean Single-Line Nav Links */}
      <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative py-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:text-sky-700 ${
                isActive ? 'text-sky-700' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
              {isActive && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-sky-600 rounded-full" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Language Switcher */}
      <div
        className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80 shrink-0"
        role="group"
        aria-label="Language"
      >
        {LANGUAGES.map((item) => {
          const active = lang === item.code;
          return (
            <button
              key={item.code}
              type="button"
              onClick={() => onChangeLang(item.code)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                active
                  ? 'bg-white text-sky-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}

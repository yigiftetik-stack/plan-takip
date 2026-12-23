import { Moon, Plus, Sun } from 'lucide-react';
import type { TabKey, ThemeMode } from '../types/study';

interface TopNavProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenNewTask: () => void;
}

const NAV_ITEMS: { key: TabKey; label: string }[] = [
  { key: 'plan', label: 'Plan' },
  { key: 'eksikler', label: 'Eksikler' },
  { key: 'net', label: 'Net Sayacı' },
  { key: 'ozet', label: 'Özet' },
];

export function TopNav({
  activeTab,
  onSelectTab,
  theme,
  onToggleTheme,
  onOpenNewTask,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-[#161B22]/90 backdrop-blur-md">
      {/* Mobile compact single-row header (48px) */}
      <div className="md:hidden h-12 px-4 flex items-center justify-between gap-4">
        <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0">
          NetRota
        </span>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Aydınlık moda geç' : 'Karanlık moda geç'}
          className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:focus-visible:ring-teal-400"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>

      {/* Desktop clean 3-zone Top Bar Contract */}
      <div className="hidden md:flex max-w-6xl mx-auto h-16 px-6 lg:px-8 items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark */}
        <a
          href="#plan"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('plan');
          }}
          className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-md"
        >
          NetRota
        </a>

        {/* Zone 2: Single-line clean navigation links */}
        <nav aria-label="Ana navigasyon" className="flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectTab(item.key)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-sm ${
                  isActive
                    ? 'text-teal-700 dark:text-teal-300'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 bottom-0 h-0.5 bg-teal-700 dark:bg-teal-400 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <button
          type="button"
          onClick={onOpenNewTask}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 dark:text-slate-950 rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#161B22]"
        >
          <Plus className="w-4 h-4" />
          Görev Ekle
        </button>
      </div>
    </header>
  );
}

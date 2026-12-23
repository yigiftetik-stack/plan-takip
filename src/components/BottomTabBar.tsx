import { BarChart3, BookmarkX, Calculator, CalendarCheck2 } from 'lucide-react';
import type { TabKey } from '../types/study';

interface BottomTabBarProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  openMissingCount: number;
}

const TABS: { key: TabKey; label: string; icon: typeof CalendarCheck2 }[] = [
  { key: 'plan', label: 'Plan', icon: CalendarCheck2 },
  { key: 'eksikler', label: 'Eksikler', icon: BookmarkX },
  { key: 'net', label: 'Net Sayacı', icon: Calculator },
  { key: 'ozet', label: 'Özet', icon: BarChart3 },
];

export function BottomTabBar({
  activeTab,
  onSelectTab,
  openMissingCount,
}: BottomTabBarProps) {
  return (
    <nav
      aria-label="Alt navigasyon"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#161B22]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
    >
      <div className="grid grid-cols-4 h-16">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onSelectTab(tab.key)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center min-h-[44px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600 ${
                isActive
                  ? 'text-teal-700 dark:text-teal-300'
                  : 'text-slate-500 dark:text-slate-400 active:text-slate-900 dark:active:text-slate-100'
              }`}
            >
              <span className="relative flex items-center justify-center">
                <Icon className="w-[22px] h-[22px]" strokeWidth={isActive ? 2.4 : 1.9} />
                {tab.key === 'eksikler' && openMissingCount > 0 && (
                  <span
                    aria-label={`${openMissingCount} açık eksik`}
                    className="absolute -top-1.5 -right-3 font-mono tabular-nums text-[10px] font-bold leading-none text-rose-700 dark:text-rose-400"
                  >
                    {openMissingCount}
                  </span>
                )}
              </span>
              <span
                className={`mt-1 text-[11px] leading-none tracking-tight whitespace-nowrap ${
                  isActive ? 'font-bold' : 'font-medium'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

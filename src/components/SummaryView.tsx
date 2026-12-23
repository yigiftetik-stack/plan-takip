import { useMemo } from 'react';
import { Moon, RefreshCw, RotateCcw, Sun } from 'lucide-react';
import {
  PENALTY_OPTIONS,
  SUBJECT_MAP,
  type AppState,
  type PenaltyRule,
  type ThemeMode,
} from '../types/study';
import {
  calculateProgress,
  calculateSubjectBalance,
  formatNet,
  summarizeNetRecords,
} from '../utils/studyLogic';

interface SummaryViewProps {
  state: AppState;
  onChangePenalty: (rule: PenaltyRule) => void;
  onSetTheme: (theme: ThemeMode) => void;
  onOpenRollover: () => void;
  onResetDemoData: () => void;
}

export function SummaryView({
  state,
  onChangePenalty,
  onSetTheme,
  onOpenRollover,
  onResetDemoData,
}: SummaryViewProps) {
  const progress = useMemo(() => calculateProgress(state.tasks), [state.tasks]);
  const balance = useMemo(
    () => calculateSubjectBalance(state.tasks),
    [state.tasks]
  );
  const netSummary = useMemo(
    () => summarizeNetRecords(state.netRecords, state.settings.penaltyWrongCount),
    [state.netRecords, state.settings.penaltyWrongCount]
  );

  const openMissingCount = state.missingTopics.filter((m) => !m.completed).length;
  const urgentMissingCount = state.missingTopics.filter(
    (m) => !m.completed && m.priority === 'acil'
  ).length;
  const closedMissingCount = state.missingTopics.filter((m) => m.completed).length;

  const groupShare = useMemo(() => {
    const totals = { fen: 0, sozel: 0, sayisal: 0 };
    for (const item of balance) {
      const grp = SUBJECT_MAP[item.subject].group;
      totals[grp] += item.targetQuestions;
    }
    const all = totals.fen + totals.sozel + totals.sayisal;
    if (all === 0) return { fen: 0, sozel: 0, sayisal: 0 };
    return {
      fen: Math.round((totals.fen / all) * 100),
      sozel: Math.round((totals.sozel / all) * 100),
      sayisal: Math.round((totals.sayisal / all) * 100),
    };
  }, [balance]);

  return (
    <div className="space-y-6">
      <section className="bg-white dark:bg-[#161B22] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 md:p-6">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {state.settings.weekLabel} · Genel görünüm ve tercihler
        </p>
        <h1 className="mt-1 font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Haftalık Özet ve Ayarlar
        </h1>

        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-5 pt-5 border-t border-slate-100 dark:border-slate-800">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Plan İlerlemesi
            </div>
            <div className="mt-1 font-mono tabular-nums text-2xl md:text-3xl font-bold text-teal-700 dark:text-teal-300">
              %{progress.percentage}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {progress.completed}/{progress.total} görev
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Açık Eksik
            </div>
            <div className="mt-1 font-mono tabular-nums text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-100">
              {openMissingCount}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {urgentMissingCount} acil · {closedMissingCount} kapalı
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Toplam Net
            </div>
            <div className="mt-1 font-mono tabular-nums text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-100">
              {formatNet(netSummary.overall.net)}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {netSummary.overall.recordCount} kayıt
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Çözülen Soru
            </div>
            <div className="mt-1 font-mono tabular-nums text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-100">
              {netSummary.overall.totalQuestions}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              %{netSummary.overall.accuracyPercent} isabet
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Subject Balance */}
        <section className="lg:col-span-7 bg-white dark:bg-[#161B22] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 md:p-6 space-y-5">
          <div>
            <h2 className="font-display text-base md:text-lg font-bold text-slate-900 dark:text-slate-100">
              Ders Ağırlık Dengesi
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Sözel %{groupShare.sozel} · Biyoloji/Fen %{groupShare.fen} · Matematik %{groupShare.sayisal}
            </p>
          </div>

          <div className="space-y-3.5">
            {balance.map((item) => {
              const subj = SUBJECT_MAP[item.subject];
              return (
                <div key={item.subject} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {subj.label}
                    </span>
                    <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                      {item.targetQuestions} soru · %{item.sharePercent} ({item.completedCount}/{item.taskCount})
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-[width] duration-300 ${subj.barClass}`}
                      style={{ width: `${item.sharePercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Settings + Week Rollover */}
        <div className="lg:col-span-5 space-y-5">
          <section className="bg-white dark:bg-[#161B22] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-5">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              Ayarlar
            </h2>

            {/* Theme switcher */}
            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Görünüm Teması
              </span>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl">
                <button
                  type="button"
                  onClick={() => onSetTheme('light')}
                  aria-pressed={state.settings.theme === 'light'}
                  className={`min-h-[42px] inline-flex items-center justify-center gap-2 rounded-lg text-xs font-bold transition-colors ${
                    state.settings.theme === 'light'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <Sun className="w-4 h-4" />
                  Aydınlık
                </button>
                <button
                  type="button"
                  onClick={() => onSetTheme('dark')}
                  aria-pressed={state.settings.theme === 'dark'}
                  className={`min-h-[42px] inline-flex items-center justify-center gap-2 rounded-lg text-xs font-bold transition-colors ${
                    state.settings.theme === 'dark'
                      ? 'bg-slate-800 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <Moon className="w-4 h-4" />
                  Karanlık
                </button>
              </div>
            </div>

            {/* Penalty rule */}
            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Net Hesaplama Kuralı
              </span>
              <div className="space-y-1.5">
                {PENALTY_OPTIONS.map((opt) => {
                  const selected = state.settings.penaltyWrongCount === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onChangePenalty(opt.value)}
                      aria-pressed={selected}
                      className={`w-full min-h-[44px] px-3.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors ${
                        selected
                          ? 'border-teal-700 dark:border-teal-400 bg-teal-50/70 dark:bg-teal-950/40 text-teal-900 dark:text-teal-200'
                          : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <span className="text-xs font-semibold">{opt.label}</span>
                      <span className="font-mono text-xs font-bold shrink-0">
                        {opt.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Week Transition Card */}
          <section className="bg-white dark:bg-[#161B22] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              Hafta Yönetimi
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Yeni haftaya geçerken bitmeyen görevleri ve açık eksiklerini taşıyabilir veya
              mevcut planın tiklerini sıfırlayabilirsin. Tüm kayıtlar cihazında saklanır.
            </p>
            <button
              type="button"
              onClick={onOpenRollover}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <RotateCcw className="w-4 h-4" />
              Haftayı Sıfırla / Yeni Haftaya Aktar
            </button>
            <button
              type="button"
              onClick={onResetDemoData}
              className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 px-4 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Varsayılan Örnek Planı Yükle
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}

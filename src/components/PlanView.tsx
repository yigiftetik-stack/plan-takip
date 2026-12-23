import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarPlus,
  Check,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  DAY_MAP,
  DAYS,
  SUBJECT_MAP,
  type DayKey,
  type MissingTopic,
  type StudyTask,
} from '../types/study';
import {
  calculateDayProgressMap,
  calculateProgress,
} from '../utils/studyLogic';

interface PlanViewProps {
  tasks: StudyTask[];
  missingTopics: MissingTopic[];
  weekLabel: string;
  selectedDay: DayKey | 'tum';
  onSelectDay: (day: DayKey | 'tum') => void;
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onOpenNewTask: (defaultDay?: DayKey) => void;
  onToggleMissing: (missingId: string) => void;
  onAddMissingToSunday: (topic: MissingTopic) => void;
  onOpenRollover: () => void;
}

export function PlanView({
  tasks,
  missingTopics,
  weekLabel,
  selectedDay,
  onSelectDay,
  onToggleTask,
  onDeleteTask,
  onOpenNewTask,
  onToggleMissing,
  onAddMissingToSunday,
  onOpenRollover,
}: PlanViewProps) {
  const [recentTickId, setRecentTickId] = useState<string | null>(null);

  const weeklyProgress = useMemo(() => calculateProgress(tasks), [tasks]);
  const dayProgressMap = useMemo(() => calculateDayProgressMap(tasks), [tasks]);
  const openMissing = useMemo(
    () =>
      missingTopics
        .filter((m) => !m.completed)
        .sort((a, b) => (a.priority === b.priority ? 0 : a.priority === 'acil' ? -1 : 1)),
    [missingTopics]
  );

  const visibleDays = useMemo(
    () => (selectedDay === 'tum' ? DAYS : DAYS.filter((d) => d.key === selectedDay)),
    [selectedDay]
  );

  const handleToggle = (id: string) => {
    setRecentTickId(id);
    onToggleTask(id);
    window.setTimeout(() => {
      setRecentTickId((prev) => (prev === id ? null : prev));
    }, 220);
  };

  const sundayTaskSourceIds = useMemo(
    () =>
      new Set(
        tasks
          .filter((t) => t.day === 'pazar' && t.sourceMissingId)
          .map((t) => t.sourceMissingId as string)
      ),
    [tasks]
  );

  return (
    <div className="space-y-6">
      {/* Weekly Header + Progress Anchor */}
      <section className="bg-white dark:bg-[#161B22] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 md:p-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {weekLabel} · Biyoloji, Fen ve Sözel ağırlıklı plan
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Haftalık Çalışma Planı
            </h1>
          </div>

          <div className="flex items-center gap-4 md:gap-6">
            <div>
              <div className="font-mono tabular-nums text-2xl md:text-3xl font-bold text-teal-700 dark:text-teal-300 leading-none">
                %{weeklyProgress.percentage}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {weeklyProgress.completed}/{weeklyProgress.total} görev tamam
              </div>
            </div>
            <div className="h-9 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
            <div>
              <div className="font-mono tabular-nums text-lg md:text-xl font-bold text-slate-900 dark:text-slate-100 leading-none">
                {weeklyProgress.completedQuestions}/{weeklyProgress.totalQuestions}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                hedef soru
              </div>
            </div>
          </div>
        </div>

        {/* Instant progress bar */}
        <div className="mt-5">
          <div
            role="progressbar"
            aria-label="Haftalık ilerleme yüzdesi"
            aria-valuenow={weeklyProgress.percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
          >
            <div
              className="h-full bg-teal-700 dark:bg-teal-400 rounded-full transition-[width] duration-300 ease-out"
              style={{ width: `${weeklyProgress.percentage}%` }}
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="tabular-nums">
              {weeklyProgress.remaining === 0 && weeklyProgress.total > 0
                ? 'Tebrikler, bu haftanın tüm görevleri tamamlandı.'
                : `${weeklyProgress.remaining} görev kaldı · Pazar günü eksik kapatma günü`}
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onOpenRollover}
                className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 py-1 px-1 rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Haftayı Sıfırla / Yeni Haftaya Aktar
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenNewTask(selectedDay === 'tum' ? 'pazartesi' : selectedDay)
                }
                className="md:hidden inline-flex items-center justify-center gap-1 min-h-[38px] px-3 rounded-xl bg-teal-700 text-white dark:bg-teal-500 dark:text-slate-950 text-xs font-bold whitespace-nowrap shrink-0 active:scale-[0.98] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                <Plus className="w-3.5 h-3.5" />
                Görev Ekle
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Horizontal Day Selector Strip */}
      <div
        className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0"
        role="tablist"
        aria-label="Gün seçimi"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedDay === 'tum'}
          onClick={() => onSelectDay('tum')}
          className={`min-h-[44px] px-3.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
            selectedDay === 'tum'
              ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
              : 'bg-white dark:bg-[#161B22] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/70'
          }`}
        >
          Tüm Hafta
        </button>

        {DAYS.map((day) => {
          const dp = dayProgressMap[day.key];
          const isSelected = selectedDay === day.key;
          const isDoneAll = dp.total > 0 && dp.completed === dp.total;
          return (
            <button
              key={day.key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectDay(day.key)}
              className={`min-h-[44px] min-w-[54px] px-3 py-1.5 rounded-xl flex flex-col items-center justify-center whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                isSelected
                  ? 'bg-teal-700 text-white dark:bg-teal-500 dark:text-slate-950'
                  : 'bg-white dark:bg-[#161B22] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/70'
              }`}
            >
              <span className="text-xs font-bold leading-tight">
                {day.shortLabel}
              </span>
              <span
                className={`font-mono tabular-nums text-[10px] leading-tight mt-0.5 ${
                  isSelected
                    ? 'text-teal-50 dark:text-slate-900/80'
                    : isDoneAll
                      ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                      : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {dp.completed}/{dp.total}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Content: Days Grid (Desktop 2-col for All Week, Sunday full width) */}
      <div
        className={
          selectedDay === 'tum'
            ? 'grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5 items-stretch'
            : 'grid grid-cols-1 lg:grid-cols-3 gap-5 items-start'
        }
      >
        <div className={selectedDay === 'tum' ? 'contents' : 'lg:col-span-2 space-y-5'}>
          {visibleDays.map((day) => {
            const dayTasks = tasks.filter((t) => t.day === day.key);
            const dp = dayProgressMap[day.key];
            const isSunday = day.isCatchup;

            return (
              <section
                key={day.key}
                className={`bg-white dark:bg-[#161B22] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col ${
                  selectedDay === 'tum' && isSunday ? 'lg:col-span-2' : ''
                }`}
              >
                <div className="px-5 py-4 flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <h2 className="font-display text-base md:text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
                        {day.label}
                      </h2>
                      {isSunday && (
                        <span className="text-xs font-semibold text-teal-700 dark:text-teal-300 whitespace-nowrap">
                          Eksik Kapatma Günü
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {dp.completed}/{dp.total} görev · {dp.totalQuestions} soru
                      {isSunday ? ' · Tekrar ve yanlış analizi' : ''}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenNewTask(day.key)}
                    aria-label={`${day.label} gününe görev ekle`}
                    className="min-h-[40px] min-w-[40px] px-2.5 flex items-center justify-center gap-1 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-teal-700 dark:hover:text-teal-300 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                  >
                    <Plus className="w-4 h-4" />
                    <span className="hidden sm:inline">Görev</span>
                  </button>
                </div>

                <div
                  className={
                    selectedDay === 'tum' && isSunday && openMissing.length > 0
                      ? 'grid grid-cols-1 lg:grid-cols-2 lg:divide-x divide-slate-100 dark:divide-slate-800/80 flex-1'
                      : 'flex-1'
                  }
                >

                {dayTasks.length === 0 ? (
                  <div className="px-5 py-8 text-center">
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Bu gün için henüz görev eklenmedi.
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenNewTask(day.key)}
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 dark:text-teal-300 hover:underline"
                    >
                      <Plus className="w-4 h-4" />
                      İlk görevi ekle
                    </button>
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {dayTasks.map((task) => {
                      const subj = SUBJECT_MAP[task.subject];
                      const isPop = recentTickId === task.id;
                      return (
                        <li
                          key={task.id}
                          className="flex items-center gap-2 pr-2 pl-1.5 py-2 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          {/* Large 44x44 touch checkbox */}
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={task.completed}
                            aria-label={`${task.title} görevini ${
                              task.completed ? 'tamamlanmadı' : 'tamamlandı'
                            } olarak işaretle`}
                            onClick={() => handleToggle(task.id)}
                            className="min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                          >
                            <span
                              className={`w-7 h-7 rounded-lg flex items-center justify-center border-2 transition-colors ${
                                isPop ? 'animate-tick-pop' : ''
                              } ${
                                task.completed
                                  ? 'bg-teal-700 border-teal-700 dark:bg-teal-400 dark:border-teal-400 text-white dark:text-slate-950'
                                  : 'bg-white dark:bg-[#0E1116] border-slate-300 dark:border-slate-600 hover:border-teal-600 dark:hover:border-teal-400'
                              }`}
                            >
                              {task.completed && (
                                <Check className="w-4 h-4" strokeWidth={3} />
                              )}
                            </span>
                          </button>

                          {/* Task text button for easy tapping */}
                          <button
                            type="button"
                            onClick={() => handleToggle(task.id)}
                            className="flex-1 min-w-0 py-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded"
                          >
                            <p
                              className={`text-sm md:text-[15px] font-medium leading-snug transition-colors ${
                                task.completed
                                  ? 'line-through text-slate-400 dark:text-slate-500'
                                  : 'text-slate-900 dark:text-slate-100'
                              }`}
                            >
                              {task.title}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                              <span className={`font-semibold ${task.completed ? 'opacity-60' : subj.textClass}`}>
                                {subj.label}
                              </span>
                              {task.targetQuestions > 0 && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono tabular-nums">
                                    {task.targetQuestions} soru
                                  </span>
                                </>
                              )}
                              {task.carriedOver && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>Önceki haftadan taşındı</span>
                                </>
                              )}
                            </div>
                          </button>

                          {/* Delete task */}
                          <button
                            type="button"
                            onClick={() => onDeleteTask(task.id)}
                            aria-label={`${task.title} görevini sil`}
                            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}

                {/* Sunday Catch-Up Integration */}
                {isSunday && openMissing.length > 0 && (
                  <div
                    className={`px-5 py-4 bg-slate-50/80 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 ${
                      selectedDay === 'tum' ? 'lg:border-t-0' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Kapatılacak Açık Eksikler ({openMissing.length})
                      </h3>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Pazar önerileri
                      </span>
                    </div>
                    <ul className="divide-y divide-slate-200/70 dark:divide-slate-800">
                      {openMissing.slice(0, selectedDay === 'pazar' ? 10 : 4).map((topic) => {
                        const subj = SUBJECT_MAP[topic.subject];
                        const alreadyAdded = sundayTaskSourceIds.has(topic.id);
                        return (
                          <li
                            key={topic.id}
                            className="py-2.5 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                                {topic.title}
                              </p>
                              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                                <span className={subj.textClass}>{subj.label}</span>
                                <span aria-hidden="true">·</span>
                                <span
                                  className={
                                    topic.priority === 'acil'
                                      ? 'font-semibold text-rose-700 dark:text-rose-400'
                                      : ''
                                  }
                                >
                                  {topic.priority === 'acil' ? 'Acil' : 'Normal'}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              {!alreadyAdded && (
                                <button
                                  type="button"
                                  onClick={() => onAddMissingToSunday(topic)}
                                  aria-label={`${topic.title} konusunu Pazar planına ekle`}
                                  className="min-h-[38px] px-2.5 inline-flex items-center gap-1 rounded-lg text-xs font-semibold text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                                >
                                  <CalendarPlus className="w-3.5 h-3.5" />
                                  Plana Al
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => onToggleMissing(topic.id)}
                                aria-label={`${topic.title} eksiğini kapat`}
                                className="min-h-[38px] px-2.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                              >
                                Kapat
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
                </div>
              </section>
            );
          })}
        </div>

        {/* Right Companion Panel when viewing a single day on desktop */}
        {selectedDay !== 'tum' && (
          <aside className="space-y-4">
            <div className="bg-white dark:bg-[#161B22] rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                {DAY_MAP[selectedDay].label} Durumu
              </h3>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-mono tabular-nums text-3xl font-bold text-slate-900 dark:text-slate-100">
                  %{dayProgressMap[selectedDay].percentage}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {dayProgressMap[selectedDay].completed}/{dayProgressMap[selectedDay].total} görev
                </span>
              </div>
              <div className="mt-3 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-teal-700 dark:bg-teal-400 rounded-full transition-[width] duration-300"
                  style={{ width: `${dayProgressMap[selectedDay].percentage}%` }}
                />
              </div>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 leading-relaxed tabular-nums">
                Bu gün toplam {dayProgressMap[selectedDay].totalQuestions} hedef soru planlandı.
              </p>
              <button
                type="button"
                onClick={() => onOpenNewTask(selectedDay)}
                className="mt-4 w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-xl text-sm font-semibold bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                <Plus className="w-4 h-4" />
                {DAY_MAP[selectedDay].label} Görevi Ekle
              </button>
            </div>

            <div className="bg-white dark:bg-[#161B22] rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                  Haftalık Akış
                </h3>
                <button
                  type="button"
                  onClick={() => onSelectDay('tum')}
                  className="text-xs font-semibold text-teal-700 dark:text-teal-300 inline-flex items-center gap-1 hover:underline"
                >
                  Tümü
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
              <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                {DAYS.map((d) => {
                  const dp = dayProgressMap[d.key];
                  return (
                    <li key={d.key}>
                      <button
                        type="button"
                        onClick={() => onSelectDay(d.key)}
                        className="w-full py-2 flex items-center justify-between gap-3 text-left hover:text-teal-700 dark:hover:text-teal-300 transition-colors"
                      >
                        <span
                          className={`text-sm ${
                            d.key === selectedDay
                              ? 'font-bold text-teal-700 dark:text-teal-300'
                              : 'font-medium text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {d.label}
                        </span>
                        <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                          {dp.completed}/{dp.total}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

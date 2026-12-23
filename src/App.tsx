import { useEffect, useState } from 'react';
import { BottomTabBar } from './components/BottomTabBar';
import { MissingTopicsView } from './components/MissingTopicsView';
import { ModalSheet } from './components/ModalSheet';
import { NetCounterView } from './components/NetCounterView';
import { PlanView } from './components/PlanView';
import { SummaryView } from './components/SummaryView';
import { TopNav } from './components/TopNav';
import { getInitialState } from './data/seedData';
import {
  DAYS,
  SUBJECTS,
  type AppState,
  type DayKey,
  type MissingTopic,
  type PenaltyRule,
  type PriorityLevel,
  type RecordKind,
  type SubjectKey,
  type TabKey,
  type ThemeMode,
} from './types/study';
import {
  loadState,
  rolloverWeek,
  saveState,
  type RolloverMode,
} from './utils/studyLogic';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState(getInitialState()));
  const [activeTab, setActiveTab] = useState<TabKey>('plan');
  const [selectedDay, setSelectedDay] = useState<DayKey | 'tum'>('tum');

  // Modals
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [missingModalOpen, setMissingModalOpen] = useState(false);
  const [rolloverModalOpen, setRolloverModalOpen] = useState(false);

  // Task Modal Form
  const [taskDay, setTaskDay] = useState<DayKey>('pazartesi');
  const [taskSubject, setTaskSubject] = useState<SubjectKey>('biyoloji');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskQuestions, setTaskQuestions] = useState('25');
  const [taskError, setTaskError] = useState('');

  // Missing Topic Modal Form (used on mobile)
  const [missSubject, setMissSubject] = useState<SubjectKey>('biyoloji');
  const [missTitle, setMissTitle] = useState('');
  const [missPriority, setMissPriority] = useState<PriorityLevel>('acil');
  const [missNote, setMissNote] = useState('');
  const [missError, setMissError] = useState('');

  // Rollover Modal Form
  const [rolloverMode, setRolloverMode] = useState<RolloverMode>('carry_unfinished');
  const [clearClosedMissing, setClearClosedMissing] = useState(false);

  // Subtle transient feedback message
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Persist to localStorage whenever state changes
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  const openMissingCount = state.missingTopics.filter((m) => !m.completed).length;
  const unfinishedTaskCount = state.tasks.filter((t) => !t.completed).length;

  // Handlers
  const handleToggleTheme = () => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  };

  const handleSetTheme = (theme: ThemeMode) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, theme },
    }));
  };

  const handleChangePenalty = (penaltyWrongCount: PenaltyRule) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, penaltyWrongCount },
    }));
    showToast('Net hesaplama kuralı güncellendi.');
  };

  const handleToggleTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      ),
    }));
  };

  const handleDeleteTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
    showToast('Görev silindi.');
  };

  const handleOpenNewTask = (defaultDay?: DayKey) => {
    setTaskDay(defaultDay ?? (selectedDay === 'tum' ? 'pazartesi' : selectedDay));
    setTaskTitle('');
    setTaskError('');
    setTaskModalOpen(true);
  };

  const handleSubmitNewTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = taskTitle.trim();
    if (!trimmed) {
      setTaskError('Lütfen görev açıklamasını yazın.');
      return;
    }
    const q = Math.max(0, Math.min(500, parseInt(taskQuestions, 10) || 0));
    setState((prev) => ({
      ...prev,
      tasks: [
        ...prev.tasks,
        {
          id: makeId('t'),
          day: taskDay,
          subject: taskSubject,
          title: trimmed,
          targetQuestions: q,
          completed: false,
        },
      ],
    }));
    setTaskModalOpen(false);
    setActiveTab('plan');
    showToast('Yeni görev eklendi.');
  };

  const handleAddMissing = (input: {
    subject: SubjectKey;
    title: string;
    priority: PriorityLevel;
    note?: string;
  }) => {
    setState((prev) => ({
      ...prev,
      missingTopics: [
        {
          id: makeId('m'),
          subject: input.subject,
          title: input.title,
          priority: input.priority,
          note: input.note,
          completed: false,
          createdAt: new Date().toISOString(),
        },
        ...prev.missingTopics,
      ],
    }));
    showToast('Eksik konu eklendi.');
  };

  const handleSubmitMissingModal = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = missTitle.trim();
    if (!trimmed) {
      setMissError('Lütfen eksik konu başlığını yazın.');
      return;
    }
    handleAddMissing({
      subject: missSubject,
      title: trimmed,
      priority: missPriority,
      note: missNote.trim() || undefined,
    });
    setMissTitle('');
    setMissNote('');
    setMissError('');
    setMissingModalOpen(false);
  };

  const handleToggleMissing = (id: string) => {
    setState((prev) => ({
      ...prev,
      missingTopics: prev.missingTopics.map((m) => {
        if (m.id !== id) return m;
        const nextCompleted = !m.completed;
        return {
          ...m,
          completed: nextCompleted,
          completedAt: nextCompleted ? new Date().toISOString() : undefined,
        };
      }),
    }));
  };

  const handleDeleteMissing = (id: string) => {
    setState((prev) => ({
      ...prev,
      missingTopics: prev.missingTopics.filter((m) => m.id !== id),
    }));
    showToast('Eksik konu silindi.');
  };

  const handleAddMissingToSunday = (topic: MissingTopic) => {
    setState((prev) => ({
      ...prev,
      tasks: [
        ...prev.tasks,
        {
          id: makeId('t'),
          day: 'pazar',
          subject: topic.subject,
          title: `Eksik tekrar: ${topic.title}`,
          targetQuestions: 15,
          completed: false,
          sourceMissingId: topic.id,
        },
      ],
    }));
    showToast('Pazar planına eklendi.');
  };

  const handleAddNetRecord = (input: {
    subject: SubjectKey;
    label: string;
    kind: RecordKind;
    correct: number;
    wrong: number;
    blank: number;
    date: string;
  }) => {
    setState((prev) => ({
      ...prev,
      netRecords: [
        {
          id: makeId('n'),
          ...input,
          createdAt: new Date().toISOString(),
        },
        ...prev.netRecords,
      ],
    }));
    showToast('Net kaydı eklendi.');
  };

  const handleDeleteNetRecord = (id: string) => {
    setState((prev) => ({
      ...prev,
      netRecords: prev.netRecords.filter((r) => r.id !== id),
    }));
    showToast('Net kaydı silindi.');
  };

  const handleConfirmRollover = () => {
    setState((prev) => rolloverWeek(prev, rolloverMode, clearClosedMissing));
    setRolloverModalOpen(false);
    setActiveTab('plan');
    setSelectedDay('tum');
    showToast(
      rolloverMode === 'carry_unfinished'
        ? 'Bitmeyen görevler yeni haftaya taşındı.'
        : 'Tüm görev tikleri sıfırlandı.'
    );
  };

  const handleResetDemoData = () => {
    const fresh = getInitialState();
    setState((prev) => ({
      ...fresh,
      settings: {
        ...fresh.settings,
        theme: prev.settings.theme,
      },
    }));
    setActiveTab('plan');
    setSelectedDay('tum');
    showToast('Varsayılan örnek plan yüklendi.');
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] dark:bg-[#0E1116] text-[#111827] dark:text-[#F1F5F9] flex flex-col">
      <TopNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        theme={state.settings.theme}
        onToggleTheme={handleToggleTheme}
        onOpenNewTask={() => handleOpenNewTask()}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-6 lg:px-8 pt-5 pb-24 md:py-8">
        {activeTab === 'plan' && (
          <PlanView
            tasks={state.tasks}
            missingTopics={state.missingTopics}
            weekLabel={state.settings.weekLabel}
            selectedDay={selectedDay}
            onSelectDay={setSelectedDay}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onOpenNewTask={handleOpenNewTask}
            onToggleMissing={handleToggleMissing}
            onAddMissingToSunday={handleAddMissingToSunday}
            onOpenRollover={() => setRolloverModalOpen(true)}
          />
        )}

        {activeTab === 'eksikler' && (
          <MissingTopicsView
            missingTopics={state.missingTopics}
            onToggleMissing={handleToggleMissing}
            onDeleteMissing={handleDeleteMissing}
            onOpenNewMissing={() => {
              setMissTitle('');
              setMissNote('');
              setMissError('');
              setMissingModalOpen(true);
            }}
            onQuickAddMissing={handleAddMissing}
          />
        )}

        {activeTab === 'net' && (
          <NetCounterView
            netRecords={state.netRecords}
            penaltyWrongCount={state.settings.penaltyWrongCount}
            onChangePenalty={handleChangePenalty}
            onAddRecord={handleAddNetRecord}
            onDeleteRecord={handleDeleteNetRecord}
          />
        )}

        {activeTab === 'ozet' && (
          <SummaryView
            state={state}
            onChangePenalty={handleChangePenalty}
            onSetTheme={handleSetTheme}
            onOpenRollover={() => setRolloverModalOpen(true)}
            onResetDemoData={handleResetDemoData}
          />
        )}
      </main>

      <BottomTabBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        openMissingCount={openMissingCount}
      />

      {/* Transient Feedback Banner */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 -translate-x-1/2 bottom-20 md:bottom-6 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-xs font-semibold shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}

      {/* New Task Modal Sheet */}
      <ModalSheet
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title="Yeni Görev Ekle"
      >
        <form onSubmit={handleSubmitNewTask} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="modal-task-day"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Gün
              </label>
              <select
                id="modal-task-day"
                value={taskDay}
                onChange={(e) => setTaskDay(e.target.value as DayKey)}
                className="w-full min-h-[46px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1116] text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                {DAYS.map((d) => (
                  <option key={d.key} value={d.key}>
                    {d.label}
                    {d.isCatchup ? ' (Eksik Kapatma)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="modal-task-subject"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Ders
              </label>
              <select
                id="modal-task-subject"
                value={taskSubject}
                onChange={(e) => setTaskSubject(e.target.value as SubjectKey)}
                className="w-full min-h-[46px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1116] text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                {SUBJECTS.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="modal-task-title"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Görev Açıklaması
            </label>
            <input
              id="modal-task-title"
              type="text"
              autoFocus
              value={taskTitle}
              onChange={(e) => {
                setTaskTitle(e.target.value);
                if (taskError) setTaskError('');
              }}
              placeholder="Örn: Mitoz ve mayoz karşılaştırma testi"
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1116] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            />
            {taskError && (
              <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                {taskError}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="modal-task-questions"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Hedef Soru Sayısı
            </label>
            <input
              id="modal-task-questions"
              type="number"
              inputMode="numeric"
              min={0}
              max={500}
              value={taskQuestions}
              onChange={(e) => setTaskQuestions(e.target.value)}
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1116] font-mono tabular-nums text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            />
          </div>

          <div className="pt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setTaskModalOpen(false)}
              className="flex-1 min-h-[46px] rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[46px] rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold transition-colors"
            >
              Kaydet
            </button>
          </div>
        </form>
      </ModalSheet>

      {/* New Missing Topic Modal Sheet (Mobile) */}
      <ModalSheet
        open={missingModalOpen}
        onClose={() => setMissingModalOpen(false)}
        title="Yeni Eksik Konu"
      >
        <form onSubmit={handleSubmitMissingModal} className="space-y-4">
          <div>
            <label
              htmlFor="modal-miss-subject"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Ders
            </label>
            <select
              id="modal-miss-subject"
              value={missSubject}
              onChange={(e) => setMissSubject(e.target.value as SubjectKey)}
              className="w-full min-h-[46px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1116] text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              {SUBJECTS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="modal-miss-title"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Konu Başlığı
            </label>
            <input
              id="modal-miss-title"
              type="text"
              autoFocus
              value={missTitle}
              onChange={(e) => {
                setMissTitle(e.target.value);
                if (missError) setMissError('');
              }}
              placeholder="Örn: Protein sentezi aşamaları"
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1116] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            />
            {missError && (
              <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                {missError}
              </p>
            )}
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Öncelik
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl">
              <button
                type="button"
                onClick={() => setMissPriority('acil')}
                className={`min-h-[42px] rounded-lg text-xs font-bold transition-colors ${
                  missPriority === 'acil'
                    ? 'bg-rose-700 text-white dark:bg-rose-500 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Acil
              </button>
              <button
                type="button"
                onClick={() => setMissPriority('normal')}
                className={`min-h-[42px] rounded-lg text-xs font-bold transition-colors ${
                  missPriority === 'normal'
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Normal
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="modal-miss-note"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Kısa Not (İsteğe Bağlı)
            </label>
            <textarea
              id="modal-miss-note"
              rows={2}
              value={missNote}
              onChange={(e) => setMissNote(e.target.value)}
              placeholder="Tekrar ederken dikkat edilecek nokta"
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1116] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 resize-none"
            />
          </div>

          <div className="pt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMissingModalOpen(false)}
              className="flex-1 min-h-[46px] rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[46px] rounded-xl bg-teal-700 text-white dark:bg-teal-500 dark:text-slate-950 text-sm font-semibold"
            >
              Ekle
            </button>
          </div>
        </form>
      </ModalSheet>

      {/* Week Rollover / Reset Modal */}
      <ModalSheet
        open={rolloverModalOpen}
        onClose={() => setRolloverModalOpen(false)}
        title="Haftayı Sıfırla / Yeni Haftaya Aktar"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {state.settings.weekLabel} tamamlanıyor. Yeni haftada ({state.settings.weekNumber + 1}. Hafta) nasıl devam etmek istersin?
          </p>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => setRolloverMode('carry_unfinished')}
              aria-pressed={rolloverMode === 'carry_unfinished'}
              className={`w-full text-left p-4 rounded-xl border transition-colors ${
                rolloverMode === 'carry_unfinished'
                  ? 'border-teal-700 dark:border-teal-400 bg-teal-50/60 dark:bg-teal-950/30'
                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
              }`}
            >
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Bitmeyen görevleri yeni haftaya aktar
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Tamamlanan görevler kaldırılır, kalan <span className="font-mono font-semibold">{unfinishedTaskCount}</span> görev ve açık eksik konular taşınır.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setRolloverMode('uncheck_all')}
              aria-pressed={rolloverMode === 'uncheck_all'}
              className={`w-full text-left p-4 rounded-xl border transition-colors ${
                rolloverMode === 'uncheck_all'
                  ? 'border-teal-700 dark:border-teal-400 bg-teal-50/60 dark:bg-teal-950/30'
                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
              }`}
            >
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Aynı planı sıfırdan başlat
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Tüm {state.tasks.length} görevin tikleri kaldırılır; program aynı şekilde tekrar edilir.
              </p>
            </button>
          </div>

          <label className="flex items-center gap-3 py-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={clearClosedMissing}
              onChange={(e) => setClearClosedMissing(e.target.checked)}
              className="w-5 h-5 accent-teal-700 dark:accent-teal-400 rounded"
            />
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Arşivdeki tamamlanan eksikleri de temizle
            </span>
          </label>

          <div className="pt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setRolloverModalOpen(false)}
              className="flex-1 min-h-[46px] rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              İptal
            </button>
            <button
              type="button"
              onClick={handleConfirmRollover}
              className="flex-1 min-h-[46px] rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold transition-colors"
            >
              Yeni Haftayı Başlat
            </button>
          </div>
        </div>
      </ModalSheet>
    </div>
  );
}

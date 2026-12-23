import { useMemo, useState } from 'react';
import {
  Archive,
  Check,
  ChevronDown,
  ChevronUp,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  SUBJECT_MAP,
  SUBJECTS,
  type MissingTopic,
  type PriorityLevel,
  type SubjectKey,
} from '../types/study';
import { formatTurkishDate } from '../utils/studyLogic';

interface MissingTopicsViewProps {
  missingTopics: MissingTopic[];
  onToggleMissing: (id: string) => void;
  onDeleteMissing: (id: string) => void;
  onOpenNewMissing: () => void;
  onQuickAddMissing: (input: {
    subject: SubjectKey;
    title: string;
    priority: PriorityLevel;
    note?: string;
  }) => void;
}

export function MissingTopicsView({
  missingTopics,
  onToggleMissing,
  onDeleteMissing,
  onOpenNewMissing,
  onQuickAddMissing,
}: MissingTopicsViewProps) {
  const [priorityFilter, setPriorityFilter] = useState<'tumu' | PriorityLevel>('tumu');
  const [subjectFilter, setSubjectFilter] = useState<'tumu' | SubjectKey>('tumu');
  const [archiveOpen, setArchiveOpen] = useState(true);

  // Desktop inline quick-add state
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<SubjectKey>('biyoloji');
  const [priority, setPriority] = useState<PriorityLevel>('acil');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');

  const { openItems, completedItems, urgentCount } = useMemo(() => {
    const open = missingTopics
      .filter((m) => !m.completed)
      .sort((a, b) => {
        if (a.priority !== b.priority) return a.priority === 'acil' ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      });
    const completed = missingTopics
      .filter((m) => m.completed)
      .sort((a, b) => (b.completedAt || b.createdAt).localeCompare(a.completedAt || a.createdAt));
    return {
      openItems: open,
      completedItems: completed,
      urgentCount: open.filter((m) => m.priority === 'acil').length,
    };
  }, [missingTopics]);

  const filteredOpen = useMemo(() => {
    return openItems.filter((item) => {
      if (priorityFilter !== 'tumu' && item.priority !== priorityFilter) return false;
      if (subjectFilter !== 'tumu' && item.subject !== subjectFilter) return false;
      return true;
    });
  }, [openItems, priorityFilter, subjectFilter]);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setFormError('Lütfen eksik konu başlığını yazın.');
      return;
    }
    onQuickAddMissing({
      subject,
      title: trimmed,
      priority,
      note: note.trim() || undefined,
    });
    setTitle('');
    setNote('');
    setFormError('');
  };

  return (
    <div className="space-y-6">
      {/* Header summary */}
      <section className="bg-white dark:bg-[#161B22] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 md:p-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Öncelikli tekrar listesi ve arşiv
            </p>
            <h1 className="mt-1 font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Eksik Konu Takibi
            </h1>
          </div>

          <div className="flex items-center gap-5">
            <div>
              <div className="font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-slate-100 leading-none">
                {openItems.length}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                açık eksik
              </div>
            </div>
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
            <div>
              <div className="font-mono tabular-nums text-2xl font-bold text-rose-700 dark:text-rose-400 leading-none">
                {urgentCount}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                acil öncelik
              </div>
            </div>
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
            <div>
              <div className="font-mono tabular-nums text-2xl font-bold text-teal-700 dark:text-teal-300 leading-none">
                {completedItems.length}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                tamamlandı
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Desktop persistent add form / Mobile button */}
        <section className="lg:col-span-1">
          <div className="lg:hidden">
            <button
              type="button"
              onClick={onOpenNewMissing}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-teal-700 text-white dark:bg-teal-500 dark:text-slate-950 font-semibold text-sm active:scale-[0.98] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <Plus className="w-4 h-4" />
              Yeni Eksik Konu Ekle
            </button>
          </div>

          <form
            onSubmit={handleQuickSubmit}
            className="hidden lg:block bg-white dark:bg-[#161B22] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4"
          >
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              Eksik Konu Ekle
            </h2>

            <div>
              <label
                htmlFor="quick-missing-subject"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Ders
              </label>
              <select
                id="quick-missing-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value as SubjectKey)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1116] text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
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
                htmlFor="quick-missing-title"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Konu Başlığı
              </label>
              <input
                id="quick-missing-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder="Örn: Protein sentezi aşamaları"
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1116] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              />
              {formError && (
                <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {formError}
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
                  onClick={() => setPriority('acil')}
                  className={`min-h-[38px] rounded-lg text-xs font-bold transition-colors ${
                    priority === 'acil'
                      ? 'bg-rose-700 text-white dark:bg-rose-500 dark:text-slate-950'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  Acil
                </button>
                <button
                  type="button"
                  onClick={() => setPriority('normal')}
                  className={`min-h-[38px] rounded-lg text-xs font-bold transition-colors ${
                    priority === 'normal'
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  Normal
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="quick-missing-note"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Kısa Not (İsteğe Bağlı)
              </label>
              <textarea
                id="quick-missing-note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Hangi soru tipinde takıldın?"
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1116] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 font-semibold text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <Plus className="w-4 h-4" />
              Listeye Ekle
            </button>
          </form>
        </section>

        {/* Active Missing List + Archive */}
        <div className="lg:col-span-2 space-y-5">
          {/* Filter controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-white dark:bg-[#161B22] border border-slate-200 dark:border-slate-800 rounded-xl">
              {(
                [
                  { key: 'tumu', label: 'Tümü' },
                  { key: 'acil', label: 'Acil' },
                  { key: 'normal', label: 'Normal' },
                ] as const
              ).map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setPriorityFilter(f.key)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                    priorityFilter === f.key
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <select
              aria-label="Derse göre filtrele"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value as 'tumu' | SubjectKey)}
              className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161B22] text-xs font-semibold text-slate-700 dark:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <option value="tumu">Tüm Dersler</option>
              {SUBJECTS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {/* Open Topics */}
          <section className="bg-white dark:bg-[#161B22] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                Açık Eksik Konular ({filteredOpen.length})
              </h2>
            </div>

            {filteredOpen.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {openItems.length === 0
                    ? 'Harika, şu an açık eksik konun bulunmuyor.'
                    : 'Seçili filtrelere uygun eksik konu yok.'}
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filteredOpen.map((item) => {
                  const subj = SUBJECT_MAP[item.subject];
                  return (
                    <li
                      key={item.id}
                      className="flex items-start gap-2 pr-2 pl-1.5 py-2.5 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={false}
                        aria-label={`${item.title} konusunu tamamlandı olarak işaretle`}
                        onClick={() => onToggleMissing(item.id)}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                      >
                        <span className="w-7 h-7 rounded-lg border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0E1116] hover:border-teal-600 dark:hover:border-teal-400 flex items-center justify-center transition-colors" />
                      </button>

                      <div className="flex-1 min-w-0 py-1">
                        <p className="text-sm md:text-[15px] font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                          {item.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                          <span className={`font-semibold ${subj.textClass}`}>
                            {subj.label}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              item.priority === 'acil'
                                ? 'font-bold text-rose-700 dark:text-rose-400'
                                : 'font-medium text-slate-600 dark:text-slate-300'
                            }
                          >
                            {item.priority === 'acil' ? 'Acil Öncelik' : 'Normal'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{formatTurkishDate(item.createdAt.slice(0, 10))}</span>
                        </div>
                        {item.note && (
                          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            {item.note}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onDeleteMissing(item.id)}
                        aria-label={`${item.title} eksiğini sil`}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Completed Missing Archive */}
          <section className="bg-white dark:bg-[#161B22] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <button
              type="button"
              onClick={() => setArchiveOpen((prev) => !prev)}
              aria-expanded={archiveOpen}
              className="w-full min-h-[56px] px-5 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600"
            >
              <span className="inline-flex items-center gap-2 font-display text-sm md:text-base font-bold text-slate-800 dark:text-slate-200">
                <Archive className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                Tamamlanan Eksikler ({completedItems.length})
              </span>
              {archiveOpen ? (
                <ChevronUp className="w-5 h-5 text-slate-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-400" />
              )}
            </button>

            {archiveOpen && (
              <div className="border-t border-slate-100 dark:border-slate-800">
                {completedItems.length === 0 ? (
                  <p className="px-5 py-6 text-sm text-slate-500 dark:text-slate-400 text-center">
                    Henüz kapatılan eksik konu yok.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {completedItems.map((item) => {
                      const subj = SUBJECT_MAP[item.subject];
                      return (
                        <li
                          key={item.id}
                          className="flex items-center gap-2 pr-2 pl-4 py-2.5"
                        >
                          <span className="w-6 h-6 rounded-md bg-teal-700/15 dark:bg-teal-400/20 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
                            <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
                          </span>

                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium line-through text-slate-500 dark:text-slate-400 truncate">
                              {item.title}
                            </p>
                            <div className="text-xs text-slate-400 dark:text-slate-500">
                              {subj.label} · Kapatıldı
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => onToggleMissing(item.id)}
                            aria-label={`${item.title} konusunu geri al`}
                            className="min-h-[40px] px-2.5 inline-flex items-center gap-1 rounded-lg text-xs font-semibold text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/40 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Geri Al
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteMissing(item.id)}
                            aria-label={`${item.title} kaydını kalıcı sil`}
                            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

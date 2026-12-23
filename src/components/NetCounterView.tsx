import { useMemo, useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import {
  PENALTY_OPTIONS,
  RECORD_KIND_LABELS,
  SUBJECT_MAP,
  SUBJECTS,
  type NetRecord,
  type PenaltyRule,
  type RecordKind,
  type SubjectKey,
} from '../types/study';
import {
  calculateNet,
  calculateTotalQuestions,
  formatNet,
  formatTurkishDate,
  getTodayIsoDate,
  summarizeNetRecords,
} from '../utils/studyLogic';

interface NetCounterViewProps {
  netRecords: NetRecord[];
  penaltyWrongCount: PenaltyRule;
  onChangePenalty: (rule: PenaltyRule) => void;
  onAddRecord: (input: {
    subject: SubjectKey;
    label: string;
    kind: RecordKind;
    correct: number;
    wrong: number;
    blank: number;
    date: string;
  }) => void;
  onDeleteRecord: (id: string) => void;
}

interface CounterFieldProps {
  id: string;
  label: string;
  value: number;
  accentClass: string;
  onChange: (next: number) => void;
}

function CounterField({ id, label, value, accentClass, onChange }: CounterFieldProps) {
  const decrement = () => onChange(Math.max(0, value - 1));
  const increment = () => onChange(Math.min(200, value + 1));

  return (
    <div>
      <label
        htmlFor={id}
        className={`block text-xs font-bold mb-1.5 ${accentClass}`}
      >
        {label}
      </label>
      <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1116] overflow-hidden">
        <button
          type="button"
          onClick={decrement}
          aria-label={`${label} azalt`}
          className="min-w-[44px] sm:min-w-[36px] min-h-[48px] flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 active:bg-slate-200 dark:active:bg-slate-700 transition-colors shrink-0"
        >
          <Minus className="w-4 h-4" />
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={0}
          max={200}
          value={value}
          onChange={(e) => {
            const parsed = parseInt(e.target.value, 10);
            if (Number.isNaN(parsed)) {
              onChange(0);
            } else {
              onChange(Math.max(0, Math.min(200, parsed)));
            }
          }}
          className="w-full min-w-0 h-[48px] text-center font-mono tabular-nums text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600"
        />
        <button
          type="button"
          onClick={increment}
          aria-label={`${label} artır`}
          className="min-w-[44px] sm:min-w-[36px] min-h-[48px] flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 active:bg-slate-200 dark:active:bg-slate-700 transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function NetCounterView({
  netRecords,
  penaltyWrongCount,
  onChangePenalty,
  onAddRecord,
  onDeleteRecord,
}: NetCounterViewProps) {
  const [subject, setSubject] = useState<SubjectKey>('biyoloji');
  const [label, setLabel] = useState('');
  const [kind, setKind] = useState<RecordKind>('soru');
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [blank, setBlank] = useState(0);
  const [date, setDate] = useState(getTodayIsoDate());
  const [historyFilter, setHistoryFilter] = useState<'tumu' | SubjectKey>('tumu');
  const [error, setError] = useState('');

  const summary = useMemo(
    () => summarizeNetRecords(netRecords, penaltyWrongCount),
    [netRecords, penaltyWrongCount]
  );

  const liveTotal = calculateTotalQuestions(correct, wrong, blank);
  const liveNet = calculateNet(correct, wrong, penaltyWrongCount);

  const filteredHistory = useMemo(() => {
    const list = [...netRecords].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (historyFilter === 'tumu') return list;
    return list.filter((r) => r.subject === historyFilter);
  }, [netRecords, historyFilter]);

  const activeRuleOption = PENALTY_OPTIONS.find((p) => p.value === penaltyWrongCount);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (liveTotal === 0) {
      setError('Lütfen en az bir Doğru, Yanlış veya Boş sayısı girin.');
      return;
    }
    const cleanLabel =
      label.trim() || `${SUBJECT_MAP[subject].label} ${RECORD_KIND_LABELS[kind]}`;
    onAddRecord({
      subject,
      label: cleanLabel,
      kind,
      correct,
      wrong,
      blank,
      date: date || getTodayIsoDate(),
    });
    setLabel('');
    setCorrect(0);
    setWrong(0);
    setBlank(0);
    setError('');
  };

  return (
    <div className="space-y-6">
      {/* KPI Header Strip */}
      <section className="bg-white dark:bg-[#161B22] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 md:p-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Otomatik net hesabı · {activeRuleOption?.label}
            </p>
            <h1 className="mt-1 font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Net ve Soru Sayacı
            </h1>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
            {PENALTY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChangePenalty(opt.value)}
                aria-label={opt.label}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-mono font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  penaltyWrongCount === opt.value
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {opt.shortLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Single-glance totals */}
        <div className="mt-5 pt-5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Toplam Net
            </div>
            <div className="mt-1 font-mono tabular-nums text-2xl md:text-3xl font-bold text-teal-700 dark:text-teal-300">
              {formatNet(summary.overall.net)}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Toplam Soru
            </div>
            <div className="mt-1 font-mono tabular-nums text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-100">
              {summary.overall.totalQuestions}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Doğru / Yanlış / Boş
            </div>
            <div className="mt-2 font-mono tabular-nums text-base md:text-lg font-bold text-slate-900 dark:text-slate-100">
              <span className="text-emerald-700 dark:text-emerald-400">{summary.overall.correct}</span>
              <span className="text-slate-300 dark:text-slate-600 mx-1">/</span>
              <span className="text-rose-700 dark:text-rose-400">{summary.overall.wrong}</span>
              <span className="text-slate-300 dark:text-slate-600 mx-1">/</span>
              <span className="text-slate-500 dark:text-slate-400">{summary.overall.blank}</span>
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              İsabet Oranı
            </div>
            <div className="mt-1 font-mono tabular-nums text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-100">
              %{summary.overall.accuracyPercent}
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Entry Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 bg-white dark:bg-[#161B22] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4"
        >
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
            Yeni Çalışma / Deneme Kaydı
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="net-subject"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Ders
              </label>
              <select
                id="net-subject"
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
                htmlFor="net-kind"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Kayıt Türü
              </label>
              <select
                id="net-kind"
                value={kind}
                onChange={(e) => setKind(e.target.value as RecordKind)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1116] text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                <option value="soru">Soru Çözümü</option>
                <option value="brans">Branş Denemesi</option>
                <option value="deneme">Genel Deneme</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <CounterField
              id="net-correct"
              label="Doğru"
              value={correct}
              accentClass="text-emerald-700 dark:text-emerald-400"
              onChange={(v) => {
                setCorrect(v);
                if (error) setError('');
              }}
            />
            <CounterField
              id="net-wrong"
              label="Yanlış"
              value={wrong}
              accentClass="text-rose-700 dark:text-rose-400"
              onChange={(v) => {
                setWrong(v);
                if (error) setError('');
              }}
            />
            <CounterField
              id="net-blank"
              label="Boş"
              value={blank}
              accentClass="text-slate-600 dark:text-slate-400"
              onChange={(v) => {
                setBlank(v);
                if (error) setError('');
              }}
            />
          </div>

          {/* Live Calculated Output */}
          <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 px-4 py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Anlık Net ({activeRuleOption?.shortLabel})
              </div>
              <div className="mt-0.5 font-mono tabular-nums text-2xl font-bold text-teal-700 dark:text-teal-300">
                {formatNet(liveNet)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Toplam Soru
              </div>
              <div className="mt-0.5 font-mono tabular-nums text-xl font-bold text-slate-900 dark:text-slate-100">
                {liveTotal}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="net-label"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Başlık (İsteğe Bağlı)
              </label>
              <input
                id="net-label"
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Örn: Hücre Deneme 3"
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1116] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              />
            </div>

            <div>
              <label
                htmlFor="net-date"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Tarih
              </label>
              <input
                id="net-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1116] text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              />
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 font-semibold text-sm transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <Plus className="w-4 h-4" />
            Net Kaydını Ekle
          </button>
        </form>

        {/* Subject Summary Grid + History */}
        <div className="lg:col-span-7 space-y-5">
          <section>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100 mb-3">
              Ders Bazlı Özet
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {summary.bySubject.map((item) => {
                const subj = SUBJECT_MAP[item.subject];
                return (
                  <button
                    key={item.subject}
                    type="button"
                    onClick={() =>
                      setHistoryFilter((prev) =>
                        prev === item.subject ? 'tumu' : item.subject
                      )
                    }
                    className={`text-left bg-white dark:bg-[#161B22] rounded-2xl border p-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                      historyFilter === item.subject
                        ? 'border-teal-700 dark:border-teal-400'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-bold truncate ${subj.textClass}`}>
                        {subj.label}
                      </span>
                    </div>
                    <div className="mt-2 font-mono tabular-nums text-lg font-bold text-slate-900 dark:text-slate-100">
                      {formatNet(item.net)}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums whitespace-nowrap">
                      {item.totalQuestions} soru · {item.correct}D {item.wrong}Y
                    </div>
                  </button>
                );
              })}

              {/* Balanced 8th tile: Overall / Reset filter */}
              <button
                type="button"
                onClick={() => setHistoryFilter('tumu')}
                className={`text-left rounded-2xl border p-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                  historyFilter === 'tumu'
                    ? 'bg-teal-700 text-white border-teal-700 dark:bg-teal-500 dark:text-slate-950 dark:border-teal-500'
                    : 'bg-white dark:bg-[#161B22] border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 hover:border-teal-600'
                }`}
              >
                <div
                  className={`text-xs font-bold truncate ${
                    historyFilter === 'tumu'
                      ? 'text-teal-50 dark:text-slate-900'
                      : 'text-teal-700 dark:text-teal-300'
                  }`}
                >
                  Tüm Dersler
                </div>
                <div className="mt-2 font-mono tabular-nums text-lg font-bold">
                  {formatNet(summary.overall.net)}
                </div>
                <div
                  className={`mt-1 text-[11px] font-mono tabular-nums whitespace-nowrap ${
                    historyFilter === 'tumu'
                      ? 'text-teal-100 dark:text-slate-900/80'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {summary.overall.totalQuestions} soru toplam
                </div>
              </button>
            </div>
          </section>

          <section className="bg-white dark:bg-[#161B22] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                Geçmiş Kayıtlar ({filteredHistory.length})
              </h2>
              {historyFilter !== 'tumu' && (
                <button
                  type="button"
                  onClick={() => setHistoryFilter('tumu')}
                  className="text-xs font-semibold text-teal-700 dark:text-teal-300 hover:underline"
                >
                  Filtreyi temizle
                </button>
              )}
            </div>

            {filteredHistory.length === 0 ? (
              <p className="px-5 py-10 text-sm text-slate-500 dark:text-slate-400 text-center">
                Bu filtrede henüz net kaydı bulunmuyor.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filteredHistory.map((rec) => {
                  const subj = SUBJECT_MAP[rec.subject];
                  const net = calculateNet(rec.correct, rec.wrong, penaltyWrongCount);
                  const total = calculateTotalQuestions(rec.correct, rec.wrong, rec.blank);
                  return (
                    <li
                      key={rec.id}
                      className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {rec.label}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                          <span className={`font-semibold ${subj.textClass}`}>
                            {subj.label}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{RECORD_KIND_LABELS[rec.kind]}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatTurkishDate(rec.date)}</span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="font-mono tabular-nums text-base font-bold text-teal-700 dark:text-teal-300">
                          {formatNet(net)} net
                        </div>
                        <div className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                          {rec.correct}D {rec.wrong}Y {rec.blank}B ({total})
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onDeleteRecord(rec.id)}
                        aria-label={`${rec.label} kaydını sil`}
                        className="min-w-[40px] min-h-[40px] -mr-2 flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

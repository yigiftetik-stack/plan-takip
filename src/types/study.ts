export type DayKey =
  | 'pazartesi'
  | 'sali'
  | 'carsamba'
  | 'persembe'
  | 'cuma'
  | 'cumartesi'
  | 'pazar';

export type SubjectKey =
  | 'biyoloji'
  | 'fen'
  | 'turkce'
  | 'tarih'
  | 'cografya'
  | 'ingilizce'
  | 'matematik';

export type PriorityLevel = 'acil' | 'normal';

export type PenaltyRule = 4 | 3 | 2 | 0; // 4 = 4 yanlış 1 doğru götürür, 0 = götürmez

export type ThemeMode = 'light' | 'dark';

export type TabKey = 'plan' | 'eksikler' | 'net' | 'ozet';

export type RecordKind = 'soru' | 'brans' | 'deneme';

export interface DayMeta {
  key: DayKey;
  label: string;
  shortLabel: string;
  isCatchup?: boolean;
}

export interface SubjectMeta {
  key: SubjectKey;
  label: string;
  shortLabel: string;
  barClass: string;
  textClass: string;
  group: 'fen' | 'sozel' | 'sayisal';
}

export interface StudyTask {
  id: string;
  day: DayKey;
  subject: SubjectKey;
  title: string;
  targetQuestions: number;
  completed: boolean;
  carriedOver?: boolean;
  sourceMissingId?: string;
}

export interface MissingTopic {
  id: string;
  subject: SubjectKey;
  title: string;
  priority: PriorityLevel;
  note?: string;
  completed: boolean;
  createdAt: string;
  completedAt?: string;
}

export interface NetRecord {
  id: string;
  subject: SubjectKey;
  label: string;
  kind: RecordKind;
  correct: number;
  wrong: number;
  blank: number;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

export interface AppSettings {
  penaltyWrongCount: PenaltyRule;
  theme: ThemeMode;
  weekLabel: string;
  weekNumber: number;
}

export interface AppState {
  tasks: StudyTask[];
  missingTopics: MissingTopic[];
  netRecords: NetRecord[];
  settings: AppSettings;
}

export const DAYS: DayMeta[] = [
  { key: 'pazartesi', label: 'Pazartesi', shortLabel: 'Pzt' },
  { key: 'sali', label: 'Salı', shortLabel: 'Sal' },
  { key: 'carsamba', label: 'Çarşamba', shortLabel: 'Çar' },
  { key: 'persembe', label: 'Perşembe', shortLabel: 'Per' },
  { key: 'cuma', label: 'Cuma', shortLabel: 'Cum' },
  { key: 'cumartesi', label: 'Cumartesi', shortLabel: 'Cmt' },
  { key: 'pazar', label: 'Pazar', shortLabel: 'Paz', isCatchup: true },
];

export const SUBJECTS: SubjectMeta[] = [
  {
    key: 'biyoloji',
    label: 'Biyoloji',
    shortLabel: 'Biy',
    barClass: 'bg-emerald-600 dark:bg-emerald-400',
    textClass: 'text-emerald-700 dark:text-emerald-300',
    group: 'fen',
  },
  {
    key: 'fen',
    label: 'Fen Bilimleri',
    shortLabel: 'Fen',
    barClass: 'bg-teal-600 dark:bg-teal-400',
    textClass: 'text-teal-700 dark:text-teal-300',
    group: 'fen',
  },
  {
    key: 'turkce',
    label: 'Türkçe / Edebiyat',
    shortLabel: 'Trk',
    barClass: 'bg-amber-600 dark:bg-amber-400',
    textClass: 'text-amber-700 dark:text-amber-300',
    group: 'sozel',
  },
  {
    key: 'tarih',
    label: 'Tarih',
    shortLabel: 'Tar',
    barClass: 'bg-orange-600 dark:bg-orange-400',
    textClass: 'text-orange-700 dark:text-orange-300',
    group: 'sozel',
  },
  {
    key: 'cografya',
    label: 'Coğrafya',
    shortLabel: 'Coğ',
    barClass: 'bg-sky-600 dark:bg-sky-400',
    textClass: 'text-sky-700 dark:text-sky-300',
    group: 'sozel',
  },
  {
    key: 'ingilizce',
    label: 'İngilizce',
    shortLabel: 'İng',
    barClass: 'bg-indigo-600 dark:bg-indigo-400',
    textClass: 'text-indigo-700 dark:text-indigo-300',
    group: 'sozel',
  },
  {
    key: 'matematik',
    label: 'Matematik',
    shortLabel: 'Mat',
    barClass: 'bg-slate-600 dark:bg-slate-400',
    textClass: 'text-slate-700 dark:text-slate-300',
    group: 'sayisal',
  },
];

export const SUBJECT_MAP: Record<SubjectKey, SubjectMeta> = SUBJECTS.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<SubjectKey, SubjectMeta>
);

export const DAY_MAP: Record<DayKey, DayMeta> = DAYS.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<DayKey, DayMeta>
);

export const PENALTY_OPTIONS: { value: PenaltyRule; label: string; shortLabel: string }[] = [
  { value: 4, label: '4 yanlış 1 doğru götürür', shortLabel: '4Y = 1D' },
  { value: 3, label: '3 yanlış 1 doğru götürür', shortLabel: '3Y = 1D' },
  { value: 2, label: '2 yanlış 1 doğru götürür', shortLabel: '2Y = 1D' },
  { value: 0, label: 'Yanlış doğruyu götürmez', shortLabel: 'Net = D' },
];

export const RECORD_KIND_LABELS: Record<RecordKind, string> = {
  soru: 'Soru Çözümü',
  brans: 'Branş Denemesi',
  deneme: 'Genel Deneme',
};

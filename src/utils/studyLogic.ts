import {
  DAYS,
  SUBJECTS,
  type AppState,
  type DayKey,
  type MissingTopic,
  type NetRecord,
  type PenaltyRule,
  type StudyTask,
  type SubjectKey,
} from '../types/study';

export const STORAGE_KEY = 'netrota_state_v1';

/**
 * Calculates net score given correct/wrong counts and penalty rule.
 * penaltyWrongCount = 4 means 4 wrong answers deduct 1 correct answer.
 * penaltyWrongCount = 0 means wrong answers do not deduct from correct.
 */
export function calculateNet(
  correct: number,
  wrong: number,
  penaltyWrongCount: PenaltyRule
): number {
  const safeCorrect = Math.max(0, Number.isFinite(correct) ? correct : 0);
  const safeWrong = Math.max(0, Number.isFinite(wrong) ? wrong : 0);
  if (penaltyWrongCount <= 0) {
    return roundNet(safeCorrect);
  }
  return roundNet(safeCorrect - safeWrong / penaltyWrongCount);
}

export function roundNet(value: number): number {
  return Math.round(value * 100) / 100;
}

export function formatNet(value: number): string {
  const rounded = roundNet(value);
  return rounded.toFixed(2).replace('.', ',');
}

export function calculateTotalQuestions(
  correct: number,
  wrong: number,
  blank: number
): number {
  return (
    Math.max(0, Math.floor(correct || 0)) +
    Math.max(0, Math.floor(wrong || 0)) +
    Math.max(0, Math.floor(blank || 0))
  );
}

export interface ProgressStats {
  total: number;
  completed: number;
  remaining: number;
  percentage: number;
  totalQuestions: number;
  completedQuestions: number;
}

export function calculateProgress(tasks: StudyTask[]): ProgressStats {
  const total = tasks.length;
  let completed = 0;
  let totalQuestions = 0;
  let completedQuestions = 0;

  for (const task of tasks) {
    const q = Math.max(0, task.targetQuestions || 0);
    totalQuestions += q;
    if (task.completed) {
      completed += 1;
      completedQuestions += q;
    }
  }

  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
  return {
    total,
    completed,
    remaining: Math.max(0, total - completed),
    percentage,
    totalQuestions,
    completedQuestions,
  };
}

export interface DayProgress extends ProgressStats {
  day: DayKey;
}

export function calculateDayProgressMap(
  tasks: StudyTask[]
): Record<DayKey, DayProgress> {
  const grouped = {} as Record<DayKey, StudyTask[]>;
  for (const d of DAYS) {
    grouped[d.key] = [];
  }
  for (const task of tasks) {
    if (grouped[task.day]) {
      grouped[task.day].push(task);
    }
  }
  const result = {} as Record<DayKey, DayProgress>;
  for (const d of DAYS) {
    result[d.key] = {
      day: d.key,
      ...calculateProgress(grouped[d.key]),
    };
  }
  return result;
}

export interface SubjectNetSummary {
  subject: SubjectKey;
  recordCount: number;
  correct: number;
  wrong: number;
  blank: number;
  solvedQuestions: number; // D + Y
  totalQuestions: number; // D + Y + B
  net: number;
  accuracyPercent: number; // D / (D + Y)
}

export function summarizeNetRecords(
  records: NetRecord[],
  penaltyWrongCount: PenaltyRule
): {
  overall: {
    recordCount: number;
    correct: number;
    wrong: number;
    blank: number;
    solvedQuestions: number;
    totalQuestions: number;
    net: number;
    accuracyPercent: number;
  };
  bySubject: SubjectNetSummary[];
} {
  const buckets = new Map<
    SubjectKey,
    { recordCount: number; correct: number; wrong: number; blank: number }
  >();

  for (const s of SUBJECTS) {
    buckets.set(s.key, { recordCount: 0, correct: 0, wrong: 0, blank: 0 });
  }

  let totalC = 0;
  let totalW = 0;
  let totalB = 0;

  for (const r of records) {
    const c = Math.max(0, r.correct || 0);
    const w = Math.max(0, r.wrong || 0);
    const b = Math.max(0, r.blank || 0);
    totalC += c;
    totalW += w;
    totalB += b;
    const bucket = buckets.get(r.subject);
    if (bucket) {
      bucket.recordCount += 1;
      bucket.correct += c;
      bucket.wrong += w;
      bucket.blank += b;
    }
  }

  const bySubject: SubjectNetSummary[] = SUBJECTS.map((s) => {
    const b = buckets.get(s.key)!;
    const solved = b.correct + b.wrong;
    const total = solved + b.blank;
    return {
      subject: s.key,
      recordCount: b.recordCount,
      correct: b.correct,
      wrong: b.wrong,
      blank: b.blank,
      solvedQuestions: solved,
      totalQuestions: total,
      net: calculateNet(b.correct, b.wrong, penaltyWrongCount),
      accuracyPercent: solved === 0 ? 0 : Math.round((b.correct / solved) * 100),
    };
  });

  const overallSolved = totalC + totalW;
  const overallTotal = overallSolved + totalB;

  return {
    overall: {
      recordCount: records.length,
      correct: totalC,
      wrong: totalW,
      blank: totalB,
      solvedQuestions: overallSolved,
      totalQuestions: overallTotal,
      net: calculateNet(totalC, totalW, penaltyWrongCount),
      accuracyPercent:
        overallSolved === 0 ? 0 : Math.round((totalC / overallSolved) * 100),
    },
    bySubject,
  };
}

export interface SubjectBalanceItem {
  subject: SubjectKey;
  taskCount: number;
  completedCount: number;
  targetQuestions: number;
  sharePercent: number;
}

export function calculateSubjectBalance(tasks: StudyTask[]): SubjectBalanceItem[] {
  const totalQ = tasks.reduce((sum, t) => sum + Math.max(0, t.targetQuestions || 0), 0);
  const totalCount = tasks.length;

  return SUBJECTS.map((s) => {
    const subTasks = tasks.filter((t) => t.subject === s.key);
    const targetQuestions = subTasks.reduce(
      (sum, t) => sum + Math.max(0, t.targetQuestions || 0),
      0
    );
    const sharePercent =
      totalQ > 0
        ? Math.round((targetQuestions / totalQ) * 100)
        : totalCount > 0
          ? Math.round((subTasks.length / totalCount) * 100)
          : 0;
    return {
      subject: s.key,
      taskCount: subTasks.length,
      completedCount: subTasks.filter((t) => t.completed).length,
      targetQuestions,
      sharePercent,
    };
  });
}

export type RolloverMode = 'carry_unfinished' | 'uncheck_all';

/**
 * Transitions the weekly plan to a new week.
 * - 'carry_unfinished': keeps only incomplete tasks (marked carriedOver: true) and drops completed tasks.
 * - 'uncheck_all': resets all existing tasks' checkboxes so the same routine can be repeated.
 * In both modes, open missing topics are preserved. Optionally archive cleanup keeps completed missing topics or removes them.
 */
export function rolloverWeek(
  state: AppState,
  mode: RolloverMode,
  clearCompletedMissing = false
): AppState {
  const nextWeekNumber = state.settings.weekNumber + 1;
  const nextTasks: StudyTask[] =
    mode === 'carry_unfinished'
      ? state.tasks
          .filter((t) => !t.completed)
          .map((t) => ({ ...t, completed: false, carriedOver: true }))
      : state.tasks.map((t) => ({ ...t, completed: false, carriedOver: false }));

  const nextMissing: MissingTopic[] = clearCompletedMissing
    ? state.missingTopics.filter((m) => !m.completed)
    : state.missingTopics;

  return {
    ...state,
    tasks: nextTasks,
    missingTopics: nextMissing,
    settings: {
      ...state.settings,
      weekNumber: nextWeekNumber,
      weekLabel: `${nextWeekNumber}. Hafta`,
    },
  };
}

/**
 * Converts JavaScript Date.getDay() (0=Sunday..6=Saturday) into Turkish DayKey.
 */
export function getTodayDayKey(date: Date = new Date()): DayKey {
  const jsDay = date.getDay();
  const map: Record<number, DayKey> = {
    1: 'pazartesi',
    2: 'sali',
    3: 'carsamba',
    4: 'persembe',
    5: 'cuma',
    6: 'cumartesi',
    0: 'pazar',
  };
  return map[jsDay] ?? 'pazartesi';
}

export function getTodayIsoDate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatTurkishDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const months = [
    'Oca',
    'Şub',
    'Mar',
    'Nis',
    'May',
    'Haz',
    'Tem',
    'Ağu',
    'Eyl',
    'Eki',
    'Kas',
    'Ara',
  ];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  if (Number.isNaN(monthIdx) || Number.isNaN(day) || !months[monthIdx]) {
    return isoDate;
  }
  return `${day} ${months[monthIdx]}`;
}

export function loadState(fallback: AppState): AppState {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (
      !parsed ||
      !Array.isArray(parsed.tasks) ||
      !Array.isArray(parsed.missingTopics) ||
      !Array.isArray(parsed.netRecords) ||
      !parsed.settings
    ) {
      return fallback;
    }
    return {
      tasks: parsed.tasks,
      missingTopics: parsed.missingTopics,
      netRecords: parsed.netRecords,
      settings: {
        penaltyWrongCount:
          parsed.settings.penaltyWrongCount === 4 ||
          parsed.settings.penaltyWrongCount === 3 ||
          parsed.settings.penaltyWrongCount === 2 ||
          parsed.settings.penaltyWrongCount === 0
            ? parsed.settings.penaltyWrongCount
            : 4,
        theme: parsed.settings.theme === 'dark' ? 'dark' : 'light',
        weekLabel:
          typeof parsed.settings.weekLabel === 'string' && parsed.settings.weekLabel.trim()
            ? parsed.settings.weekLabel
            : fallback.settings.weekLabel,
        weekNumber:
          typeof parsed.settings.weekNumber === 'number' && parsed.settings.weekNumber >= 1
            ? parsed.settings.weekNumber
            : fallback.settings.weekNumber,
      },
    };
  } catch {
    return fallback;
  }
}

export function saveState(state: AppState): void {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private mode failures silently
  }
}

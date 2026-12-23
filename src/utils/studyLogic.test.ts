import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateNet,
  calculateProgress,
  calculateDayProgressMap,
  calculateSubjectBalance,
  summarizeNetRecords,
  rolloverWeek,
  formatNet,
  formatTurkishDate,
  getTodayDayKey,
} from './studyLogic';
import type { AppState, NetRecord, StudyTask } from '../types/study';

test('calculateNet computes 4Y=1D, 3Y=1D, 2Y=1D, and 0 penalty accurately', () => {
  assert.equal(calculateNet(16, 4, 4), 15);
  assert.equal(calculateNet(16, 3, 4), 15.25);
  assert.equal(calculateNet(15, 3, 3), 14);
  assert.equal(calculateNet(10, 5, 2), 7.5);
  assert.equal(calculateNet(12, 8, 0), 12);
  // Can go negative if wrong heavily exceeds correct
  assert.equal(calculateNet(1, 8, 4), -1);
});

test('formatNet formats Turkish decimal comma with two places', () => {
  assert.equal(formatNet(15), '15,00');
  assert.equal(formatNet(15.25), '15,25');
  assert.equal(formatNet(7.5), '7,50');
});

test('calculateProgress computes counts, questions, and percentage', () => {
  const tasks: StudyTask[] = [
    { id: '1', day: 'pazartesi', subject: 'biyoloji', title: 'A', targetQuestions: 40, completed: true },
    { id: '2', day: 'pazartesi', subject: 'turkce', title: 'B', targetQuestions: 20, completed: false },
    { id: '3', day: 'sali', subject: 'fen', title: 'C', targetQuestions: 20, completed: true },
    { id: '4', day: 'pazar', subject: 'tarih', title: 'D', targetQuestions: 20, completed: false },
  ];
  const progress = calculateProgress(tasks);
  assert.equal(progress.total, 4);
  assert.equal(progress.completed, 2);
  assert.equal(progress.remaining, 2);
  assert.equal(progress.percentage, 50);
  assert.equal(progress.totalQuestions, 100);
  assert.equal(progress.completedQuestions, 60);

  const empty = calculateProgress([]);
  assert.equal(empty.percentage, 0);
  assert.equal(empty.total, 0);
});

test('calculateDayProgressMap groups tasks per day correctly', () => {
  const tasks: StudyTask[] = [
    { id: '1', day: 'pazartesi', subject: 'biyoloji', title: 'A', targetQuestions: 30, completed: true },
    { id: '2', day: 'pazartesi', subject: 'turkce', title: 'B', targetQuestions: 30, completed: false },
    { id: '3', day: 'pazar', subject: 'fen', title: 'C', targetQuestions: 15, completed: true },
  ];
  const map = calculateDayProgressMap(tasks);
  assert.equal(map.pazartesi.total, 2);
  assert.equal(map.pazartesi.completed, 1);
  assert.equal(map.pazartesi.percentage, 50);
  assert.equal(map.pazar.total, 1);
  assert.equal(map.pazar.percentage, 100);
  assert.equal(map.sali.total, 0);
});

test('summarizeNetRecords aggregates overall and subject stats under penalty rule', () => {
  const records: NetRecord[] = [
    {
      id: 'n1',
      subject: 'biyoloji',
      label: 'Test 1',
      kind: 'soru',
      correct: 16,
      wrong: 4,
      blank: 0,
      date: '2026-12-22',
      createdAt: '2026-12-22T10:00:00Z',
    },
    {
      id: 'n2',
      subject: 'turkce',
      label: 'Test 2',
      kind: 'brans',
      correct: 20,
      wrong: 8,
      blank: 2,
      date: '2026-12-22',
      createdAt: '2026-12-22T11:00:00Z',
    },
  ];
  const summary4 = summarizeNetRecords(records, 4);
  assert.equal(summary4.overall.correct, 36);
  assert.equal(summary4.overall.wrong, 12);
  assert.equal(summary4.overall.blank, 2);
  assert.equal(summary4.overall.solvedQuestions, 48);
  assert.equal(summary4.overall.totalQuestions, 50);
  assert.equal(summary4.overall.net, 33);
  assert.equal(summary4.overall.accuracyPercent, 75);

  const summary3 = summarizeNetRecords(records, 3);
  assert.equal(summary3.overall.net, 32);
});

test('calculateSubjectBalance reflects question shares', () => {
  const tasks: StudyTask[] = [
    { id: '1', day: 'pazartesi', subject: 'biyoloji', title: 'A', targetQuestions: 60, completed: false },
    { id: '2', day: 'sali', subject: 'turkce', title: 'B', targetQuestions: 30, completed: false },
    { id: '3', day: 'cuma', subject: 'matematik', title: 'C', targetQuestions: 10, completed: false },
  ];
  const balance = calculateSubjectBalance(tasks);
  const bio = balance.find((b) => b.subject === 'biyoloji');
  const mat = balance.find((b) => b.subject === 'matematik');
  assert.equal(bio?.sharePercent, 60);
  assert.equal(mat?.sharePercent, 10);
});

test('rolloverWeek carries unfinished tasks or resets all checkboxes cleanly', () => {
  const baseState: AppState = {
    settings: { penaltyWrongCount: 4, theme: 'light', weekLabel: '1. Hafta', weekNumber: 1 },
    tasks: [
      { id: 't1', day: 'pazartesi', subject: 'biyoloji', title: 'Done', targetQuestions: 20, completed: true },
      { id: 't2', day: 'sali', subject: 'tarih', title: 'Left', targetQuestions: 30, completed: false },
    ],
    missingTopics: [
      { id: 'm1', subject: 'biyoloji', title: 'Open', priority: 'acil', completed: false, createdAt: '2026-12-20' },
      { id: 'm2', subject: 'fen', title: 'Closed', priority: 'normal', completed: true, createdAt: '2026-12-19' },
    ],
    netRecords: [],
  };

  const carried = rolloverWeek(baseState, 'carry_unfinished', true);
  assert.equal(carried.settings.weekNumber, 2);
  assert.equal(carried.settings.weekLabel, '2. Hafta');
  assert.equal(carried.tasks.length, 1);
  assert.equal(carried.tasks[0].id, 't2');
  assert.equal(carried.tasks[0].carriedOver, true);
  assert.equal(carried.missingTopics.length, 1);
  assert.equal(carried.missingTopics[0].id, 'm1');

  const unchecked = rolloverWeek(baseState, 'uncheck_all', false);
  assert.equal(unchecked.tasks.length, 2);
  assert.equal(unchecked.tasks.every((t) => !t.completed), true);
  assert.equal(unchecked.missingTopics.length, 2);
});

test('date helpers map Turkish day keys and dates correctly', () => {
  // 2026-12-23 is Wednesday
  assert.equal(getTodayDayKey(new Date(2026, 11, 23)), 'carsamba');
  assert.equal(getTodayDayKey(new Date(2026, 11, 27)), 'pazar');
  assert.equal(formatTurkishDate('2026-12-23'), '23 Ara');
});

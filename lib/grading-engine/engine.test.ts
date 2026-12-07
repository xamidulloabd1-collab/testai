import { describe, it, expect } from 'vitest';
import {
  gradeAttempt, gradeMultipleChoice, gradeNumeric, gradeMatching,
  gradeTrueFalse, gradeFillBlank, gradeOrdering,
} from './engine';
import type { ExamAttempt, Question, TestSettings } from '@/types/domain';

function makeAttempt(overrides: Partial<ExamAttempt> & { questionOrder: string[] }): ExamAttempt {
  const settings: TestSettings = {
    durationMinutes: null, passingPercentage: 70, maxAttempts: null,
    shuffleQuestions: false, shuffleOptions: false,
    allowBackwardNavigation: true, allowSkip: true, allowMarkForReview: true,
    showProgress: true, showTimer: true, showScoreAfterSubmit: true,
    showCorrectAnswers: true, showExplanations: true, requireAllQuestions: false,
    mode: 'exam',
  };
  return {
    id: 'attempt-1', testId: 'test-1', testVersion: 1,
    participantName: 'Test', participantId: null, groupId: null,
    state: 'submitted', startedAt: 0, deadlineAt: null, lastSavedAt: 0,
    submittedAt: 0, answers: {}, currentQuestionIndex: 0,
    questionOrder: overrides.questionOrder, seed: 'seed',
    settings, totalScore: null, maxScore: 0, percentage: null, passStatus: null,
    ...overrides,
  };
}

const baseQ = {
  id: '', title: '', content: '', explanation: '',
  subjectId: null, topicId: null, difficulty: 'medium' as const,
  points: 4, tags: [], reviewStatus: 'reviewed' as const,
  isFavorite: false, isArchived: false, createdAt: 0, updatedAt: 0,
  language: 'en' as const,
};

describe('Grading Engine — Acceptance Tests', () => {
  it('TEST CASE 1 — Basic: 16/20 = 80% pass', () => {
    const questions: Question[] = Array.from({ length: 5 }, (_, i) => ({
      ...baseQ, id: `q${i}`, type: 'single_choice' as const,
      options: [{ id: 'a', text: 'A', isCorrect: true }, { id: 'b', text: 'B', isCorrect: false }],
    }));
    const answers: ExamAttempt['answers'] = {};
    questions.forEach((q, i) => {
      answers[q.id] = { questionId: q.id, answer: { type: 'single_choice', optionId: i < 4 ? 'a' : 'b' },
        markedForReview: false, lastSavedAt: 0, timeSpentMs: 0 };
    });
    const attempt = makeAttempt({ questionOrder: questions.map((q) => q.id), answers });
    const result = gradeAttempt(attempt, questions, 70);
    expect(result.totalEarned).toBe(16);
    expect(result.totalMax).toBe(20);
    expect(result.percentage).toBe(80);
    expect(result.passStatus).toBe('passed');
  });

  it('TEST CASE 2 — Multiple choice exact match A,C', () => {
    const q: Question = { ...baseQ, id: 'q', type: 'multiple_choice', points: 4, partialCredit: false, shuffleOptions: false,
      options: [{ id: 'a', text: 'A', isCorrect: true }, { id: 'b', text: 'B', isCorrect: false },
                { id: 'c', text: 'C', isCorrect: true }, { id: 'd', text: 'D', isCorrect: false }] };
    const score = gradeMultipleChoice(q, { type: 'multiple_choice', optionIds: ['a', 'c'] });
    expect(score.awardedPoints).toBe(4);
    expect(score.isFullyCorrect).toBe(true);
  });

  it('TEST CASE 3 — Incorrect MC: A,B → 0', () => {
    const q: Question = { ...baseQ, id: 'q', type: 'multiple_choice', points: 4, partialCredit: false, shuffleOptions: false,
      options: [{ id: 'a', text: 'A', isCorrect: true }, { id: 'b', text: 'B', isCorrect: false }, { id: 'c', text: 'C', isCorrect: true }] };
    const score = gradeMultipleChoice(q, { type: 'multiple_choice', optionIds: ['a', 'b'] });
    expect(score.awardedPoints).toBe(0);
  });

  it('TEST CASE 4 — Numeric tolerance 100±0.5, 100.4 → correct', () => {
    const q: Question = { ...baseQ, id: 'q', type: 'numeric', points: 4,
      expected: 100, tolerance: 0.5, toleranceType: 'absolute' };
    const score = gradeNumeric(q, { type: 'numeric', value: 100.4, rawInput: '100.4' });
    expect(score.awardedPoints).toBe(4);
    expect(score.isFullyCorrect).toBe(true);
  });

  it('TEST CASE 5 — Pending: 10 auto earned of 15 + 5 essay pending', () => {
    const autoQs: Question[] = [
      { ...baseQ, id: 'a1', type: 'single_choice', points: 5, options: [{ id: 'a', text: 'A', isCorrect: true }] },
      { ...baseQ, id: 'a2', type: 'single_choice', points: 5, options: [{ id: 'a', text: 'A', isCorrect: true }] },
      { ...baseQ, id: 'a3', type: 'single_choice', points: 5, options: [{ id: 'a', text: 'A', isCorrect: true }] },
    ];
    const essay: Question = { ...baseQ, id: 'essay', type: 'essay', points: 5, rubricCriteria: [] };
    const all = [...autoQs, essay];
    const answers: ExamAttempt['answers'] = {
      a1: { questionId: 'a1', answer: { type: 'single_choice', optionId: 'a' }, markedForReview: false, lastSavedAt: 0, timeSpentMs: 0 },
      a2: { questionId: 'a2', answer: { type: 'single_choice', optionId: 'a' }, markedForReview: false, lastSavedAt: 0, timeSpentMs: 0 },
      a3: { questionId: 'a3', answer: { type: 'single_choice', optionId: 'wrong' }, markedForReview: false, lastSavedAt: 0, timeSpentMs: 0 },
      essay: { questionId: 'essay', answer: { type: 'essay', text: 'x', wordCount: 1 }, markedForReview: false, lastSavedAt: 0, timeSpentMs: 0 },
    };
    const attempt = makeAttempt({ questionOrder: all.map((q) => q.id), answers });
    const result = gradeAttempt(attempt, all, 70);
    expect(result.passStatus).toBe('pending');
    expect(result.pendingMax).toBe(5);
    expect(result.isFinalized).toBe(false);
    expect(result.totalEarned).toBe(10);
    expect(result.totalMax).toBe(20);
  });

  it('TEST CASE 6 — Matching 3/4 pairs, per-pair → 6/8', () => {
    const q: Question = { ...baseQ, id: 'q', type: 'matching', points: 8, partialCredit: true,
      left: [{ id: 'l1', text: 'L1' }, { id: 'l2', text: 'L2' }, { id: 'l3', text: 'L3' }, { id: 'l4', text: 'L4' }],
      right: [{ id: 'r1', text: 'R1' }, { id: 'r2', text: 'R2' }, { id: 'r3', text: 'R3' }, { id: 'r4', text: 'R4' }],
      correctPairs: { l1: 'r1', l2: 'r2', l3: 'r3', l4: 'r4' } };
    const score = gradeMatching(q, { type: 'matching', pairs: { l1: 'r1', l2: 'r2', l3: 'r3', l4: 'r1' } });
    expect(score.awardedPoints).toBe(6);
  });

  it('TEST CASE 7 — Empty: no valid percentage', () => {
    const attempt = makeAttempt({ questionOrder: [] });
    const result = gradeAttempt(attempt, [], 70);
    expect(result.percentage).toBeNull();
    expect(result.passStatus).toBeNull();
  });

  it('Additional — Never above max', () => {
    const q: Question = { ...baseQ, id: 'q', type: 'true_false', points: 2, correctAnswer: true };
    const score = gradeTrueFalse(q, { type: 'true_false', value: true });
    expect(score.awardedPoints).toBeLessThanOrEqual(2);
  });

  it('Additional — MC partial credit bounded (select all → 0)', () => {
    const q: Question = { ...baseQ, id: 'q', type: 'multiple_choice', points: 4, partialCredit: true, shuffleOptions: false,
      options: [{ id: 'a', text: 'A', isCorrect: true }, { id: 'b', text: 'B', isCorrect: true },
                { id: 'c', text: 'C', isCorrect: false }, { id: 'd', text: 'D', isCorrect: false }] };
    const score = gradeMultipleChoice(q, { type: 'multiple_choice', optionIds: ['a', 'b', 'c', 'd'] });
    expect(score.awardedPoints).toBe(0);
  });

  it('Additional — Fill blank partial credit 2/3 → 4/6', () => {
    const q: Question = { ...baseQ, id: 'q', type: 'fill_blank', points: 6, partialCredit: true,
      blanks: [{ id: 'b1', acceptedAnswers: ['x'], caseInsensitive: true },
               { id: 'b2', acceptedAnswers: ['y'], caseInsensitive: true },
               { id: 'b3', acceptedAnswers: ['z'], caseInsensitive: true }] };
    const score = gradeFillBlank(q, { type: 'fill_blank', values: { b1: 'X', b2: 'y', b3: 'wrong' } });
    expect(score.awardedPoints).toBe(4);
  });

  it('Additional — Ordering exact vs wrong', () => {
    const q: Question = { ...baseQ, id: 'q', type: 'ordering', points: 3, partialCredit: false,
      items: [{ id: 'i1', text: '1' }, { id: 'i2', text: '2' }, { id: 'i3', text: '3' }] };
    expect(gradeOrdering(q, { type: 'ordering', order: ['i1', 'i2', 'i3'] }).awardedPoints).toBe(3);
    expect(gradeOrdering(q, { type: 'ordering', order: ['i2', 'i1', 'i3'] }).awardedPoints).toBe(0);
  });

  it('Additional — Numeric locale comma "3,14"', () => {
    const q: Question = { ...baseQ, id: 'q', type: 'numeric', points: 1,
      expected: 3.14, tolerance: 0.01, toleranceType: 'absolute' };
    const score = gradeNumeric(q, { type: 'numeric', value: null, rawInput: '3,14' });
    expect(score.awardedPoints).toBe(1);
  });
});

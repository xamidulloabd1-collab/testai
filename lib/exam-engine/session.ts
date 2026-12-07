import type { Test, ExamAttempt, ExamAnswer, Answer } from '@/types/domain';
import { createTimer } from './timer';
import { shuffleWithSeed, generateSeed } from './random';

export function buildExamSession(
  test: Test, participantName: string,
  options: { participantId?: string; groupId?: string } = {}
): ExamAttempt {
  const seed = generateSeed();
  let order = test.questions.map((q) => q.questionId);
  if (test.settings.shuffleQuestions) order = shuffleWithSeed(order, seed);
  const timer = createTimer(test.settings.durationMinutes);
  const answers: Record<string, ExamAnswer> = {};
  for (const qid of order) {
    answers[qid] = { questionId: qid, answer: null, markedForReview: false,
      lastSavedAt: Date.now(), timeSpentMs: 0 };
  }
  return {
    id: crypto.randomUUID(), testId: test.id, testVersion: 1,
    participantName: participantName || 'Anonymous',
    participantId: options.participantId ?? null, groupId: options.groupId ?? null,
    state: 'in_progress', startedAt: timer.startedAt, deadlineAt: timer.deadlineAt,
    lastSavedAt: Date.now(), submittedAt: null, answers, currentQuestionIndex: 0,
    questionOrder: order, seed, settings: test.settings,
    totalScore: null, maxScore: test.maxScore, percentage: null, passStatus: null,
  };
}

export function updateAnswer(attempt: ExamAttempt, questionId: string, answer: Answer | null): ExamAttempt {
  return {
    ...attempt, lastSavedAt: Date.now(),
    answers: { ...attempt.answers, [questionId]: { ...attempt.answers[questionId], answer, lastSavedAt: Date.now() } },
  };
}

export function toggleMarkForReview(attempt: ExamAttempt, questionId: string): ExamAttempt {
  return {
    ...attempt,
    answers: { ...attempt.answers, [questionId]: { ...attempt.answers[questionId],
      markedForReview: !attempt.answers[questionId].markedForReview } },
  };
}

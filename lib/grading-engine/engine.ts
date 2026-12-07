import type {
  Answer, Question, QuestionScore, GradingResult,
  ExamAttempt, ManualGrade,
} from '@/types/domain';
import { parseLocaleNumber, roundTo } from './normalize';

function clampScore(awarded: number, max: number): number {
  return roundTo(Math.max(0, Math.min(awarded, max)), 4);
}

export function gradeSingleChoice(q: Question & { type: 'single_choice' }, a: Answer | null): QuestionScore {
  let awarded = 0;
  if (a && a.type === 'single_choice' && a.optionId) {
    const opt = q.options.find((o) => o.id === a.optionId);
    if (opt && opt.isCorrect) awarded = q.points;
  }
  return { questionId: q.id, awardedPoints: clampScore(awarded, q.points), maxPoints: q.points,
    isFullyCorrect: awarded === q.points, requiresManualReview: false, partialCreditApplied: false };
}

export function gradeMultipleChoice(q: Question & { type: 'multiple_choice' }, a: Answer | null): QuestionScore {
  const correctIds = new Set(q.options.filter((o) => o.isCorrect).map((o) => o.id));
  const incorrectIds = new Set(q.options.filter((o) => !o.isCorrect).map((o) => o.id));
  const selected = new Set(a && a.type === 'multiple_choice' ? a.optionIds : []);
  if (selected.size === 0) {
    return { questionId: q.id, awardedPoints: 0, maxPoints: q.points,
      isFullyCorrect: false, requiresManualReview: false, partialCreditApplied: false };
  }
  if (!q.partialCredit) {
    const exact = selected.size === correctIds.size && [...selected].every((id) => correctIds.has(id));
    return { questionId: q.id, awardedPoints: exact ? q.points : 0, maxPoints: q.points,
      isFullyCorrect: exact, requiresManualReview: false, partialCreditApplied: false };
  }
  const correctSelected = [...selected].filter((id) => correctIds.has(id)).length;
  const incorrectSelected = [...selected].filter((id) => incorrectIds.has(id)).length;
  const totalCorrect = correctIds.size;
  const totalIncorrect = incorrectIds.size;
  if (totalCorrect === 0) {
    return { questionId: q.id, awardedPoints: 0, maxPoints: q.points,
      isFullyCorrect: false, requiresManualReview: true, partialCreditApplied: false };
  }
  let fraction = correctSelected / totalCorrect;
  if (totalIncorrect > 0) fraction -= incorrectSelected / totalIncorrect;
  else if (incorrectSelected > 0) fraction = 0;
  fraction = Math.max(0, Math.min(1, fraction));
  return { questionId: q.id, awardedPoints: clampScore(q.points * fraction, q.points),
    maxPoints: q.points, isFullyCorrect: fraction === 1, requiresManualReview: false,
    partialCreditApplied: fraction > 0 && fraction < 1 };
}

export function gradeTrueFalse(q: Question & { type: 'true_false' }, a: Answer | null): QuestionScore {
  const correct = a && a.type === 'true_false' && a.value !== null && a.value === q.correctAnswer;
  return { questionId: q.id, awardedPoints: correct ? q.points : 0, maxPoints: q.points,
    isFullyCorrect: !!correct, requiresManualReview: false, partialCreditApplied: false };
}

export function gradeShortAnswer(q: Question & { type: 'short_answer' }, a: Answer | null): QuestionScore {
  const text = a && a.type === 'short_answer' ? a.text : '';
  const normalized = text.normalize('NFC');
  const matches = q.acceptedAnswers.some((acc) => {
    const normAcc = acc.normalize('NFC');
    let left = normalized; let right = normAcc;
    if (q.trimWhitespace) { left = left.trim().replace(/\s+/g, ' '); right = right.trim().replace(/\s+/g, ' '); }
    if (q.caseInsensitive) return left.toLocaleLowerCase() === right.toLocaleLowerCase();
    return left === right;
  });
  return { questionId: q.id, awardedPoints: matches ? q.points : 0, maxPoints: q.points,
    isFullyCorrect: matches, requiresManualReview: false, partialCreditApplied: false };
}

export function gradeEssay(q: Question & { type: 'essay' }): QuestionScore {
  return { questionId: q.id, awardedPoints: 0, maxPoints: q.points,
    isFullyCorrect: false, requiresManualReview: true, partialCreditApplied: false };
}

export function gradeFillBlank(q: Question & { type: 'fill_blank' }, a: Answer | null): QuestionScore {
  const values = a && a.type === 'fill_blank' ? a.values : {};
  const totalBlanks = q.blanks.length;
  if (totalBlanks === 0) {
    return { questionId: q.id, awardedPoints: 0, maxPoints: q.points,
      isFullyCorrect: false, requiresManualReview: false, partialCreditApplied: false };
  }
  const correctCount = q.blanks.filter((blank) => {
    const userVal = values[blank.id] ?? '';
    return blank.acceptedAnswers.some((acc) => {
      let l = userVal.normalize('NFC'); let r = acc.normalize('NFC');
      if (blank.caseInsensitive) { l = l.toLocaleLowerCase(); r = r.toLocaleLowerCase(); }
      return l.trim() === r.trim();
    });
  }).length;
  const fraction = q.partialCredit ? correctCount / totalBlanks : (correctCount === totalBlanks ? 1 : 0);
  return { questionId: q.id, awardedPoints: clampScore(q.points * fraction, q.points),
    maxPoints: q.points, isFullyCorrect: correctCount === totalBlanks,
    requiresManualReview: false, partialCreditApplied: q.partialCredit && fraction > 0 && fraction < 1,
    breakdown: { correctBlanks: correctCount, totalBlanks } };
}

export function gradeMatching(q: Question & { type: 'matching' }, a: Answer | null): QuestionScore {
  const pairs = a && a.type === 'matching' ? a.pairs : {};
  const totalPairs = Object.keys(q.correctPairs).length;
  if (totalPairs === 0) {
    return { questionId: q.id, awardedPoints: 0, maxPoints: q.points,
      isFullyCorrect: false, requiresManualReview: false, partialCreditApplied: false };
  }
  let correct = 0;
  for (const [leftId, rightId] of Object.entries(q.correctPairs)) {
    if (pairs[leftId] === rightId) correct++;
  }
  const fraction = q.partialCredit ? correct / totalPairs : (correct === totalPairs ? 1 : 0);
  return { questionId: q.id, awardedPoints: clampScore(q.points * fraction, q.points),
    maxPoints: q.points, isFullyCorrect: correct === totalPairs,
    requiresManualReview: false, partialCreditApplied: q.partialCredit && fraction > 0 && fraction < 1,
    breakdown: { correctPairs: correct, totalPairs } };
}

export function gradeOrdering(q: Question & { type: 'ordering' }, a: Answer | null): QuestionScore {
  const order = a && a.type === 'ordering' ? a.order : [];
  const correctOrder = q.items.map((i) => i.id);
  const total = correctOrder.length;
  if (total === 0) {
    return { questionId: q.id, awardedPoints: 0, maxPoints: q.points,
      isFullyCorrect: false, requiresManualReview: false, partialCreditApplied: false };
  }
  let correctPositions = 0;
  for (let i = 0; i < total; i++) if (order[i] === correctOrder[i]) correctPositions++;
  const isExact = correctPositions === total;
  const fraction = q.partialCredit ? correctPositions / total : (isExact ? 1 : 0);
  return { questionId: q.id, awardedPoints: clampScore(q.points * fraction, q.points),
    maxPoints: q.points, isFullyCorrect: isExact, requiresManualReview: false,
    partialCreditApplied: q.partialCredit && fraction > 0 && fraction < 1,
    breakdown: { correctPositions, total } };
}

export function gradeNumeric(q: Question & { type: 'numeric' }, a: Answer | null): QuestionScore {
  const raw = a && a.type === 'numeric' ? a.rawInput : '';
  const parsed = a && a.type === 'numeric' && a.value !== null ? a.value : parseLocaleNumber(raw);
  if (!Number.isFinite(parsed)) {
    return { questionId: q.id, awardedPoints: 0, maxPoints: q.points,
      isFullyCorrect: false, requiresManualReview: false, partialCreditApplied: false };
  }
  let tolerance = q.tolerance;
  if (q.toleranceType === 'relative') tolerance = Math.abs(q.expected) * q.tolerance;
  const diff = Math.abs(parsed - q.expected);
  const correct = diff <= tolerance + 1e-9;
  return { questionId: q.id, awardedPoints: correct ? q.points : 0, maxPoints: q.points,
    isFullyCorrect: correct, requiresManualReview: false, partialCreditApplied: false };
}

export function gradeImageChoice(q: Question & { type: 'image_choice' }, a: Answer | null): QuestionScore {
  let awarded = 0;
  if (a && a.type === 'image_choice' && a.optionId) {
    const opt = q.options.find((o) => o.id === a.optionId);
    if (opt && opt.isCorrect) awarded = q.points;
  }
  return { questionId: q.id, awardedPoints: clampScore(awarded, q.points), maxPoints: q.points,
    isFullyCorrect: awarded === q.points, requiresManualReview: false, partialCreditApplied: false };
}

export function gradeQuestion(q: Question, a: Answer | null): QuestionScore {
  switch (q.type) {
    case 'single_choice': return gradeSingleChoice(q, a);
    case 'multiple_choice': return gradeMultipleChoice(q, a);
    case 'true_false': return gradeTrueFalse(q, a);
    case 'short_answer': return gradeShortAnswer(q, a);
    case 'essay': return gradeEssay(q);
    case 'fill_blank': return gradeFillBlank(q, a);
    case 'matching': return gradeMatching(q, a);
    case 'ordering': return gradeOrdering(q, a);
    case 'numeric': return gradeNumeric(q, a);
    case 'image_choice': return gradeImageChoice(q, a);
  }
}

export function gradeAttempt(
  attempt: ExamAttempt, questions: Question[],
  passingPercentage: number, manualGrades: ManualGrade[] = []
): GradingResult {
  const questionMap = new Map(questions.map((q) => [q.id, q]));
  const scores: QuestionScore[] = [];
  let autoEarned = 0, autoMax = 0, manualEarned = 0, manualMax = 0, pendingMax = 0;
  let hasPending = false;
  for (const qid of attempt.questionOrder) {
    const q = questionMap.get(qid);
    if (!q) continue;
    const answer = attempt.answers[qid]?.answer ?? null;
    const score = gradeQuestion(q, answer);
    const manual = manualGrades.find((m) => m.questionId === qid && m.attemptId === attempt.id);
    if (manual) {
      score.awardedPoints = clampScore(manual.awardedPoints, q.points);
      score.requiresManualReview = false;
    }
    scores.push(score);
    if (score.requiresManualReview) { hasPending = true; pendingMax += q.points; }
    else if (q.type === 'essay' || manual) { manualEarned += score.awardedPoints; manualMax += q.points; }
    else { autoEarned += score.awardedPoints; autoMax += q.points; }
  }
  const totalMax = autoMax + manualMax + pendingMax;
  const totalEarned = autoEarned + manualEarned;
  let percentage: number | null = null;
  let passStatus: 'passed' | 'failed' | 'pending' | null = null;
  if (hasPending) {
    passStatus = 'pending';
    const gradableMax = autoMax + manualMax;
    if (gradableMax > 0) percentage = roundTo((totalEarned / gradableMax) * 100, 2);
  } else if (totalMax > 0) {
    percentage = roundTo((totalEarned / totalMax) * 100, 2);
    passStatus = percentage >= passingPercentage ? 'passed' : 'failed';
  } else {
    percentage = null; passStatus = null;
  }
  return {
    attemptId: attempt.id, questionScores: scores,
    autoEarned: roundTo(autoEarned, 4), autoMax,
    manualEarned: roundTo(manualEarned, 4), manualMax, pendingMax,
    totalEarned: roundTo(totalEarned, 4), totalMax,
    percentage, passStatus, isFinalized: !hasPending, gradedAt: Date.now(),
  };
}

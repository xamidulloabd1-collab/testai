'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import type { ExamAttempt, Question, Answer } from '@/types/domain';
import { updateAnswer, toggleMarkForReview } from '@/lib/exam-engine/session';
import { computeRemainingMs, formatTime, isExpired, shouldWarn } from '@/lib/exam-engine/timer';
import { gradeAttempt } from '@/lib/grading-engine/engine';
import { getDB } from '@/lib/storage/db';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import { useRouter } from '@/lib/i18n-navigation';

interface Props { testId: string; attemptId: string; participantName: string; }

// ExamAttempt'dan TimerState'ni ajratib olish
function timerOf(a: ExamAttempt) {
  return {
    startedAt: a.startedAt,
    deadlineAt: a.deadlineAt,
    durationMs: a.deadlineAt !== null ? a.deadlineAt - a.startedAt : null,
  };
}

export function ExamInterface({ testId, attemptId, participantName }: Props) {
  const t = useTranslations('exam');
  const router = useRouter();
  const [attempt, setAttempt] = useState<ExamAttempt | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [now, setNow] = useState(Date.now());
  const [submitting, setSubmitting] = useState(false);
  const warnedRef = useRef(false);
  const submittedRef = useRef(false);

  // autoSubmit'ni useCallback bilan barqaror qilamiz
  const autoSubmit = useCallback(async (a: ExamAttempt, qs: Question[]) => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    const finalized: ExamAttempt = { ...a, state: 'expired', submittedAt: Date.now() };
    const grading = gradeAttempt(finalized, qs, a.settings.passingPercentage);
    finalized.state = grading.isFinalized ? 'graded' : 'pending_review';
    finalized.totalScore = grading.totalEarned;
    finalized.percentage = grading.percentage;
    finalized.passStatus = grading.passStatus;
    try {
      await getDB().attempts.put(finalized);
      await getDB().gradingResults.put({ ...grading, id: `grade-${finalized.id}` });
      toast.info(t('autoSubmitted'));
      router.push(`/results?attemptId=${finalized.id}`);
    } catch {
      toast.error('Submission save failed.');
      submittedRef.current = false;
      setSubmitting(false);
    }
  }, [router, t]);

  // Load attempt + questions
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const db = getDB();
        const test = await db.tests.get(testId);
        if (!test) { if (!cancelled) router.replace('/exam'); return; }
        const a = await db.attempts.get(attemptId);
        if (!a) { if (!cancelled) router.replace('/exam'); return; }
        if (cancelled) return;
        setAttempt(a);
        setQuestions(test.questions.map((s) => s.question));
        if (a.deadlineAt !== null && Date.now() >= a.deadlineAt && a.state === 'in_progress') {
          void autoSubmit(a, test.questions.map((s) => s.question));
        }
      } catch {
        toast.error('Failed to load attempt');
      }
    })();
    return () => { cancelled = true; };
  }, [testId, attemptId, router, autoSubmit]);

  // Timestamp-driven clock
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // Autosave
  const persist = useCallback(async (next: ExamAttempt) => {
    try {
      await getDB().attempts.put(next);
      setAttempt(next);
    } catch {
      toast.error('Answer save failed — check browser storage.');
    }
  }, []);

  // Auto-submit va warning
  useEffect(() => {
    if (!attempt) return;
    if (attempt.deadlineAt === null) return;
    if (attempt.state !== 'in_progress') return;
    const timer = timerOf(attempt);
    if (now >= attempt.deadlineAt && !submittedRef.current) {
      void autoSubmit(attempt, questions);
    }
    if (shouldWarn(computeRemainingMs(timer, now)) && !warnedRef.current) {
      warnedRef.current = true;
      toast.warning(t('timeWarning'));
    }
  }, [now, attempt, questions, t, autoSubmit]);

  const manualSubmit = async () => {
    if (!attempt || submittedRef.current) return;
    const unanswered = attempt.questionOrder.filter((qid) => !attempt.answers[qid]?.answer).length;
    if (attempt.settings.requireAllQuestions && unanswered > 0) {
      toast.error(`Answer all questions (${unanswered} unanswered).`);
      return;
    }
    if (!confirm(`${t('confirmFinish')} (${unanswered} ${t('unanswered')})`)) return;
    submittedRef.current = true;
    setSubmitting(true);
    const finalized: ExamAttempt = { ...attempt, state: 'submitted', submittedAt: Date.now() };
    const grading = gradeAttempt(finalized, questions, attempt.settings.passingPercentage);
    finalized.state = grading.isFinalized ? 'graded' : 'pending_review';
    finalized.totalScore = grading.totalEarned;
    finalized.percentage = grading.percentage;
    finalized.passStatus = grading.passStatus;
    try {
      await getDB().attempts.put(finalized);
      await getDB().gradingResults.put({ ...grading, id: `grade-${finalized.id}` });
      router.push(`/results?attemptId=${finalized.id}`);
    } catch {
      toast.error('Submission save failed.');
      submittedRef.current = false;
      setSubmitting(false);
    }
  };

  if (!attempt) return <div className="p-8">Loading…</div>;

  const currentQid = attempt.questionOrder[attempt.currentQuestionIndex];
  const currentQ = questions.find((q) => q.id === currentQid);
  const timer = timerOf(attempt);
  const remaining = computeRemainingMs(timer, now);
  const expired = isExpired(timer, now);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b bg-card px-4 py-3 flex items-center justify-between">
        <div className="text-sm">
          <div className="font-semibold">{participantName || 'Anonymous'}</div>
          <div className="text-xs text-muted-foreground">
            {t('question')} {attempt.currentQuestionIndex + 1} {t('of')} {attempt.questionOrder.length}
          </div>
        </div>
        {remaining !== null && (
          <div
            className={`font-mono text-lg ${remaining < 60_000 ? 'text-destructive' : ''}`}
            aria-live="polite"
            aria-atomic="true"
          >
            {formatTime(remaining)}
          </div>
        )}
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto p-4">
        {currentQ ? (
          <Card className="p-6">
            <h2
              className="text-lg font-semibold mb-4"
              dangerouslySetInnerHTML={{ __html: currentQ.content }}
            />
            <AnswerInput
              question={currentQ}
              value={attempt.answers[currentQid]?.answer ?? null}
              onChange={(ans) => persist(updateAnswer(attempt, currentQid, ans))}
            />
          </Card>
        ) : (
          <p>No question</p>
        )}

        <div className="mt-4 flex justify-between">
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={attempt.currentQuestionIndex === 0 || !attempt.settings.allowBackwardNavigation}
              onClick={() => persist({ ...attempt, currentQuestionIndex: attempt.currentQuestionIndex - 1 })}
            >
              {t('previous')}
            </Button>
            <Button
              variant="outline"
              disabled={attempt.currentQuestionIndex >= attempt.questionOrder.length - 1}
              onClick={() => persist({ ...attempt, currentQuestionIndex: attempt.currentQuestionIndex + 1 })}
            >
              {t('next')}
            </Button>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => persist(toggleMarkForReview(attempt, currentQid))}>
              {attempt.answers[currentQid]?.markedForReview ? '★' : '☆'} {t('markForReview')}
            </Button>
            <Button variant="destructive" onClick={manualSubmit} disabled={submitting || expired}>
              {t('finishExam')}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}

function AnswerInput({ question, value, onChange }: {
  question: Question; value: Answer | null; onChange: (a: Answer | null) => void;
}) {
  switch (question.type) {
    case 'single_choice':
    case 'image_choice':
      return (
        <div className="space-y-2">
          {question.options.map((o) => (
            <label key={o.id} className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-accent">
              <input
                type="radio"
                name={`q-${question.id}`}
                checked={
                  (value?.type === 'single_choice' && value.optionId === o.id) ||
                  (value?.type === 'image_choice' && value.optionId === o.id)
                }
                onChange={() =>
                  onChange(
                    question.type === 'single_choice'
                      ? { type: 'single_choice', optionId: o.id }
                      : { type: 'image_choice', optionId: o.id }
                  )
                }
              />
              <span dangerouslySetInnerHTML={{ __html: o.text }} />
            </label>
          ))}
        </div>
      );
    case 'multiple_choice': {
      const selected = value?.type === 'multiple_choice' ? value.optionIds : [];
      return (
        <div className="space-y-2">
          {question.options.map((o) => (
            <label key={o.id} className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-accent">
              <input
                type="checkbox"
                checked={selected.includes(o.id)}
                onChange={() => {
                  const next = selected.includes(o.id)
                    ? selected.filter((id) => id !== o.id)
                    : [...selected, o.id];
                  onChange({ type: 'multiple_choice', optionIds: next });
                }}
              />
              <span dangerouslySetInnerHTML={{ __html: o.text }} />
            </label>
          ))}
        </div>
      );
    }
    case 'true_false':
      return (
        <div className="flex gap-4">
          {[true, false].map((v) => (
            <label key={String(v)} className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-accent">
              <input
                type="radio"
                checked={value?.type === 'true_false' && value.value === v}
                onChange={() => onChange({ type: 'true_false', value: v })}
              />
              <span>{v ? 'True' : 'False'}</span>
            </label>
          ))}
        </div>
      );
    case 'short_answer':
      return (
        <input
          type="text"
          className="w-full border rounded px-3 py-2 bg-background"
          value={value?.type === 'short_answer' ? value.text : ''}
          onChange={(e) => onChange({ type: 'short_answer', text: e.target.value })}
        />
      );
    case 'essay': {
      const text = value?.type === 'essay' ? value.text : '';
      return (
        <div>
          <textarea
            className="w-full border rounded px-3 py-2 bg-background h-40"
            value={text}
            onChange={(e) =>
              onChange({
                type: 'essay',
                text: e.target.value,
                wordCount: e.target.value.trim().split(/\s+/).filter(Boolean).length,
              })
            }
          />
          {question.wordLimit && (
            <p className="text-xs text-muted-foreground mt-1">
              {text.trim().split(/\s+/).filter(Boolean).length} / {question.wordLimit} words
            </p>
          )}
        </div>
      );
    }
    case 'fill_blank': {
      const values = value?.type === 'fill_blank' ? value.values : {};
      return (
        <div className="space-y-2">
          {question.blanks.map((b, i) => (
            <div key={b.id} className="flex items-center gap-2">
              <span className="text-sm">#{i + 1}</span>
              <input
                type="text"
                className="flex-1 border rounded px-3 py-2 bg-background"
                value={values[b.id] ?? ''}
                onChange={(e) =>
                  onChange({ type: 'fill_blank', values: { ...values, [b.id]: e.target.value } })
                }
              />
            </div>
          ))}
        </div>
      );
    }
    case 'matching': {
      const pairs = value?.type === 'matching' ? value.pairs : {};
      return (
        <div className="space-y-2">
          {question.left.map((l) => (
            <div key={l.id} className="flex items-center gap-2">
              <span className="w-32 text-sm truncate">{l.text}</span>
              <select
                className="flex-1 border rounded px-2 py-2 bg-background"
                value={pairs[l.id] ?? ''}
                onChange={(e) =>
                  onChange({ type: 'matching', pairs: { ...pairs, [l.id]: e.target.value } })
                }
              >
                <option value="">—</option>
                {question.right.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.text}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      );
    }
    case 'ordering': {
      const order = value?.type === 'ordering' ? value.order : question.items.map((i) => i.id);
      const items = order.map((id) => question.items.find((i) => i.id === id)!).filter(Boolean);
      return (
        <div className="space-y-2">
          {items.map((it, idx) => (
            <div key={it.id} className="flex items-center gap-2 border rounded p-2">
              <span className="font-mono text-sm">{idx + 1}.</span>
              <span className="flex-1">{it.text}</span>
              <div className="flex gap-1">
                <button
                  type="button"
                  className="px-2"
                  disabled={idx === 0}
                  onClick={() => {
                    const next = [...order];
                    [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                    onChange({ type: 'ordering', order: next });
                  }}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="px-2"
                  disabled={idx === items.length - 1}
                  onClick={() => {
                    const next = [...order];
                    [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                    onChange({ type: 'ordering', order: next });
                  }}
                >
                  ↓
                </button>
              </div>
            </div>
          ))}
        </div>
      );
    }
    case 'numeric':
      return (
        <div className="flex items-center gap-2">
          <input
            type="text"
            inputMode="decimal"
            className="w-40 border rounded px-3 py-2 bg-background"
            value={value?.type === 'numeric' ? value.rawInput : ''}
            onChange={(e) => {
              const raw = e.target.value;
              const cleaned = raw.replace(/\s/g, '').replace(',', '.');
              const n = Number(cleaned);
              onChange({
                type: 'numeric',
                value: Number.isFinite(n) ? n : null,
                rawInput: raw,
              });
            }}
          />
          {question.unit && <span className="text-sm">{question.unit}</span>}
        </div>
      );
  }
}

'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ExamInterface } from '@/components/exam/exam-interface';

function ExamSessionInner() {
  const sp = useSearchParams();
  const testId = sp.get('testId') ?? '';
  const attemptId = sp.get('attemptId') ?? '';
  const name = sp.get('name') ?? '';
  if (!testId || !attemptId) return <div className="p-8">Missing identifiers</div>;
  return <ExamInterface testId={testId} attemptId={attemptId} participantName={name} />;
}

export default function ExamSessionPage() {
  return (
    <Suspense fallback={<div className="p-8">Loading…</div>}>
      <ExamSessionInner />
    </Suspense>
  );
}

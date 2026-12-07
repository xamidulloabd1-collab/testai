'use client';
import { useSearchParams } from 'next/navigation';
import { ExamInterface } from '@/components/exam/exam-interface';

export default function ExamSessionPage() {
  const sp = useSearchParams();
  const testId = sp.get('testId') ?? '';
  const attemptId = sp.get('attemptId') ?? '';
  const name = sp.get('name') ?? '';
  if (!testId || !attemptId) return <div className="p-8">Missing identifiers</div>;
  return <ExamInterface testId={testId} attemptId={attemptId} participantName={name} />;
}

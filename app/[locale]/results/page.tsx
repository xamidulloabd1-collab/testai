'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter } from '@/lib/i18n-navigation';
import { getDB } from '@/lib/storage/db';
import type { ExamAttempt, GradingResult } from '@/types/domain';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CheckCircle2, XCircle, Clock, ArrowLeft, RotateCcw, Award } from 'lucide-react';

function ResultsInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const attemptId = sp.get('attemptId');
  const [attempt, setAttempt] = useState<ExamAttempt | null>(null);
  const [grading, setGrading] = useState<GradingResult | null>(null);

  useEffect(() => {
    if (!attemptId) return;
    (async () => {
      const a = await getDB().attempts.get(attemptId);
      const g = await getDB().gradingResults.get(`grade-${attemptId}`);
      setAttempt(a || null);
      setGrading(g || null);
    })();
  }, [attemptId]);

  if (!attemptId) {
    return <div className="p-8 text-center">Attempt topilmadi. Orqaga qayting.</div>;
  }
  
  if (!attempt || !grading) {
    return <div className="p-8 text-center">Natijalar yuklanmoqda...</div>;
  }

  const passed = grading.passStatus === 'passed';
  const pending = grading.passStatus === 'pending';
  const percentage = grading.percentage ?? 0;

  return (
    <div className="max-w-2xl mx-auto pt-10 animate-fade-in">
      <Card className={`p-8 rounded-3xl border-0 shadow-xl overflow-hidden relative ${passed ? 'bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-950/30 dark:to-card' : pending ? 'bg-gradient-to-br from-amber-50 to-white dark:from-amber-950/30 dark:to-card' : 'bg-gradient-to-br from-red-50 to-white dark:from-red-950/30 dark:to-card'}`}>
        
        <div className="text-center relative z-10">
          <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-6 shadow-lg ${passed ? 'bg-emerald-500 text-white shadow-emerald-500/30' : pending ? 'bg-amber-500 text-white shadow-amber-500/30' : 'bg-red-500 text-white shadow-red-500/30'}`}>
            {passed ? <CheckCircle2 className="h-12 w-12" /> : pending ? <Clock className="h-12 w-12" /> : <XCircle className="h-12 w-12" />}
          </div>
          
          <h1 className="text-3xl font-extrabold mb-2">
            {passed ? 'Tabriklaymiz! O&apos;tdingiz 🎉' : pending ? 'Tekshiruvda...' : 'Afsuski, o&apos;tmadingiz'}
          </h1>
          <p className="text-muted-foreground mb-8">
            {attempt.participantName} · {percentage.toFixed(1)}% natija
          </p>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-background/80 backdrop-blur rounded-2xl p-4 text-center border">
              <p className="text-2xl font-bold mb-1">{grading.totalEarned}</p>
              <p className="text-xs text-muted-foreground font-medium uppercase">To&apos;plangan</p>
            </div>
            <div className="bg-background/80 backdrop-blur rounded-2xl p-4 text-center border">
              <p className="text-2xl font-bold mb-1">{grading.totalMax}</p>
              <p className="text-xs text-muted-foreground font-medium uppercase">Maksimal</p>
            </div>
            <div className="bg-background/80 backdrop-blur rounded-2xl p-4 text-center border">
              <p className="text-2xl font-bold mb-1">{percentage.toFixed(0)}%</p>
              <p className="text-xs text-muted-foreground font-medium uppercase">Foiz</p>
            </div>
          </div>

          {pending && (
            <div className="mb-8 p-4 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-400 text-sm">
              Insho yoki qo&apos;lda baholanadigan savollar mavjud. O&apos;qituvchi tekshirgandan so&apos;ng yakuniy natija chiqadi.
            </div>
          )}

          <div className="flex gap-3 justify-center">
            <Button variant="outline" className="rounded-full h-12 px-6" onClick={() => router.push('/dashboard')}>
              <ArrowLeft className="h-4 w-4 mr-2" /> Bosh sahifa
            </Button>
            <Button className="rounded-full h-12 px-6" onClick={() => router.push('/tests')}>
              <RotateCcw className="h-4 w-4 mr-2" /> Yana urinish
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Yuklanmoqda...</div>}>
      <ResultsInner />
    </Suspense>
  );
}

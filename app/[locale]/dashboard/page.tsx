'use client';
import { useTranslations } from 'next-intl';
import { useActiveQuestions, useTests, useAttempts } from '@/hooks/use-local-db';
import { Link } from '@/lib/i18n-navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Plus, Sparkles } from 'lucide-react';
import { useMemo } from 'react';

export default function DashboardPage() {
  const t = useTranslations('dashboard');
  const questions = useActiveQuestions();
  const tests = useTests();
  const attempts = useAttempts();

  const stats = useMemo(() => {
    const finalized = attempts.filter((a) => a.state === 'graded');
    const pending = attempts.filter((a) => a.state === 'pending_review');
    const avg = finalized.length > 0
      ? finalized.reduce((s, a) => s + (a.percentage ?? 0), 0) / finalized.length
      : null;
    const passedCount = finalized.filter((a) => a.passStatus === 'passed').length;
    return { totalTests: tests.length, totalQuestions: questions.length,
      completed: finalized.length, avgScore: avg !== null ? avg.toFixed(1) : null,
      passedCount, pendingCount: pending.length };
  }, [tests, questions, attempts]);

  const hasAnyData = stats.totalTests > 0 || stats.totalQuestions > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('quickActions')}</h1>
        <div className="flex gap-2">
          <Link href="/ai-generator"><Button variant="outline"><Sparkles className="h-4 w-4 mr-2" />{t('quickActions')}</Button></Link>
          <Link href="/tests/new"><Button><Plus className="h-4 w-4 mr-2" />Test</Button></Link>
        </div>
      </div>
      {!hasAnyData && <Card className="p-8 text-center"><p className="text-muted-foreground">{t('noData')}</p></Card>}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t('totalTests')} value={stats.totalTests} />
        <StatCard label={t('totalQuestions')} value={stats.totalQuestions} />
        <StatCard label={t('completedAttempts')} value={stats.completed} />
        <StatCard label={t('avgScore')} value={stats.avgScore ?? '—'} suffix={stats.avgScore ? '%' : ''} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <StatCard label={t('passed')} value={stats.passedCount} />
        <StatCard label={t('pendingReview')} value={stats.pendingCount} />
      </div>
    </div>
  );
}

function StatCard({ label, value, suffix }: { label: string; value: string | number; suffix?: string }) {
  return (
    <Card className="p-6">
      <p className="text-sm text-muted-foreground mb-1">{label}</p>
      <p className="text-2xl font-bold">{value}{suffix}</p>
    </Card>
  );
}

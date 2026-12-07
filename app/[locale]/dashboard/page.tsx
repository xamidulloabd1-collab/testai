'use client';
import { useTranslations } from 'next-intl';
import { useActiveQuestions, useTests, useAttempts } from '@/hooks/use-local-db';
import { Link } from '@/lib/i18n-navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Plus, Sparkles, FileText, Target, TrendingUp, Users, Award, Library } from 'lucide-react';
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
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary/10 via-background to-background border rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold mb-2">Xush kelibsiz! 👋</h1>
          <p className="text-muted-foreground">Bugun nima yaratmoqchisiz? Yangi test yarating yoki savollar bankini ko&apos;rib chiqing.</p>
        </div>
        <div className="flex gap-3 shrink-0">
          <Link href="/ai-generator"><Button variant="outline" className="rounded-full bg-background"><Sparkles className="h-4 w-4 mr-2" />AI Generatsiya</Button></Link>
          <Link href="/tests/new"><Button className="rounded-full shadow-lg shadow-primary/20"><Plus className="h-4 w-4 mr-2" />Yangi test</Button></Link>
        </div>
      </div>

      {!hasAnyData ? (
        <Card className="p-12 text-center rounded-3xl border-dashed">
          <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mx-auto mb-6">
            <FileText className="h-10 w-10 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-bold mb-2">Hozircha hech narsa yo&apos;q</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">{t('noData')}</p>
          <Link href="/tests/new"><Button size="lg" className="rounded-full">Birinchi testni yaratish</Button></Link>
        </Card>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <StatCard 
              icon={<FileText className="h-5 w-5 text-blue-500" />} 
              label={t('totalTests')} 
              value={stats.totalTests} 
              bg="bg-blue-500/10" 
            />
            <StatCard 
              icon={<Library className="h-5 w-5 text-primary" />} 
              label={t('totalQuestions')} 
              value={stats.totalQuestions} 
              bg="bg-primary/10" 
            />
            <StatCard 
              icon={<Target className="h-5 w-5 text-emerald-500" />} 
              label={t('completedAttempts')} 
              value={stats.completed} 
              bg="bg-emerald-500/10" 
            />
            <StatCard 
              icon={<TrendingUp className="h-5 w-5 text-amber-500" />} 
              label={t('avgScore')} 
              value={stats.avgScore ? `${stats.avgScore}%` : '—'} 
              bg="bg-amber-500/10" 
            />
          </div>

          {/* Secondary Stats & Recent */}
          <div className="grid gap-6 md:grid-cols-2">
             <Card className="p-6 rounded-3xl">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <Award className="h-5 w-5 text-emerald-500" /> {t('passed')}
                </h3>
                <p className="text-4xl font-extrabold">{stats.passedCount}</p>
             </Card>
             <Card className="p-6 rounded-3xl">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <Users className="h-5 w-5 text-amber-500" /> {t('pendingReview')}
                </h3>
                <p className="text-4xl font-extrabold">{stats.pendingCount}</p>
             </Card>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, bg }: { icon: React.ReactNode, label: string, value: string | number, bg: string }) {
  return (
    <Card className="p-6 rounded-3xl border-0 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-2xl ${bg}`}>
          {icon}
        </div>
      </div>
      <p className="text-sm font-medium text-muted-foreground mb-1">{label}</p>
      <p className="text-3xl font-extrabold">{value}</p>
    </Card>
  );
}

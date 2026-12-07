'use client';
import { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter } from '@/lib/i18n-navigation';
import { useTests } from '@/hooks/use-local-db';
import { getDB } from '@/lib/storage/db';
import { buildExamSession } from '@/lib/exam-engine/session';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { GraduationCap, Clock, ShieldAlert, Award } from 'lucide-react';

function ExamStartInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const testId = sp.get('testId');
  const tests = useTests();
  const [name, setName] = useState('');
  const [starting, setStarting] = useState(false);
  
  const test = tests.find(t => t.id === testId);

  const start = async () => {
    if (!test) return;
    if (!name.trim()) { toast.error('Ismingizni kiriting'); return; }
    
    if (test.settings.durationMinutes && !confirm(`Imtihon ${test.settings.durationMinutes} daqiqa davom etadi. Boshlaymizmi?`)) return;

    setStarting(true);
    try {
      const attempt = buildExamSession(test, name);
      await getDB().attempts.put(attempt);
      router.push(`/exam/session?testId=${test.id}&attemptId=${attempt.id}&name=${encodeURIComponent(name)}`);
    } catch {
      toast.error('Imtihonni boshlashda xatolik');
      setStarting(false);
    }
  };

  if (!testId) {
    return (
      <div className="max-w-2xl mx-auto pt-20 text-center animate-fade-in">
        <GraduationCap className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h1 className="text-3xl font-extrabold mb-2">Imtihonni tanlang</h1>
        <p className="text-muted-foreground mb-6">Imtihonni boshlash uchun testlar ro&apos;yxatidan birini tanlang.</p>
        <Button onClick={() => router.push('/tests')}>Testlarim sahifasiga o&apos;tish</Button>
      </div>
    );
  }

  if (!test) {
    return <div className="p-8 text-center">Test topilmadi...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto pt-10 animate-fade-in">
      <Card className="p-8 rounded-3xl border-0 shadow-xl bg-gradient-to-br from-card to-secondary/20">
        <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6">
          <GraduationCap className="h-8 w-8" />
        </div>
        
        <h1 className="text-3xl font-extrabold mb-2">{test.title}</h1>
        <p className="text-muted-foreground mb-8">{test.description || "Ushbu test bo'yicha bilimingizni sinab ko'ring."}</p>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-background rounded-2xl p-4 text-center border">
            <p className="text-2xl font-bold text-primary mb-1">{test.questions.length}</p>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Savollar</p>
          </div>
          <div className="bg-background rounded-2xl p-4 text-center border">
            <p className="text-2xl font-bold text-primary mb-1">{test.maxScore}</p>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Ball</p>
          </div>
          <div className="bg-background rounded-2xl p-4 text-center border">
            <p className="text-2xl font-bold text-primary mb-1 flex items-center justify-center gap-1">
              <Clock className="h-5 w-5" /> {test.settings.durationMinutes || '∞'}
            </p>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Daqiqa</p>
          </div>
        </div>

        <div className="space-y-4 mb-8">
          <div className="flex items-start gap-3 text-sm text-muted-foreground bg-amber-500/10 text-amber-700 dark:text-amber-400 p-4 rounded-xl">
            <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
            <p>Bu mahalliy imtihon. Vaqt tugasa, javoblaringiz avtomatik saqlanadi va test yakunlanadi.</p>
          </div>
          <div className="flex items-start gap-3 text-sm text-muted-foreground bg-primary/10 text-primary p-4 rounded-xl">
            <Award className="h-5 w-5 shrink-0 mt-0.5" />
            <p>O&apos;tish balli: {test.settings.passingPercentage}%. Natijangiz darhol hisoblanadi.</p>
          </div>
        </div>

        <div className="space-y-2 mb-8">
          <Label>Ismingiz (yoki taxallusingiz)</Label>
          <Input 
            className="h-12 text-lg rounded-xl" 
            placeholder="Ismingizni kiriting..." 
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && start()}
          />
        </div>

        <Button 
          className="w-full h-14 text-lg font-bold rounded-xl shadow-lg shadow-primary/25" 
          onClick={start}
          disabled={starting || !name.trim()}
        >
          {starting ? 'Boshlanmoqda...' : 'Imtihonni boshlash'}
        </Button>
      </Card>
    </div>
  );
}

export default function ExamStartPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Yuklanmoqda...</div>}>
      <ExamStartInner />
    </Suspense>
  );
}

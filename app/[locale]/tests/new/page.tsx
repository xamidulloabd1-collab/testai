'use client';
import { useState } from 'react';
import { useRouter } from '@/lib/i18n-navigation';
import { useActiveQuestions } from '@/hooks/use-local-db';
import { getDB } from '@/lib/storage/db';
import type { Test, QuestionSnapshot } from '@/types/domain';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import { ArrowLeft, Save, CheckCircle2 } from 'lucide-react';

export default function NewTestPage() {
  const router = useRouter();
  const questions = useActiveQuestions();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState(30);
  const [passing, setPassing] = useState(60);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const save = async () => {
    if (!title.trim()) { toast.error('Test nomini kiriting'); return; }
    if (selectedIds.length === 0) { toast.error('Kamida bitta savol tanlang'); return; }

    setSaving(true);
    try {
      const snapshots: QuestionSnapshot[] = [];
      let maxScore = 0;
      let order = 0;

      for (const id of selectedIds) {
        const q = questions.find((x) => x.id === id);
        if (q) {
          snapshots.push({ questionId: q.id, order: order++, question: q });
          maxScore += q.points;
        }
      }

      const newTest: Test = {
        id: `test-${Date.now()}`,
        title,
        description,
        subjectId: null,
        topicId: null,
        language: 'uz',
        difficulty: 'medium',
        questions: snapshots,
        settings: {
          durationMinutes: duration,
          passingPercentage: passing,
          maxAttempts: 3,
          shuffleQuestions: false,
          shuffleOptions: false,
          allowBackwardNavigation: true,
          allowSkip: true,
          allowMarkForReview: true,
          showProgress: true,
          showTimer: true,
          showScoreAfterSubmit: true,
          showCorrectAnswers: true,
          showExplanations: true,
          requireAllQuestions: false,
          mode: 'exam',
        },
        status: 'ready',
        accentColor: '#6366F1',
        instructions: '',
        maxScore,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        isFavorite: false,
        isArchived: false,
      };

      await getDB().tests.put(newTest);
      toast.success('Test muvaffaqiyatli yaratildi');
      router.push('/tests');
    } catch (e) {
      toast.error('Xatolik yuz berdi');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20 animate-fade-in">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.push('/dashboard')}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Orqaga
        </Button>
        <Button onClick={save} disabled={saving}>
          <Save className="h-4 w-4 mr-2" /> {saving ? 'Saqlanmoqda...' : 'Testni saqlash'}
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Chap qism: Sozlamalar */}
        <div className="md:col-span-1 space-y-6">
          <Card className="p-6 space-y-4">
            <h2 className="font-bold text-lg">Test ma&apos;lumotlari</h2>
            <div>
              <Label>Test nomi</Label>
              <Input className="mt-2" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Masalan: Matematika 1-chorak" />
            </div>
            <div>
              <Label>Tavsif (ixtiyoriy)</Label>
              <Textarea className="mt-2" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <h2 className="font-bold text-lg">Imtihon sozlamalari</h2>
            <div>
              <Label>Davomiyligi (daqiqa)</Label>
              <Input type="number" className="mt-2" value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
            </div>
            <div>
              <Label>O&apos;tish foizi (%)</Label>
              <Input type="number" className="mt-2" value={passing} onChange={(e) => setPassing(Number(e.target.value))} />
            </div>
          </Card>
        </div>

        {/* O'ng qism: Savollar tanlash */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">Savollarni tanlang</h2>
            <span className="text-sm text-muted-foreground">{selectedIds.length} ta tanlandi</span>
          </div>

          {questions.length === 0 ? (
            <Card className="p-8 text-center text-muted-foreground">
              Savollar banki bo&apos;sh. Avval savol yarating.
            </Card>
          ) : (
            <div className="space-y-3">
              {questions.map((q) => {
                const selected = selectedIds.includes(q.id);
                return (
                  <Card 
                    key={q.id} 
                    className={`p-4 cursor-pointer transition-all border-2 ${selected ? 'border-primary bg-primary/5' : 'border-transparent hover:border-border'}`}
                    onClick={() => toggleSelect(q.id)}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`mt-1 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${selected ? 'bg-primary border-primary' : 'border-input'}`}>
                        {selected && <CheckCircle2 className="h-4 w-4 text-primary-foreground" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm line-clamp-2">{q.content.replace(/<[^>]*>/g, '') || '(Matn yo\'q)'}</p>
                        <p className="text-xs text-muted-foreground mt-1">{q.points} ball · {q.difficulty}</p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

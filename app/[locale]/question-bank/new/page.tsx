'use client';
import { useState } from 'react';
import { useRouter } from '@/lib/i18n-navigation';
import { createEmptyQuestion, createQuestion } from '@/lib/repositories/questions';
import type { Question, QuestionType } from '@/types/domain';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import { ArrowLeft, Save } from 'lucide-react';

const QUESTION_TYPES: { value: QuestionType; labelUz: string }[] = [
  { value: 'single_choice', labelUz: 'Bitta javob' },
  { value: 'multiple_choice', labelUz: "Ko'p javob" },
  { value: 'true_false', labelUz: "To'g'ri / Noto'g'ri" },
  { value: 'short_answer', labelUz: 'Qisqa javob' },
  { value: 'essay', labelUz: 'Insho' },
  { value: 'fill_blank', labelUz: "Bo'sh joyni to'ldirish" },
  { value: 'matching', labelUz: 'Moslashtirish' },
  { value: 'ordering', labelUz: 'Tartiblash' },
  { value: 'numeric', labelUz: 'Raqamli javob' },
  { value: 'image_choice', labelUz: 'Rasmli tanlov' },
];

export default function NewQuestionPage() {
  const router = useRouter();
  const [type, setType] = useState<QuestionType>('single_choice');
  const [q, setQ] = useState<Question>(() => createEmptyQuestion('single_choice', 'uz'));
  const [saving, setSaving] = useState(false);

  const handleTypeChange = (newType: QuestionType) => {
    if (q.content || q.title) {
      if (!confirm("Tur o'zgarsa, kiritilgan ba'zi ma'lumotlar yo'qoladi. Davom etilsinmi?")) return;
    }
    setType(newType);
    setQ(createEmptyQuestion(newType, q.language));
  };

  const save = async () => {
    if (!q.content.trim()) {
      toast.error('Savol matni bo&apos;sh bo&apos;lishi mumkin emas');
      return;
    }
    setSaving(true);
    try {
      await createQuestion({ ...q, title: q.title || q.content.slice(0, 50) });
      toast.success('Savol saqlandi');
      router.push('/question-bank');
    } catch {
      toast.error('Saqlashda xatolik');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-20">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.push('/question-bank')}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Orqaga
        </Button>
        <Button onClick={save} disabled={saving}>
          <Save className="h-4 w-4 mr-2" /> {saving ? 'Saqlanmoqda...' : 'Saqlash'}
        </Button>
      </div>

      <Card className="p-6 space-y-6">
        <div>
          <Label>Savol turi</Label>
          <select
            className="w-full mt-2 h-10 rounded-md border border-input bg-background px-3"
            value={type}
            onChange={(e) => handleTypeChange(e.target.value as QuestionType)}
          >
            {QUESTION_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.labelUz}</option>
            ))}
          </select>
        </div>

        <div>
          <Label>Savol matni</Label>
          <Textarea
            className="mt-2"
            placeholder="Savol matnini kiriting..."
            value={q.content}
            onChange={(e) => setQ({ ...q, content: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Ball</Label>
            <Input
              type="number"
              min={1}
              className="mt-2"
              value={q.points}
              onChange={(e) => setQ({ ...q, points: Number(e.target.value) })}
            />
          </div>
          <div>
            <Label>Qiyinlik</Label>
            <select
              className="w-full mt-2 h-10 rounded-md border border-input bg-background px-3"
              value={q.difficulty}
              onChange={(e) => setQ({ ...q, difficulty: e.target.value as any })}
            >
              <option value="easy">Oson</option>
              <option value="medium">O&apos;rta</option>
              <option value="hard">Qiyin</option>
            </select>
          </div>
        </div>

        <div className="border-t pt-6">
          <h3 className="font-bold mb-4">Javob variantlari</h3>
          <TypeSpecificForm question={q} onChange={setQ} />
        </div>

        <div>
          <Label>Izoh (ixtiyoriy)</Label>
          <Textarea
            className="mt-2"
            placeholder="To&apos;g&apos;ri javob izohi..."
            value={q.explanation}
            onChange={(e) => setQ({ ...q, explanation: e.target.value })}
          />
        </div>
      </Card>
    </div>
  );
}

function TypeSpecificForm({ question, onChange }: { question: Question; onChange: (q: Question) => void }) {
  switch (question.type) {
    case 'single_choice':
    case 'image_choice':
    case 'multiple_choice': {
      const isMulti = question.type === 'multiple_choice';
      return (
        <div className="space-y-3">
          {question.options.map((opt, i) => (
            <div key={opt.id} className="flex items-center gap-3">
              <input
                type={isMulti ? 'checkbox' : 'radio'}
                name="correct"
                checked={opt.isCorrect}
                onChange={() => {
                  const newOptions = question.options.map((o) => ({
                    ...o,
                    isCorrect: isMulti ? (o.id === opt.id ? !o.isCorrect : o.isCorrect) : o.id === opt.id,
                  }));
                  onChange({ ...question, options: newOptions } as any);
                }}
              />
              <Input
                placeholder={`Variant ${String.fromCharCode(65 + i)}`}
                value={opt.text}
                onChange={(e) => {
                  const newOptions = question.options.map((o) =>
                    o.id === opt.id ? { ...o, text: e.target.value } : o
                  );
                  onChange({ ...question, options: newOptions } as any);
                }}
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const newOptions = question.options.filter((o) => o.id !== opt.id);
                  onChange({ ...question, options: newOptions } as any);
                }}
              >×</Button>
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const newId = String.fromCharCode(97 + question.options.length);
              onChange({ ...question, options: [...question.options, { id: newId, text: '', isCorrect: false }] } as any);
            }}
          >+ Variant qo&apos;shish</Button>
        </div>
      );
    }
    case 'true_false':
      return (
        <div className="flex gap-6">
          <label className="flex items-center gap-2">
            <input type="radio" checked={question.correctAnswer === true} onChange={() => onChange({ ...question, correctAnswer: true })} />
            To&apos;g&apos;ri
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" checked={question.correctAnswer === false} onChange={() => onChange({ ...question, correctAnswer: false })} />
            Noto&apos;g&apos;ri
          </label>
        </div>
      );
    case 'short_answer':
      return (
        <div className="space-y-2">
          {question.acceptedAnswers.map((ans, i) => (
            <Input
              key={i}
              placeholder="Qabul qilinadigan javob"
              value={ans}
              onChange={(e) => {
                const next = [...question.acceptedAnswers];
                next[i] = e.target.value;
                onChange({ ...question, acceptedAnswers: next });
              }}
            />
          ))}
          <Button variant="outline" size="sm" onClick={() => onChange({ ...question, acceptedAnswers: [...question.acceptedAnswers, ''] })}>
            + Javob qo&apos;shish
          </Button>
        </div>
      );
    case 'essay':
      return (
        <div>
          <Label>So&apos;z limiti (ixtiyoriy)</Label>
          <Input
            type="number"
            className="mt-2 w-40"
            value={question.wordLimit ?? ''}
            onChange={(e) => onChange({ ...question, wordLimit: e.target.value ? Number(e.target.value) : undefined })}
          />
        </div>
      );
    case 'fill_blank':
      return (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Savol matnida bo&apos;sh joylarni <code>{'{{1}}'}</code>, <code>{'{{2}}'}</code> ko&apos;rinishida belgilang.
          </p>
          {question.blanks.map((blank, i) => (
            <div key={blank.id} className="flex items-center gap-2">
              <span className="text-sm font-mono">#{i + 1}</span>
              <Input
                placeholder="Qabul qilinadigan javob"
                value={blank.acceptedAnswers[0] ?? ''}
                onChange={(e) => {
                  const next = [...question.blanks];
                  next[i] = { ...blank, acceptedAnswers: [e.target.value] };
                  onChange({ ...question, blanks: next });
                }}
              />
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={() => onChange({ ...question, blanks: [...question.blanks, { id: `b${question.blanks.length + 1}`, acceptedAnswers: [''], caseInsensitive: true }] })}>
            + Bo&apos;sh joy qo&apos;shish
          </Button>
        </div>
      );
    case 'matching':
      return (
        <div className="space-y-3">
          {question.left.map((l, i) => (
            <div key={l.id} className="grid grid-cols-2 gap-2">
              <Input
                placeholder={`Chap ${i + 1}`}
                value={l.text}
                onChange={(e) => {
                  const next = [...question.left];
                  next[i] = { ...l, text: e.target.value };
                  onChange({ ...question, left: next });
                }}
              />
              <Input
                placeholder={`O&apos;ng ${i + 1}`}
                value={question.right[i]?.text ?? ''}
                onChange={(e) => {
                  const next = [...question.right];
                  if (next[i]) next[i] = { ...next[i], text: e.target.value };
                  onChange({ ...question, right: next });
                }}
              />
            </div>
          ))}
        </div>
      );
    case 'ordering':
      return (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">Elementlarni to&apos;g&apos;ri tartibda kiriting (yuqoridan pastga):</p>
          {question.items.map((item, i) => (
            <Input
              key={item.id}
              placeholder={`${i + 1}-element`}
              value={item.text}
              onChange={(e) => {
                const next = [...question.items];
                next[i] = { ...item, text: e.target.value };
                onChange({ ...question, items: next });
              }}
            />
          ))}
          <Button variant="outline" size="sm" onClick={() => onChange({ ...question, items: [...question.items, { id: `i${question.items.length + 1}`, text: '' }] })}>
            + Element qo&apos;shish
          </Button>
        </div>
      );
    case 'numeric':
      return (
        <div className="grid grid-cols-3 gap-4">
          <div>
            <Label>Kutilgan javob</Label>
            <Input type="number" className="mt-2" value={question.expected}
              onChange={(e) => onChange({ ...question, expected: Number(e.target.value) })} />
          </div>
          <div>
            <Label>Tolerans</Label>
            <Input type="number" step="0.01" className="mt-2" value={question.tolerance}
              onChange={(e) => onChange({ ...question, tolerance: Number(e.target.value) })} />
          </div>
          <div>
            <Label>Birlik</Label>
            <Input className="mt-2" placeholder="masalan: kg" value={question.unit ?? ''}
              onChange={(e) => onChange({ ...question, unit: e.target.value })} />
          </div>
        </div>
      );
  }
}

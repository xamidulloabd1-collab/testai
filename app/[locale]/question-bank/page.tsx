'use client';
import { useTranslations } from 'next-intl';
import { useActiveQuestions } from '@/hooks/use-local-db';
import { Link } from '@/lib/i18n-navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Plus, Trash2, Search, FileText } from 'lucide-react';
import { useState } from 'react';
import { deleteQuestion } from '@/lib/repositories/questions';
import { toast } from 'sonner';

export default function QuestionBankPage() {
  const t = useTranslations('common');
  const questions = useActiveQuestions();
  const [search, setSearch] = useState('');

  const filtered = questions.filter((q) =>
    q.content.toLowerCase().includes(search.toLowerCase()) ||
    q.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Savollar banki</h1>
          <p className="text-muted-foreground">{questions.length} ta savol mavjud</p>
        </div>
        <Link href="/question-bank/new">
          <Button className="rounded-full shadow-lg shadow-primary/20">
            <Plus className="h-4 w-4 mr-2" /> Yangi savol
          </Button>
        </Link>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          className="w-full h-11 pl-10 pr-4 rounded-full border bg-card"
          placeholder="Savollarni qidirish..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <Card className="p-12 text-center rounded-3xl border-dashed">
          <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-bold mb-2">
            {search ? 'Hech narsa topilmadi' : 'Savollar yo\'q'}
          </h3>
          <p className="text-muted-foreground mb-4">
            {search ? 'Boshqa kalit so\'z bilan qidirib ko\'ring' : 'Birinchi savolingizni yarating'}
          </p>
          <Link href="/question-bank/new">
            <Button>Savol yaratish</Button>
          </Link>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filtered.map((q) => (
            <Card key={q.id} className="p-5 rounded-2xl flex items-start gap-4 hover:shadow-md transition-shadow">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">
                    {q.type.replace('_', ' ')}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {q.points} ball · {q.difficulty}
                  </span>
                </div>
                <p className="font-medium line-clamp-2">
                  {q.content.replace(/<[^>]*>/g, '') || q.title || '(bo\'sh)'}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="text-destructive hover:bg-destructive/10"
                onClick={async () => {
                  if (confirm("Savolni o'chirmoqchimisiz?")) {
                    await deleteQuestion(q.id);
                    toast.success('Savol o\'chirildi');
                  }
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

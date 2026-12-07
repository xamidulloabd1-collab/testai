'use client';
import { useTests } from '@/hooks/use-local-db';
import { Link } from '@/lib/i18n-navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Plus, Play, FileText, Trash2 } from 'lucide-react';
import { getDB } from '@/lib/storage/db';
import { toast } from 'sonner';

export default function TestsPage() {
  const tests = useTests();

  const handleDelete = async (id: string) => {
    if (confirm("Testni o'chirmoqchimisiz?")) {
      await getDB().tests.delete(id);
      toast.success("Test o'chirildi");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Mening testlarim</h1>
          <p className="text-muted-foreground">{tests.length} ta test mavjud</p>
        </div>
        <Link href="/tests/new">
          <Button className="rounded-full shadow-lg shadow-primary/20">
            <Plus className="h-4 w-4 mr-2" /> Yangi test
          </Button>
        </Link>
      </div>

      {tests.length === 0 ? (
        <Card className="p-12 text-center rounded-3xl border-dashed">
          <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-bold mb-2">Testlar yo&apos;q</h3>
          <p className="text-muted-foreground mb-6">Birinchi testingizni yarating</p>
          <Link href="/tests/new"><Button>Test yaratish</Button></Link>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tests.map((test) => (
            <Card key={test.id} className="p-6 rounded-3xl flex flex-col">
              <h3 className="font-bold text-lg mb-2 line-clamp-1">{test.title}</h3>
              <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-1">
                {test.description || "Tavsif yo'q"}
              </p>
              
              <div className="flex items-center gap-4 text-xs text-muted-foreground mb-6 bg-secondary/50 p-3 rounded-xl">
                <span>{test.questions.length} savol</span>
                <span>{test.maxScore} ball</span>
                <span>{test.settings.durationMinutes} daqiqa</span>
              </div>

              <div className="flex gap-2">
                <Link href={`/exam?testId=${test.id}`} className="flex-1">
                  <Button className="w-full rounded-full" variant="default">
                    <Play className="h-4 w-4 mr-2" /> Boshlash
                  </Button>
                </Link>
                <Button variant="outline" size="icon" className="rounded-full text-destructive hover:bg-destructive/10"
                  onClick={() => handleDelete(test.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

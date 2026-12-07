import { getTranslations } from 'next-intl/server';
import { Link } from '@/lib/i18n-navigation';
import { Button } from '@/components/ui/button';
import { ArrowRight, BookOpen, Sparkles, Brain, Trophy, CheckCircle2 } from 'lucide-react';

export default async function LandingPage() {
  const t = await getTranslations('landing');
  const tn = await getTranslations('nav');

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Navbar */}
      <header className="container mx-auto h-20 flex items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2 font-extrabold text-2xl tracking-tighter">
          <div className="bg-primary text-primary-foreground p-1.5 rounded-lg">
            <Brain className="h-6 w-6" />
          </div>
          TestAI
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
          <a href="#features" className="hover:text-primary transition-colors">Imkoniyatlar</a>
          <a href="#how-it-works" className="hover:text-primary transition-colors">Qanday ishlaydi</a>
          <Link href="/dashboard" className="hover:text-primary transition-colors">{tn('dashboard')}</Link>
        </nav>
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button className="rounded-full font-semibold px-6">{t('ctaPrimary')}</Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main>
        <section className="relative pt-20 pb-32">
          {/* Orqa fon effektlari */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-primary/10 blur-[120px] rounded-full pointer-events-none" />
          
          <div className="container mx-auto px-6 text-center max-w-4xl relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary font-medium text-sm mb-8 animate-fade-in">
              <Sparkles className="h-4 w-4" />
              <span>AI yordamida test yaratish</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight">
              {t('headline')}
            </h1>
            
            <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto">
              {t('description')}
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/dashboard">
                <Button size="lg" className="rounded-full text-lg h-14 px-8 font-semibold shadow-lg shadow-primary/25 hover:scale-105 transition-transform">
                  {t('ctaPrimary')} <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/exam">
                <Button size="lg" variant="outline" className="rounded-full text-lg h-14 px-8 font-semibold">
                  {t('ctaSecondary')}
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-24 bg-secondary/30">
          <div className="container mx-auto px-6 max-w-6xl">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-5xl font-bold mb-4">Nega aynan TestAI?</h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Bilimni baholash uchun barcha kerakli vositalar bir joyda. Matn va PDF dan test yaratishdan tortib, sertifikat berishgacha.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <FeatureCard 
                icon={<BookOpen className="h-8 w-8 text-blue-500" />}
                title="10 xil savol turi"
                description="Bitta javobdan tortib, moslashtirish va inshogacha bo'lgan barcha turdagi savollarni yarating."
                bgColor="bg-blue-500/10"
              />
              <FeatureCard 
                icon={<Sparkles className="h-8 w-8 text-primary" />}
                title="AI va PDF dan generatsiya"
                description="Matn yoki PDF hujjatlarni yuklang, tizim avtomatik ravishda savollarni ajratib beradi."
                bgColor="bg-primary/10"
              />
              <FeatureCard 
                icon={<Trophy className="h-8 w-8 text-amber-500" />}
                title="Sertifikatlar va Eksport"
                description="Natijalarni tahlil qiling, PDF, DOCX, Excel formatida yuklab oling va sertifikatlar bering."
                bgColor="bg-amber-500/10"
              />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="py-24">
          <div className="container mx-auto px-6 max-w-4xl">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Qanday ishlaydi?</h2>
            </div>
            
            <div className="space-y-8">
              <StepCard 
                number="1" 
                title="Test yarating" 
                description="Savollarni qo'lda kiriting, savollar bankidan tanlang yoki AI/PDF yordamida avtomatik yarating."
              />
              <StepCard 
                number="2" 
                title="Sozlang va tarqating" 
                description="Imtihon vaqtini, o'tish foizini va qoidalarni belgilang. Tayyor testni chop eting yoki mahalliy o'tkazing."
              />
              <StepCard 
                number="3" 
                title="Natijalarni tahlil qiling" 
                description="O'quvchilar natijalarini avtomatik baholang, xatolarni tahlil qiling va sertifikat bering."
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-12 bg-card">
        <div className="container mx-auto px-6 text-center text-muted-foreground">
          <p className="font-semibold text-lg mb-2">TestAI</p>
          <p>{t('slogan')}</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description, bgColor }: { icon: React.ReactNode, title: string, description: string, bgColor: string }) {
  return (
    <div className="p-8 rounded-3xl bg-card border shadow-sm hover:shadow-md transition-shadow">
      <div className={`w-16 h-16 rounded-2xl ${bgColor} flex items-center justify-center mb-6`}>
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-3">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}

function StepCard({ number, title, description }: { number: string, title: string, description: string }) {
  return (
    <div className="flex gap-6 items-start p-6 rounded-2xl hover:bg-secondary/50 transition-colors">
      <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground font-bold text-xl flex items-center justify-center shrink-0 shadow-lg shadow-primary/30">
        {number}
      </div>
      <div>
        <h3 className="text-xl font-bold mb-2">{title}</h3>
        <p className="text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

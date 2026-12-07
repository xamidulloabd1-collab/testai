import { getTranslations } from 'next-intl/server';
import { Link } from '@/lib/i18n-navigation';
import { Button } from '@/components/ui/button';

export default async function LandingPage() {
  const t = await getTranslations('landing');
  const tn = await getTranslations('nav');
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/30">
      <header className="container mx-auto flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">TestAI</Link>
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <Link href="/dashboard" className="hover:text-primary">{tn('dashboard')}</Link>
          <Link href="/question-bank" className="hover:text-primary">{tn('questionBank')}</Link>
          <Link href="/settings" className="hover:text-primary">{tn('settings')}</Link>
        </nav>
        <Link href="/dashboard"><Button>{t('ctaPrimary')}</Button></Link>
      </header>
      <main>
        <section className="container mx-auto px-4 py-24 text-center max-w-3xl">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 bg-gradient-to-r from-brand-indigo to-brand-purple bg-clip-text text-transparent">
            {t('headline')}
          </h1>
          <p className="text-lg text-muted-foreground mb-10">{t('description')}</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/dashboard"><Button size="lg">{t('ctaPrimary')}</Button></Link>
            <Link href="/dashboard"><Button size="lg" variant="outline">{t('ctaSecondary')}</Button></Link>
          </div>
        </section>
      </main>
      <footer className="container mx-auto py-8 text-center text-sm text-muted-foreground">
        TestAI — {t('slogan')}
      </footer>
    </div>
  );
}

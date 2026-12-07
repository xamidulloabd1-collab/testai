'use client';
import { Link, usePathname } from '@/lib/i18n-navigation';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, Sparkles, FileText, Library, ClipboardList, GraduationCap,
  Target, BarChart3, BookOpen, Users, UserCog, Award, FileSpreadsheet, Settings, Menu, Moon, Sun, Brain } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useState } from 'react';
import { useSettingsStore } from '@/stores/settings-store';

export function AppShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const { theme, setTheme } = useTheme();
  const settings = useSettingsStore((s) => s.settings);

  const nav = [
    { href: '/dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { href: '/ai-generator', label: t('aiGenerator'), icon: Sparkles },
    { href: '/pdf-to-test', label: t('pdfToTest'), icon: FileText },
    { href: '/question-bank', label: t('questionBank'), icon: Library },
    { href: '/tests', label: t('tests'), icon: ClipboardList },
    { href: '/exam', label: t('exams'), icon: GraduationCap },
    { href: '/practice', label: t('practice'), icon: Target },
    { href: '/results', label: t('results'), icon: BarChart3 },
    { href: '/analytics', label: t('analytics'), icon: BarChart3 },
    { href: '/subjects', label: t('subjects'), icon: BookOpen },
    { href: '/students', label: t('students'), icon: Users },
    { href: '/groups', label: t('groups'), icon: UserCog },
    { href: '/certificates', label: t('certificates'), icon: Award },
    { href: '/reports', label: t('reports'), icon: FileSpreadsheet },
    { href: '/settings', label: t('settings'), icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-secondary/20">
      <aside className={cn('bg-card border-r transition-all duration-300 hidden md:flex flex-col z-20',
        collapsed ? 'w-[80px]' : 'w-[260px]')}>
        
        {/* Logo Area */}
        <div className="h-20 flex items-center px-6 border-b">
          <Link href="/dashboard" className="flex items-center gap-3 overflow-hidden">
            <div className="bg-primary text-primary-foreground p-2 rounded-xl shrink-0">
              <Brain className="h-6 w-6" />
            </div>
            {!collapsed && <span className="font-extrabold text-xl tracking-tight">TestAI</span>}
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
          {nav.map((item) => {
            const active = pathname.includes(item.href);
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href}
                className={cn('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                  active 
                    ? 'bg-primary/10 text-primary' 
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground')}
                title={collapsed ? item.label : undefined}>
                <Icon className={cn("h-5 w-5 shrink-0", active ? "text-primary" : "text-muted-foreground")} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Area */}
        <div className="p-4 border-t">
           <Button variant="ghost" className="w-full justify-start text-muted-foreground" onClick={() => setCollapsed(!collapsed)}>
              <Menu className="h-5 w-5 mr-3" />
              {!collapsed && <span>Yig&apos;ish</span>}
           </Button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-20 bg-background/80 backdrop-blur-md border-b flex items-center justify-between px-6 sticky top-0 z-10">
          <div className="flex items-center gap-4">
             {/* Mobil menyu tugmasi (agar kerak bo'lsa) */}
          </div>
          <div className="flex items-center gap-3">
            <select className="text-sm font-medium bg-secondary rounded-full px-4 py-2 border-none focus:ring-2 focus:ring-primary outline-none"
              value={settings.language}
              onChange={(e) => {
                const lang = e.target.value;
                window.location.href = `/${lang}${pathname.replace(/^\/(uz|ru|en)/, '')}`;
              }}>
              <option value="uz">O&apos;zbekcha</option>
              <option value="ru">Русский</option>
              <option value="en">English</option>
            </select>
            <Button variant="ghost" size="icon" className="rounded-full bg-secondary hover:bg-secondary/80"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              <Sun className="h-5 w-5 dark:hidden" />
              <Moon className="h-5 w-5 hidden dark:block" />
            </Button>
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold border border-primary/30">
              A
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 md:p-8 overflow-auto">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

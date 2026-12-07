'use client';
import { Link, usePathname } from '@/lib/i18n-navigation';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, Sparkles, FileText, Library, ClipboardList, GraduationCap,
  Target, BarChart3, BookOpen, Users, UserCog, Award, FileSpreadsheet, Settings, Menu, Moon, Sun } from 'lucide-react';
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
    <div className="flex min-h-screen">
      <aside className={cn('border-r bg-card transition-all duration-200 hidden md:flex flex-col',
        collapsed ? 'w-16' : 'w-64')}>
        <div className="flex h-16 items-center justify-between px-4 border-b">
          {!collapsed && <span className="font-bold">TestAI</span>}
          <Button variant="ghost" size="icon" onClick={() => setCollapsed(!collapsed)}>
            <Menu className="h-4 w-4" />
          </Button>
        </div>
        <nav className="flex-1 overflow-y-auto p-2">
          {nav.map((item) => {
            const active = pathname.includes(item.href);
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href}
                className={cn('flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                  active ? 'bg-primary text-primary-foreground' : 'hover:bg-accent hover:text-accent-foreground')}
                title={collapsed ? item.label : undefined}>
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="flex-1 flex flex-col">
        <header className="h-16 border-b bg-card flex items-center justify-end gap-2 px-4">
          <select className="text-sm bg-transparent border rounded px-2 py-1"
            value={settings.language}
            onChange={(e) => {
              const lang = e.target.value;
              window.location.href = `/${lang}${pathname.replace(/^\/(uz|ru|en)/, '')}`;
            }}>
            <option value="uz">O&apos;zbekcha</option>
            <option value="ru">Русский</option>
            <option value="en">English</option>
          </select>
          <Button variant="ghost" size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label="Toggle theme">
            <Sun className="h-4 w-4 dark:hidden" />
            <Moon className="h-4 w-4 hidden dark:block" />
          </Button>
        </header>
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}

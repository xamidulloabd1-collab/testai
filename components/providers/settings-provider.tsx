'use client';
import { useEffect } from 'react';
import { useSettingsStore } from '@/stores/settings-store';

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const init = useSettingsStore((s) => s.init);
  useEffect(() => { init(); }, [init]);
  return <>{children}</>;
}

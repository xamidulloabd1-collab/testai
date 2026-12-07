'use client';
import { create } from 'zustand';
import type { AppSettings } from '@/types/domain';
import { loadSettings, saveSettings, defaultSettings } from '@/lib/storage/settings';

interface SettingsStore {
  settings: AppSettings;
  initialized: boolean;
  init: () => void;
  update: (patch: Partial<AppSettings>) => void;
  reset: () => void;
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  settings: defaultSettings,
  initialized: false,
  init: () => {
    if (get().initialized) return;
    set({ settings: loadSettings(), initialized: true });
  },
  update: (patch) => {
    const next = { ...get().settings, ...patch };
    saveSettings(next);
    set({ settings: next });
  },
  reset: () => {
    saveSettings(defaultSettings);
    set({ settings: defaultSettings });
  },
}));

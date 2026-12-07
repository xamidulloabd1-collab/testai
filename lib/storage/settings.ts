import type { AppSettings } from '@/types/domain';
const KEY = 'testai-settings';

export const defaultSettings: AppSettings = {
  language: 'uz', theme: 'system', workspaceName: 'My Workspace',
  organizationName: '', workspaceMode: 'personal', displayName: 'Local User',
  defaultExamSettings: {
    durationMinutes: 30, passingPercentage: 60, maxAttempts: 3,
    shuffleQuestions: false, shuffleOptions: false,
    allowBackwardNavigation: true, allowSkip: true, allowMarkForReview: true,
    showProgress: true, showTimer: true, showScoreAfterSubmit: true,
    showCorrectAnswers: true, showExplanations: true,
    requireAllQuestions: false, mode: 'exam',
  },
};

export function loadSettings(): AppSettings {
  if (typeof window === 'undefined') return defaultSettings;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return defaultSettings;
    return { ...defaultSettings, ...JSON.parse(raw) };
  } catch { return defaultSettings; }
}

export function saveSettings(s: AppSettings) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(KEY, JSON.stringify(s));
}

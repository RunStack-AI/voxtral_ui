import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Settings, Theme, AudioQuality } from '@/types';

interface SettingsStore extends Settings {
  setLanguage: (language: string) => void;
  setTheme: (theme: Theme) => void;
  setAudioQuality: (quality: AudioQuality) => void;
  setAutoSave: (autoSave: boolean) => void;
  setHapticFeedback: (hapticFeedback: boolean) => void;
  setApiKey: (apiKey: string | null) => void;
  getEffectiveTheme: () => 'light' | 'dark';
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set, get) => ({
      // Default values
      language: 'en',
      theme: 'system',
      audioQuality: 'standard',
      autoSave: true,
      hapticFeedback: true,
      apiKey: null,

      // Actions
      setLanguage: (language) => set({ language }),
      setTheme: (theme) => {
        set({ theme });
        // Apply theme to document
        const effective = theme === 'system'
          ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
          : theme;
        document.documentElement.classList.toggle('dark', effective === 'dark');
      },
      setAudioQuality: (audioQuality) => set({ audioQuality }),
      setAutoSave: (autoSave) => set({ autoSave }),
      setHapticFeedback: (hapticFeedback) => set({ hapticFeedback }),
      setApiKey: (apiKey) => set({ apiKey }),

      getEffectiveTheme: () => {
        const { theme } = get();
        if (theme === 'system') {
          return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
        return theme;
      },
    }),
    {
      name: 'voxtral-settings',
    }
  )
);

// Initialize theme on load
if (typeof window !== 'undefined') {
  const stored = localStorage.getItem('voxtral-settings');
  if (stored) {
    try {
      const { state } = JSON.parse(stored);
      const theme = state?.theme || 'system';
      const effective = theme === 'system'
        ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
        : theme;
      document.documentElement.classList.toggle('dark', effective === 'dark');
    } catch {
      // Ignore parse errors
    }
  }

  // Listen for system theme changes
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    const store = useSettingsStore.getState();
    if (store.theme === 'system') {
      document.documentElement.classList.toggle('dark', e.matches);
    }
  });
}

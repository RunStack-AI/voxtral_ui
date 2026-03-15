import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Moon, Sun, Monitor, Eye, EyeOff } from 'lucide-react';
import { useSettingsStore } from '@/stores/settings.store';
import { LanguagePicker } from '@/components/LanguagePicker';
import { Input } from '@/components/ui/Input';
import { cn } from '@/utils/cn';
import type { Theme } from '@/types';

export function SettingsScreen() {
  const navigate = useNavigate();
  const {
    language,
    theme,
    hapticFeedback,
    apiKey,
    setLanguage,
    setTheme,
    setHapticFeedback,
    setApiKey,
  } = useSettingsStore();

  const [showApiKey, setShowApiKey] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(apiKey || '');

  const handleSaveApiKey = () => {
    setApiKey(apiKeyInput.trim() || null);
  };

  const themeOptions: { value: Theme; icon: typeof Sun; label: string }[] = [
    { value: 'light', icon: Sun, label: 'Light' },
    { value: 'dark', icon: Moon, label: 'Dark' },
    { value: 'system', icon: Monitor, label: 'System' },
  ];

  return (
    <div className="flex flex-col h-full bg-bg-primary">
      {/* Header */}
      <header className="flex items-center px-4 py-4 border-b border-bg-secondary">
        <button
          onClick={() => navigate('/')}
          className="p-2 -ml-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <h1 className="ml-2 text-lg font-semibold text-text-primary">Settings</h1>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto">
        {/* API Key Section */}
        <section className="p-4 border-b border-bg-secondary">
          <h2 className="text-sm font-medium text-text-secondary uppercase tracking-wide mb-4">
            API Configuration
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Mistral API Key
              </label>
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <Input
                    type={showApiKey ? 'text' : 'password'}
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                    placeholder="Enter your API key"
                    className="pr-10"
                  />
                  <button
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary"
                  >
                    {showApiKey ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <button
                  onClick={handleSaveApiKey}
                  disabled={apiKeyInput === (apiKey || '')}
                  className={cn(
                    'px-4 py-2 rounded-lg font-medium transition-colors',
                    apiKeyInput !== (apiKey || '')
                      ? 'bg-accent text-white hover:bg-accent-dark'
                      : 'bg-bg-secondary text-text-secondary cursor-not-allowed'
                  )}
                >
                  Save
                </button>
              </div>
              <p className="mt-2 text-xs text-text-secondary">
                Get your API key from{' '}
                <a
                  href="https://console.mistral.ai"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline"
                >
                  console.mistral.ai
                </a>
              </p>
            </div>
          </div>
        </section>

        {/* Language Section */}
        <section className="p-4 border-b border-bg-secondary">
          <h2 className="text-sm font-medium text-text-secondary uppercase tracking-wide mb-4">
            Transcription
          </h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-text-primary">Default Language</p>
              <p className="text-sm text-text-secondary">Used for new recordings</p>
            </div>
            <LanguagePicker value={language} onChange={setLanguage} />
          </div>
        </section>

        {/* Appearance Section */}
        <section className="p-4 border-b border-bg-secondary">
          <h2 className="text-sm font-medium text-text-secondary uppercase tracking-wide mb-4">
            Appearance
          </h2>
          <div>
            <p className="font-medium text-text-primary mb-3">Theme</p>
            <div className="flex gap-2">
              {themeOptions.map(({ value, icon: Icon, label }) => (
                <button
                  key={value}
                  onClick={() => setTheme(value)}
                  className={cn(
                    'flex-1 flex flex-col items-center gap-2 p-3 rounded-lg transition-colors',
                    theme === value
                      ? 'bg-accent text-white'
                      : 'bg-bg-secondary text-text-primary hover:bg-opacity-80'
                  )}
                >
                  <Icon size={20} />
                  <span className="text-sm">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Feedback Section */}
        <section className="p-4 border-b border-bg-secondary">
          <h2 className="text-sm font-medium text-text-secondary uppercase tracking-wide mb-4">
            Feedback
          </h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-text-primary">Haptic Feedback</p>
              <p className="text-sm text-text-secondary">Vibrate on actions</p>
            </div>
            <button
              onClick={() => setHapticFeedback(!hapticFeedback)}
              className={cn(
                'w-12 h-7 rounded-full transition-colors relative',
                hapticFeedback ? 'bg-accent' : 'bg-bg-secondary'
              )}
            >
              <div
                className={cn(
                  'absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-transform',
                  hapticFeedback ? 'translate-x-6' : 'translate-x-1'
                )}
              />
            </button>
          </div>
        </section>

        {/* About Section */}
        <section className="p-4">
          <h2 className="text-sm font-medium text-text-secondary uppercase tracking-wide mb-4">
            About
          </h2>
          <div className="space-y-3 text-sm text-text-secondary">
            <p>Voxtral v0.1.0</p>
            <p>
              Powered by{' '}
              <a
                href="https://mistral.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline"
              >
                Mistral AI
              </a>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

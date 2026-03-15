import { useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '@/types';
import { cn } from '@/utils/cn';

export interface LanguagePickerProps {
  value: string;
  onChange: (language: string) => void;
  disabled?: boolean;
}

export function LanguagePicker({
  value,
  onChange,
  disabled,
}: LanguagePickerProps) {
  const [isOpen, setIsOpen] = useState(false);

  const selectedLanguage = SUPPORTED_LANGUAGES.find((l) => l.code === value);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className={cn(
          'flex items-center gap-2 px-4 py-2 rounded-lg',
          'bg-bg-secondary text-text-primary',
          'hover:bg-opacity-80',
          'transition-colors',
          'disabled:opacity-50 disabled:cursor-not-allowed'
        )}
      >
        <span className="text-lg">{getFlagEmoji(value)}</span>
        <span className="font-medium">{selectedLanguage?.name || value}</span>
        <ChevronDown
          size={16}
          className={cn('text-text-secondary transition-transform', isOpen && 'rotate-180')}
        />
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />

          {/* Dropdown */}
          <div className="absolute top-full left-0 mt-2 z-20 w-48 py-2 bg-bg-secondary rounded-xl shadow-xl border border-bg-primary/10 max-h-64 overflow-y-auto">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => {
                  onChange(lang.code);
                  setIsOpen(false);
                }}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-2',
                  'hover:bg-bg-primary/50',
                  'transition-colors',
                  value === lang.code && 'bg-accent/10'
                )}
              >
                <span className="text-lg">{getFlagEmoji(lang.code)}</span>
                <span className="flex-1 text-left text-text-primary">
                  {lang.name}
                </span>
                {value === lang.code && (
                  <Check size={16} className="text-accent" />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// Map language codes to flag emojis
function getFlagEmoji(code: string): string {
  const flags: Record<string, string> = {
    en: '🇺🇸',
    es: '🇪🇸',
    fr: '🇫🇷',
    de: '🇩🇪',
    it: '🇮🇹',
    pt: '🇵🇹',
    nl: '🇳🇱',
    ru: '🇷🇺',
    zh: '🇨🇳',
    ja: '🇯🇵',
    ko: '🇰🇷',
    ar: '🇸🇦',
    hi: '🇮🇳',
  };
  return flags[code] || '🌐';
}

// Transcript stored in IndexedDB
export interface Transcript {
  id: string;
  title: string;
  text: string;
  language: string;
  duration: number; // seconds
  createdAt: Date;
  updatedAt: Date;
  audioBlob?: Blob;
}

// Recording state
export interface RecordingState {
  isRecording: boolean;
  isPaused: boolean;
  duration: number;
  liveText: string;
  audioLevel: number; // 0-1
  language: string;
  error: string | null;
}

// Settings
export type Theme = 'light' | 'dark' | 'system';
export type AudioQuality = 'standard' | 'high';

export interface Settings {
  language: string;
  theme: Theme;
  audioQuality: AudioQuality;
  autoSave: boolean;
  hapticFeedback: boolean;
  apiKey: string | null;
}

// Voxtral WebSocket message types
export interface VoxtralConfig {
  type: 'config';
  model: string;
  audio_format: {
    encoding: 'pcm_s16le';
    sample_rate: number;
  };
  language?: string;
  target_streaming_delay_ms?: number;
}

export interface VoxtralTranscriptDelta {
  type: 'transcript_delta';
  text: string;
}

export interface VoxtralTranscriptFinal {
  type: 'transcript_final';
  text: string;
}

export interface VoxtralError {
  type: 'error';
  message: string;
}

export interface VoxtralEnd {
  type: 'end';
}

export type VoxtralMessage = 
  | VoxtralTranscriptDelta 
  | VoxtralTranscriptFinal 
  | VoxtralError;

// Supported languages
export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'nl', name: 'Dutch' },
  { code: 'ru', name: 'Russian' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'ar', name: 'Arabic' },
  { code: 'hi', name: 'Hindi' },
] as const;

export type LanguageCode = typeof SUPPORTED_LANGUAGES[number]['code'];

import { create } from 'zustand';
import type { RecordingState } from '@/types';

interface RecordingStore extends RecordingState {
  startRecording: (language: string) => void;
  stopRecording: () => void;
  pauseRecording: () => void;
  resumeRecording: () => void;
  setDuration: (duration: number) => void;
  setLiveText: (text: string) => void;
  appendLiveText: (text: string) => void;
  setAudioLevel: (level: number) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState: RecordingState = {
  isRecording: false,
  isPaused: false,
  duration: 0,
  liveText: '',
  audioLevel: 0,
  language: 'en',
  error: null,
};

export const useRecordingStore = create<RecordingStore>((set) => ({
  ...initialState,

  startRecording: (language) => set({
    isRecording: true,
    isPaused: false,
    duration: 0,
    liveText: '',
    audioLevel: 0,
    language,
    error: null,
  }),

  stopRecording: () => set({
    isRecording: false,
    isPaused: false,
    audioLevel: 0,
  }),

  pauseRecording: () => set({ isPaused: true }),

  resumeRecording: () => set({ isPaused: false }),

  setDuration: (duration) => set({ duration }),

  setLiveText: (liveText) => set({ liveText }),

  appendLiveText: (text) => set((state) => ({
    liveText: state.liveText + text,
  })),

  setAudioLevel: (audioLevel) => set({ audioLevel }),

  setError: (error) => set({ error }),

  reset: () => set(initialState),
}));

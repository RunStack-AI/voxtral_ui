import { create } from 'zustand';
import type { Transcript } from '@/types';
import { storageService } from '@/services/storage.service';

interface TranscriptStore {
  transcripts: Transcript[];
  currentTranscript: Transcript | null;
  isLoading: boolean;
  searchQuery: string;
  
  // Actions
  loadTranscripts: () => Promise<void>;
  addTranscript: (transcript: Omit<Transcript, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Transcript>;
  updateTranscript: (id: string, updates: Partial<Transcript>) => Promise<void>;
  deleteTranscript: (id: string) => Promise<void>;
  setCurrentTranscript: (transcript: Transcript | null) => void;
  setSearchQuery: (query: string) => void;
  getFilteredTranscripts: () => Transcript[];
}

export const useTranscriptStore = create<TranscriptStore>((set, get) => ({
  transcripts: [],
  currentTranscript: null,
  isLoading: false,
  searchQuery: '',

  loadTranscripts: async () => {
    set({ isLoading: true });
    try {
      const transcripts = await storageService.getTranscripts();
      set({ transcripts, isLoading: false });
    } catch (error) {
      console.error('Failed to load transcripts:', error);
      set({ isLoading: false });
    }
  },

  addTranscript: async (data) => {
    const transcript = await storageService.saveTranscript(data);
    set((state) => ({
      transcripts: [transcript, ...state.transcripts],
    }));
    return transcript;
  },

  updateTranscript: async (id, updates) => {
    await storageService.updateTranscript(id, updates);
    set((state) => ({
      transcripts: state.transcripts.map((t) =>
        t.id === id ? { ...t, ...updates, updatedAt: new Date() } : t
      ),
      currentTranscript: state.currentTranscript?.id === id
        ? { ...state.currentTranscript, ...updates, updatedAt: new Date() }
        : state.currentTranscript,
    }));
  },

  deleteTranscript: async (id) => {
    await storageService.deleteTranscript(id);
    set((state) => ({
      transcripts: state.transcripts.filter((t) => t.id !== id),
      currentTranscript: state.currentTranscript?.id === id ? null : state.currentTranscript,
    }));
  },

  setCurrentTranscript: (transcript) => set({ currentTranscript: transcript }),

  setSearchQuery: (searchQuery) => set({ searchQuery }),

  getFilteredTranscripts: () => {
    const { transcripts, searchQuery } = get();
    if (!searchQuery.trim()) {
      return transcripts;
    }
    const query = searchQuery.toLowerCase();
    return transcripts.filter(
      (t) =>
        t.title.toLowerCase().includes(query) ||
        t.text.toLowerCase().includes(query)
    );
  },
}));

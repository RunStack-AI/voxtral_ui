import { useEffect } from 'react';
import { useTranscriptStore } from '@/stores/transcript.store';

export function useTranscripts() {
  const {
    transcripts,
    currentTranscript,
    isLoading,
    searchQuery,
    loadTranscripts,
    addTranscript,
    updateTranscript,
    deleteTranscript,
    setCurrentTranscript,
    setSearchQuery,
    getFilteredTranscripts,
  } = useTranscriptStore();

  // Load transcripts on mount
  useEffect(() => {
    loadTranscripts();
  }, [loadTranscripts]);

  return {
    transcripts,
    filteredTranscripts: getFilteredTranscripts(),
    currentTranscript,
    isLoading,
    searchQuery,
    loadTranscripts,
    addTranscript,
    updateTranscript,
    deleteTranscript,
    setCurrentTranscript,
    setSearchQuery,
  };
}

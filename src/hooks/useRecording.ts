import { useCallback, useEffect, useRef } from 'react';
import { useRecordingStore } from '@/stores/recording.store';
import { useSettingsStore } from '@/stores/settings.store';
import { useTranscriptStore } from '@/stores/transcript.store';
import { audioService } from '@/services/audio.service';
import { transcriptionService } from '@/services/transcription.service';

export function useRecording() {
  const {
    isRecording,
    isPaused,
    duration,
    liveText,
    audioLevel,
    language,
    error,
    startRecording: setStartRecording,
    stopRecording: setStopRecording,
    pauseRecording: setPauseRecording,
    resumeRecording: setResumeRecording,
    setDuration,
    setLiveText,
    appendLiveText,
    setAudioLevel,
    setError,
    reset,
  } = useRecordingStore();

  const { apiKey, language: defaultLanguage } = useSettingsStore();
  const { addTranscript } = useTranscriptStore();

  const durationIntervalRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedDurationRef = useRef<number>(0);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
      audioService.stopRecording();
      transcriptionService.disconnect();
    };
  }, []);

  const startRecording = useCallback(async (lang?: string) => {
    const recordingLanguage = lang || defaultLanguage;

    if (!apiKey) {
      setError('Please set your API key in Settings');
      return;
    }

    try {
      setStartRecording(recordingLanguage);
      startTimeRef.current = Date.now();
      pausedDurationRef.current = 0;

      // Connect to transcription service
      await transcriptionService.connect({
        apiKey,
        language: recordingLanguage,
        sampleRate: 16000,
        onTranscript: (text, isFinal) => {
          if (isFinal) {
            setLiveText(text);
          } else {
            appendLiveText(text);
          }
        },
        onError: (err) => {
          setError(err);
        },
      });

      // Start audio capture
      await audioService.startRecording({
        onAudioChunk: (pcmData) => {
          transcriptionService.sendAudioChunk(pcmData);
        },
        onAudioLevel: (level) => {
          setAudioLevel(level);
        },
      });

      // Start duration timer
      durationIntervalRef.current = window.setInterval(() => {
        if (!useRecordingStore.getState().isPaused) {
          const elapsed = (Date.now() - startTimeRef.current - pausedDurationRef.current) / 1000;
          setDuration(Math.floor(elapsed));
        }
      }, 100);
    } catch (err) {
      console.error('Failed to start recording:', err);
      setError(err instanceof Error ? err.message : 'Failed to start recording');
      reset();
    }
  }, [apiKey, defaultLanguage, setStartRecording, setLiveText, appendLiveText, setAudioLevel, setError, setDuration, reset]);

  const stopRecording = useCallback(async () => {
    // Stop timer
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
      durationIntervalRef.current = null;
    }

    // Stop services
    audioService.stopRecording();
    transcriptionService.disconnect();

    // Get final state before resetting
    const finalText = useRecordingStore.getState().liveText;
    const finalDuration = useRecordingStore.getState().duration;
    const finalLanguage = useRecordingStore.getState().language;

    setStopRecording();

    // Save transcript if there's content
    if (finalText.trim()) {
      const title = finalText.slice(0, 50).trim() + (finalText.length > 50 ? '...' : '');
      const transcript = await addTranscript({
        title,
        text: finalText,
        language: finalLanguage,
        duration: finalDuration,
      });
      return transcript;
    }

    return null;
  }, [setStopRecording, addTranscript]);

  const pauseRecording = useCallback(() => {
    audioService.pauseRecording();
    setPauseRecording();
    pausedDurationRef.current = Date.now();
  }, [setPauseRecording]);

  const resumeRecording = useCallback(() => {
    audioService.resumeRecording();
    setResumeRecording();
    // Adjust for paused time
    const pausedTime = Date.now() - pausedDurationRef.current;
    startTimeRef.current += pausedTime;
    pausedDurationRef.current = 0;
  }, [setResumeRecording]);

  const cancelRecording = useCallback(() => {
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
      durationIntervalRef.current = null;
    }
    audioService.stopRecording();
    transcriptionService.disconnect();
    reset();
  }, [reset]);

  return {
    // State
    isRecording,
    isPaused,
    duration,
    liveText,
    audioLevel,
    language,
    error,
    // Actions
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    cancelRecording,
  };
}

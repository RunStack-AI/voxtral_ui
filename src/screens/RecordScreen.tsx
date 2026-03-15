import { useNavigate } from 'react-router-dom';
import { ArrowLeft, X } from 'lucide-react';
import { useRecording } from '@/hooks/useRecording';
import { useSettingsStore } from '@/stores/settings.store';
import { RecordButton } from '@/components/RecordButton';
import { WaveformViz } from '@/components/WaveformViz';
import { LiveTranscript } from '@/components/LiveTranscript';
import { LanguagePicker } from '@/components/LanguagePicker';
import { formatDuration } from '@/utils/date.utils';
import { cn } from '@/utils/cn';

export function RecordScreen() {
  const navigate = useNavigate();
  const { language, setLanguage, apiKey } = useSettingsStore();
  const {
    isRecording,
    isPaused,
    duration,
    liveText,
    audioLevel,
    error,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    cancelRecording,
  } = useRecording();

  const handleStart = async () => {
    await startRecording(language);
  };

  const handleStop = async () => {
    const transcript = await stopRecording();
    if (transcript) {
      navigate(`/transcript/${transcript.id}`);
    } else {
      navigate('/');
    }
  };

  const handleCancel = () => {
    if (isRecording && liveText.trim()) {
      if (confirm('Discard this recording?')) {
        cancelRecording();
        navigate('/');
      }
    } else {
      cancelRecording();
      navigate('/');
    }
  };

  // Show API key warning
  if (!apiKey) {
    return (
      <div className="flex flex-col h-full bg-bg-primary">
        <header className="flex items-center px-4 py-4 border-b border-bg-secondary">
          <button
            onClick={() => navigate('/')}
            className="p-2 -ml-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-colors"
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="ml-2 text-lg font-semibold text-text-primary">Record</h1>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-recording/10 flex items-center justify-center mb-4">
            <X className="w-8 h-8 text-recording" />
          </div>
          <h2 className="text-xl font-semibold text-text-primary mb-2">API Key Required</h2>
          <p className="text-text-secondary mb-6">
            Please add your Mistral API key in Settings to use voice transcription.
          </p>
          <button
            onClick={() => navigate('/settings')}
            className="px-6 py-2.5 bg-accent text-white rounded-lg font-medium hover:bg-accent-dark transition-colors"
          >
            Go to Settings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-bg-primary">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-4 border-b border-bg-secondary">
        <button
          onClick={handleCancel}
          className="p-2 -ml-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-colors"
        >
          {isRecording ? <X size={24} /> : <ArrowLeft size={24} />}
        </button>

        {/* Language picker - disabled while recording */}
        <LanguagePicker
          value={language}
          onChange={setLanguage}
          disabled={isRecording}
        />
      </header>

      {/* Error display */}
      {error && (
        <div className="mx-4 mt-4 p-3 bg-recording/10 border border-recording/20 rounded-lg text-recording text-sm">
          {error}
        </div>
      )}

      {/* Live transcript */}
      <div className="flex-1 overflow-hidden p-4">
        <LiveTranscript
          text={liveText}
          isRecording={isRecording}
          className="h-full"
        />
      </div>

      {/* Recording controls */}
      <div className="px-4 py-6 border-t border-bg-secondary">
        {/* Waveform */}
        <WaveformViz
          audioLevel={audioLevel}
          isRecording={isRecording}
          isPaused={isPaused}
          className="mb-4"
        />

        {/* Duration */}
        <div className="text-center mb-6">
          <span
            className={cn(
              'text-3xl font-mono font-medium',
              isRecording && !isPaused ? 'text-recording' : 'text-text-primary'
            )}
          >
            {formatDuration(duration)}
          </span>
          {isPaused && (
            <span className="ml-2 text-sm text-text-secondary">Paused</span>
          )}
        </div>

        {/* Record button */}
        <div className="flex justify-center">
          <RecordButton
            isRecording={isRecording}
            isPaused={isPaused}
            onStart={handleStart}
            onStop={handleStop}
            onPause={pauseRecording}
            onResume={resumeRecording}
          />
        </div>
      </div>
    </div>
  );
}

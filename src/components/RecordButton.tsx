import { Mic, Square, Pause, Play } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface RecordButtonProps {
  isRecording: boolean;
  isPaused: boolean;
  onStart: () => void;
  onStop: () => void;
  onPause: () => void;
  onResume: () => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function RecordButton({
  isRecording,
  isPaused,
  onStart,
  onStop,
  onPause,
  onResume,
  disabled,
  size = 'lg',
}: RecordButtonProps) {
  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-16 h-16',
    lg: 'w-20 h-20',
  };

  const iconSizes = {
    sm: 20,
    md: 24,
    lg: 32,
  };

  if (!isRecording) {
    // Start recording button
    return (
      <button
        onClick={onStart}
        disabled={disabled}
        className={cn(
          sizeClasses[size],
          'rounded-full bg-accent text-white',
          'flex items-center justify-center',
          'shadow-lg shadow-accent/30',
          'hover:bg-accent-dark hover:scale-105',
          'active:scale-95',
          'transition-all duration-200',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          'focus:outline-none focus-visible:ring-4 focus-visible:ring-accent/50'
        )}
        aria-label="Start recording"
      >
        <Mic size={iconSizes[size]} />
      </button>
    );
  }

  // Recording controls
  return (
    <div className="flex items-center gap-4">
      {/* Pause/Resume button */}
      <button
        onClick={isPaused ? onResume : onPause}
        className={cn(
          'w-12 h-12 rounded-full',
          'bg-bg-secondary text-text-primary',
          'flex items-center justify-center',
          'hover:bg-opacity-80',
          'active:scale-95',
          'transition-all duration-200',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent'
        )}
        aria-label={isPaused ? 'Resume recording' : 'Pause recording'}
      >
        {isPaused ? <Play size={20} /> : <Pause size={20} />}
      </button>

      {/* Stop button */}
      <button
        onClick={onStop}
        className={cn(
          sizeClasses[size],
          'rounded-full bg-recording text-white',
          'flex items-center justify-center',
          'shadow-lg shadow-recording/30',
          'hover:bg-red-600 hover:scale-105',
          'active:scale-95',
          'transition-all duration-200',
          'focus:outline-none focus-visible:ring-4 focus-visible:ring-recording/50',
          !isPaused && 'animate-pulse-recording'
        )}
        aria-label="Stop recording"
      >
        <Square size={iconSizes[size]} fill="currentColor" />
      </button>
    </div>
  );
}

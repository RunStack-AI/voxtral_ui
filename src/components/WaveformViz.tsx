import { useEffect, useRef } from 'react';
import { cn } from '@/utils/cn';

export interface WaveformVizProps {
  audioLevel: number; // 0-1
  isRecording: boolean;
  isPaused: boolean;
  className?: string;
}

const BAR_COUNT = 20;
const MIN_HEIGHT = 4;
const MAX_HEIGHT = 48;

export function WaveformViz({
  audioLevel,
  isRecording,
  isPaused,
  className,
}: WaveformVizProps) {
  const barsRef = useRef<number[]>(Array(BAR_COUNT).fill(MIN_HEIGHT));

  useEffect(() => {
    if (!isRecording || isPaused) {
      barsRef.current = Array(BAR_COUNT).fill(MIN_HEIGHT);
      return;
    }

    // Update bars with audio level + randomness for visual interest
    const targetHeight = MIN_HEIGHT + audioLevel * (MAX_HEIGHT - MIN_HEIGHT);
    barsRef.current = barsRef.current.map(() => {
      const variation = (Math.random() - 0.5) * 0.4;
      return Math.max(
        MIN_HEIGHT,
        Math.min(MAX_HEIGHT, targetHeight * (1 + variation))
      );
    });
  }, [audioLevel, isRecording, isPaused]);

  return (
    <div
      className={cn(
        'flex items-center justify-center gap-1 h-16',
        className
      )}
    >
      {barsRef.current.map((height, i) => (
        <div
          key={i}
          className={cn(
            'w-1 rounded-full transition-all duration-75',
            isRecording && !isPaused ? 'bg-accent' : 'bg-text-secondary/30'
          )}
          style={{
            height: `${isRecording && !isPaused ? height : MIN_HEIGHT}px`,
          }}
        />
      ))}
    </div>
  );
}

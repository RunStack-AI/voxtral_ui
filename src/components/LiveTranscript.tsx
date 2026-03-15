import { useEffect, useRef } from 'react';
import { cn } from '@/utils/cn';

export interface LiveTranscriptProps {
  text: string;
  isRecording: boolean;
  className?: string;
}

export function LiveTranscript({
  text,
  isRecording,
  className,
}: LiveTranscriptProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldAutoScroll = useRef(true);

  // Auto-scroll to bottom when new text arrives
  useEffect(() => {
    if (shouldAutoScroll.current && containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [text]);

  // Track if user has scrolled up
  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;
    shouldAutoScroll.current = isAtBottom;
  };

  if (!text && !isRecording) {
    return (
      <div className={cn('flex items-center justify-center text-text-secondary', className)}>
        <p>Tap the microphone to start recording</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className={cn(
        'overflow-y-auto',
        'text-lg leading-relaxed text-text-primary',
        className
      )}
    >
      {text || (
        <span className="text-text-secondary animate-pulse">
          Listening...
        </span>
      )}
      {isRecording && text && (
        <span className="inline-block w-0.5 h-5 bg-accent ml-0.5 animate-pulse" />
      )}
    </div>
  );
}

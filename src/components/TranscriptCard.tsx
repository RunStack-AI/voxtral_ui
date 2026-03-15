import { Trash2 } from 'lucide-react';
import type { Transcript } from '@/types';
import { formatDuration, formatRelativeTime } from '@/utils/date.utils';
import { Card } from './ui/Card';
import { cn } from '@/utils/cn';

export interface TranscriptCardProps {
  transcript: Transcript;
  onClick: () => void;
  onDelete?: () => void;
}

export function TranscriptCard({
  transcript,
  onClick,
  onDelete,
}: TranscriptCardProps) {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete?.();
  };

  return (
    <Card
      variant="interactive"
      onClick={onClick}
      className="group relative"
    >
      <div className="pr-10">
        <h3 className="font-medium text-text-primary line-clamp-1">
          {transcript.title || 'Untitled'}
        </h3>
        <p className="mt-1 text-sm text-text-secondary line-clamp-2">
          {transcript.text.slice(0, 150) || 'No content'}
        </p>
        <div className="mt-2 flex items-center gap-3 text-xs text-text-secondary">
          <span>{formatRelativeTime(transcript.createdAt)}</span>
          <span>•</span>
          <span>{formatDuration(transcript.duration)}</span>
          <span>•</span>
          <span className="uppercase">{transcript.language}</span>
        </div>
      </div>

      {/* Delete button */}
      {onDelete && (
        <button
          onClick={handleDelete}
          className={cn(
            'absolute right-3 top-1/2 -translate-y-1/2',
            'p-2 rounded-lg',
            'text-text-secondary hover:text-recording hover:bg-recording/10',
            'opacity-0 group-hover:opacity-100',
            'transition-all duration-200',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-recording'
          )}
          aria-label="Delete transcript"
        >
          <Trash2 size={18} />
        </button>
      )}
    </Card>
  );
}

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Copy, Share2, Trash2, Check, Edit2 } from 'lucide-react';
import { useTranscripts } from '@/hooks/useTranscripts';
import { formatDate, formatDuration } from '@/utils/date.utils';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';

export function DetailScreen() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { transcripts, updateTranscript, deleteTranscript, setCurrentTranscript } = useTranscripts();

  const transcript = transcripts.find((t) => t.id === id);
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState('');
  const [editedTitle, setEditedTitle] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (transcript) {
      setEditedText(transcript.text);
      setEditedTitle(transcript.title);
      setCurrentTranscript(transcript);
    }
  }, [transcript, setCurrentTranscript]);

  if (!transcript) {
    return (
      <div className="flex flex-col h-full bg-bg-primary">
        <header className="flex items-center px-4 py-4 border-b border-bg-secondary">
          <button
            onClick={() => navigate('/')}
            className="p-2 -ml-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-colors"
          >
            <ArrowLeft size={24} />
          </button>
        </header>
        <div className="flex-1 flex items-center justify-center">
          <p className="text-text-secondary">Transcript not found</p>
        </div>
      </div>
    );
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(transcript.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: transcript.title,
        text: transcript.text,
      });
    } else {
      handleCopy();
    }
  };

  const handleDelete = async () => {
    if (confirm('Delete this transcript?')) {
      await deleteTranscript(transcript.id);
      navigate('/');
    }
  };

  const handleSaveEdit = async () => {
    await updateTranscript(transcript.id, {
      title: editedTitle,
      text: editedText,
    });
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditedText(transcript.text);
    setEditedTitle(transcript.title);
    setIsEditing(false);
  };

  return (
    <div className="flex flex-col h-full bg-bg-primary">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-4 border-b border-bg-secondary">
        <div className="flex items-center">
          <button
            onClick={() => navigate('/')}
            className="p-2 -ml-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-colors"
          >
            <ArrowLeft size={24} />
          </button>
          {isEditing ? (
            <input
              type="text"
              value={editedTitle}
              onChange={(e) => setEditedTitle(e.target.value)}
              className="ml-2 text-lg font-semibold bg-transparent border-b border-accent focus:outline-none text-text-primary"
            />
          ) : (
            <h1 className="ml-2 text-lg font-semibold text-text-primary line-clamp-1">
              {transcript.title}
            </h1>
          )}
        </div>

        {isEditing ? (
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={handleCancelEdit}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSaveEdit}>
              Save
            </Button>
          </div>
        ) : (
          <button
            onClick={() => setIsEditing(true)}
            className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-colors"
          >
            <Edit2 size={20} />
          </button>
        )}
      </header>

      {/* Metadata */}
      <div className="px-4 py-3 border-b border-bg-secondary">
        <div className="flex items-center gap-4 text-sm text-text-secondary">
          <span>{formatDate(transcript.createdAt)}</span>
          <span>•</span>
          <span>{formatDuration(transcript.duration)}</span>
          <span>•</span>
          <span className="uppercase">{transcript.language}</span>
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 overflow-y-auto p-4">
        {isEditing ? (
          <textarea
            value={editedText}
            onChange={(e) => setEditedText(e.target.value)}
            className={cn(
              'w-full h-full min-h-[200px] p-4 rounded-lg',
              'bg-bg-secondary text-text-primary',
              'text-lg leading-relaxed',
              'focus:outline-none focus:ring-2 focus:ring-accent',
              'resize-none'
            )}
          />
        ) : (
          <p className="text-lg leading-relaxed text-text-primary whitespace-pre-wrap">
            {transcript.text}
          </p>
        )}
      </main>

      {/* Actions */}
      {!isEditing && (
        <div className="flex items-center justify-around px-4 py-4 border-t border-bg-secondary">
          <button
            onClick={handleCopy}
            className="flex flex-col items-center gap-1 p-3 rounded-lg text-text-secondary hover:text-accent hover:bg-accent/10 transition-colors"
          >
            {copied ? <Check size={24} className="text-success" /> : <Copy size={24} />}
            <span className="text-xs">{copied ? 'Copied!' : 'Copy'}</span>
          </button>

          <button
            onClick={handleShare}
            className="flex flex-col items-center gap-1 p-3 rounded-lg text-text-secondary hover:text-accent hover:bg-accent/10 transition-colors"
          >
            <Share2 size={24} />
            <span className="text-xs">Share</span>
          </button>

          <button
            onClick={handleDelete}
            className="flex flex-col items-center gap-1 p-3 rounded-lg text-text-secondary hover:text-recording hover:bg-recording/10 transition-colors"
          >
            <Trash2 size={24} />
            <span className="text-xs">Delete</span>
          </button>
        </div>
      )}
    </div>
  );
}

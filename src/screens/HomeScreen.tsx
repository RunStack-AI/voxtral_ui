import { useNavigate } from 'react-router-dom';
import { Mic, Settings, Search } from 'lucide-react';
import { useTranscripts } from '@/hooks/useTranscripts';
import { TranscriptCard } from '@/components/TranscriptCard';
import { EmptyState } from '@/components/EmptyState';
import { Input } from '@/components/ui/Input';
import { cn } from '@/utils/cn';

export function HomeScreen() {
  const navigate = useNavigate();
  const {
    filteredTranscripts,
    isLoading,
    searchQuery,
    setSearchQuery,
    deleteTranscript,
    setCurrentTranscript,
  } = useTranscripts();

  const handleTranscriptClick = (transcript: typeof filteredTranscripts[0]) => {
    setCurrentTranscript(transcript);
    navigate(`/transcript/${transcript.id}`);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this transcript?')) {
      await deleteTranscript(id);
    }
  };

  return (
    <div className="flex flex-col h-full bg-bg-primary">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-4 border-b border-bg-secondary">
        <h1 className="text-2xl font-bold text-text-primary">Voxtral</h1>
        <button
          onClick={() => navigate('/settings')}
          className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-colors"
          aria-label="Settings"
        >
          <Settings size={24} />
        </button>
      </header>

      {/* Search */}
      <div className="px-4 py-3">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
          />
          <Input
            type="search"
            placeholder="Search transcripts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 overflow-y-auto px-4 pb-24">
        {isLoading ? (
          <div className="flex items-center justify-center h-40">
            <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full" />
          </div>
        ) : filteredTranscripts.length === 0 ? (
          searchQuery ? (
            <EmptyState
              title="No results"
              description={`No transcripts match "${searchQuery}"`}
            />
          ) : (
            <EmptyState
              title="No transcripts yet"
              description="Start recording to create your first transcript"
              action={{
                label: 'Start Recording',
                onClick: () => navigate('/record'),
              }}
            />
          )
        ) : (
          <div className="space-y-3">
            {filteredTranscripts.map((transcript) => (
              <TranscriptCard
                key={transcript.id}
                transcript={transcript}
                onClick={() => handleTranscriptClick(transcript)}
                onDelete={() => handleDelete(transcript.id)}
              />
            ))}
          </div>
        )}
      </main>

      {/* FAB */}
      <button
        onClick={() => navigate('/record')}
        className={cn(
          'fixed bottom-6 right-6',
          'w-16 h-16 rounded-full',
          'bg-accent text-white',
          'flex items-center justify-center',
          'shadow-lg shadow-accent/30',
          'hover:bg-accent-dark hover:scale-105',
          'active:scale-95',
          'transition-all duration-200',
          'focus:outline-none focus-visible:ring-4 focus-visible:ring-accent/50'
        )}
        aria-label="Start new recording"
      >
        <Mic size={28} />
      </button>
    </div>
  );
}

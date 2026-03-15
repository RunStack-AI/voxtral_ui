import Dexie, { type Table } from 'dexie';
import type { Transcript } from '@/types';
import { generateId } from '@/utils/id.utils';

class VoxtralDatabase extends Dexie {
  transcripts!: Table<Transcript, string>;

  constructor() {
    super('VoxtralDB');
    this.version(1).stores({
      transcripts: 'id, createdAt, language',
    });
  }
}

const db = new VoxtralDatabase();

export const storageService = {
  /**
   * Save a new transcript
   */
  async saveTranscript(
    data: Omit<Transcript, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Transcript> {
    const transcript: Transcript = {
      ...data,
      id: generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await db.transcripts.add(transcript);
    return transcript;
  },

  /**
   * Get all transcripts, sorted by creation date (newest first)
   */
  async getTranscripts(): Promise<Transcript[]> {
    return db.transcripts.orderBy('createdAt').reverse().toArray();
  },

  /**
   * Get a single transcript by ID
   */
  async getTranscript(id: string): Promise<Transcript | undefined> {
    return db.transcripts.get(id);
  },

  /**
   * Update a transcript
   */
  async updateTranscript(
    id: string,
    updates: Partial<Transcript>
  ): Promise<void> {
    await db.transcripts.update(id, {
      ...updates,
      updatedAt: new Date(),
    });
  },

  /**
   * Delete a transcript
   */
  async deleteTranscript(id: string): Promise<void> {
    await db.transcripts.delete(id);
  },

  /**
   * Search transcripts by text content
   */
  async searchTranscripts(query: string): Promise<Transcript[]> {
    const lowerQuery = query.toLowerCase();
    return db.transcripts
      .filter(
        (t) =>
          t.title.toLowerCase().includes(lowerQuery) ||
          t.text.toLowerCase().includes(lowerQuery)
      )
      .toArray();
  },

  /**
   * Get transcript count
   */
  async getCount(): Promise<number> {
    return db.transcripts.count();
  },

  /**
   * Clear all transcripts (use with caution)
   */
  async clearAll(): Promise<void> {
    await db.transcripts.clear();
  },
};

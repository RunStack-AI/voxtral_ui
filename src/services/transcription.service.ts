import type { VoxtralConfig, VoxtralMessage } from '@/types';

const VOXTRAL_WS_URL = 'wss://api.mistral.ai/v1/audio/transcriptions/realtime';
const MODEL = 'voxtral-mini-transcribe-realtime-2602';

export type TranscriptionCallback = (text: string, isFinal: boolean) => void;
export type ErrorCallback = (error: string) => void;
export type ConnectionCallback = () => void;

interface TranscriptionServiceConfig {
  apiKey: string;
  language?: string;
  sampleRate?: number;
  onTranscript: TranscriptionCallback;
  onError: ErrorCallback;
  onConnect?: ConnectionCallback;
  onDisconnect?: ConnectionCallback;
}

class TranscriptionService {
  private ws: WebSocket | null = null;
  private config: TranscriptionServiceConfig | null = null;
  private isConnected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 3;

  /**
   * Connect to Voxtral realtime API
   */
  async connect(config: TranscriptionServiceConfig): Promise<void> {
    this.config = config;
    this.reconnectAttempts = 0;

    return new Promise((resolve, reject) => {
      try {
        // Create WebSocket with auth header
        this.ws = new WebSocket(VOXTRAL_WS_URL, [
          'realtime',
          `bearer.${config.apiKey}`,
        ]);

        this.ws.onopen = () => {
          this.isConnected = true;
          this.reconnectAttempts = 0;

          // Send initial config
          const configMessage: VoxtralConfig = {
            type: 'config',
            model: MODEL,
            audio_format: {
              encoding: 'pcm_s16le',
              sample_rate: config.sampleRate || 16000,
            },
            language: config.language,
            target_streaming_delay_ms: 500,
          };
          this.ws!.send(JSON.stringify(configMessage));

          config.onConnect?.();
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data) as VoxtralMessage;
            this.handleMessage(data);
          } catch (error) {
            console.error('Failed to parse WebSocket message:', error);
          }
        };

        this.ws.onerror = (event) => {
          console.error('WebSocket error:', event);
          config.onError('Connection error');
          reject(new Error('WebSocket connection failed'));
        };

        this.ws.onclose = (event) => {
          this.isConnected = false;
          config.onDisconnect?.();

          // Attempt reconnection if not intentionally closed
          if (event.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            console.log(`Reconnecting... (attempt ${this.reconnectAttempts})`);
            setTimeout(() => this.connect(config), 1000 * this.reconnectAttempts);
          }
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Handle incoming WebSocket messages
   */
  private handleMessage(data: VoxtralMessage): void {
    if (!this.config) return;

    switch (data.type) {
      case 'transcript_delta':
        this.config.onTranscript(data.text, false);
        break;
      case 'transcript_final':
        this.config.onTranscript(data.text, true);
        break;
      case 'error':
        this.config.onError(data.message);
        break;
    }
  }

  /**
   * Send audio chunk to Voxtral
   */
  sendAudioChunk(pcmData: ArrayBuffer): void {
    if (this.ws && this.isConnected && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(pcmData);
    }
  }

  /**
   * Disconnect from Voxtral
   */
  disconnect(): void {
    if (this.ws) {
      // Send end message
      if (this.isConnected && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'end' }));
      }
      this.ws.close(1000, 'User disconnected');
      this.ws = null;
      this.isConnected = false;
    }
    this.config = null;
  }

  /**
   * Check if connected
   */
  getIsConnected(): boolean {
    return this.isConnected;
  }
}

export const transcriptionService = new TranscriptionService();

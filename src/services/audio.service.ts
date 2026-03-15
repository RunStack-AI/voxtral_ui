const SAMPLE_RATE = 16000; // 16kHz for Voxtral
const BUFFER_SIZE = 4096;

export type AudioChunkCallback = (pcmData: ArrayBuffer) => void;
export type AudioLevelCallback = (level: number) => void;

interface AudioServiceConfig {
  onAudioChunk: AudioChunkCallback;
  onAudioLevel?: AudioLevelCallback;
  sampleRate?: number;
}

class AudioService {
  private audioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private analyserNode: AnalyserNode | null = null;
  private config: AudioServiceConfig | null = null;
  private isRecording = false;
  private isPaused = false;
  private levelAnimationFrame: number | null = null;

  /**
   * Start recording from microphone
   */
  async startRecording(config: AudioServiceConfig): Promise<void> {
    this.config = config;
    const targetSampleRate = config.sampleRate || SAMPLE_RATE;

    try {
      // Request microphone access
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: targetSampleRate,
        },
      });

      // Create audio context
      this.audioContext = new AudioContext({ sampleRate: targetSampleRate });

      // Load AudioWorklet processor
      await this.audioContext.audioWorklet.addModule(
        new URL('../workers/pcm-processor.js', import.meta.url)
      );

      // Create source from microphone
      this.sourceNode = this.audioContext.createMediaStreamSource(this.mediaStream);

      // Create analyser for audio level visualization
      this.analyserNode = this.audioContext.createAnalyser();
      this.analyserNode.fftSize = 256;
      this.sourceNode.connect(this.analyserNode);

      // Create AudioWorklet node for PCM conversion
      this.workletNode = new AudioWorkletNode(this.audioContext, 'pcm-processor', {
        processorOptions: {
          bufferSize: BUFFER_SIZE,
        },
      });

      // Handle PCM data from worklet
      this.workletNode.port.onmessage = (event) => {
        if (!this.isPaused && this.config?.onAudioChunk) {
          this.config.onAudioChunk(event.data);
        }
      };

      // Connect the audio graph
      this.sourceNode.connect(this.workletNode);
      this.workletNode.connect(this.audioContext.destination);

      this.isRecording = true;
      this.isPaused = false;

      // Start audio level monitoring
      this.startLevelMonitoring();
    } catch (error) {
      this.cleanup();
      throw error;
    }
  }

  /**
   * Stop recording
   */
  stopRecording(): void {
    this.isRecording = false;
    this.isPaused = false;
    this.cleanup();
  }

  /**
   * Pause recording (stops sending audio but keeps stream alive)
   */
  pauseRecording(): void {
    this.isPaused = true;
  }

  /**
   * Resume recording
   */
  resumeRecording(): void {
    this.isPaused = false;
  }

  /**
   * Get current recording state
   */
  getIsRecording(): boolean {
    return this.isRecording;
  }

  /**
   * Get current pause state
   */
  getIsPaused(): boolean {
    return this.isPaused;
  }

  /**
   * Start monitoring audio levels for visualization
   */
  private startLevelMonitoring(): void {
    if (!this.analyserNode || !this.config?.onAudioLevel) return;

    const dataArray = new Uint8Array(this.analyserNode.frequencyBinCount);

    const updateLevel = () => {
      if (!this.isRecording || !this.analyserNode) {
        this.levelAnimationFrame = null;
        return;
      }

      this.analyserNode.getByteFrequencyData(dataArray);

      // Calculate average level (0-1)
      const sum = dataArray.reduce((a, b) => a + b, 0);
      const average = sum / dataArray.length / 255;

      this.config?.onAudioLevel?.(average);

      this.levelAnimationFrame = requestAnimationFrame(updateLevel);
    };

    updateLevel();
  }

  /**
   * Cleanup all audio resources
   */
  private cleanup(): void {
    if (this.levelAnimationFrame) {
      cancelAnimationFrame(this.levelAnimationFrame);
      this.levelAnimationFrame = null;
    }

    if (this.workletNode) {
      this.workletNode.disconnect();
      this.workletNode = null;
    }

    if (this.analyserNode) {
      this.analyserNode.disconnect();
      this.analyserNode = null;
    }

    if (this.sourceNode) {
      this.sourceNode.disconnect();
      this.sourceNode = null;
    }

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }

    this.config = null;
  }

  /**
   * Check if microphone permission is granted
   */
  async checkMicrophonePermission(): Promise<PermissionState> {
    try {
      const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
      return result.state;
    } catch {
      // Permissions API not supported, try requesting access
      return 'prompt';
    }
  }
}

export const audioService = new AudioService();

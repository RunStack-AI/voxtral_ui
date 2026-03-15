/**
 * AudioWorklet processor for converting Float32 audio to PCM Int16
 * Runs in a separate thread for better performance
 */
class PCMProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    this.bufferSize = options.processorOptions?.bufferSize || 4096;
    this.buffer = new Float32Array(this.bufferSize);
    this.bufferIndex = 0;
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0]) {
      return true;
    }

    const channelData = input[0]; // Mono channel

    // Accumulate samples into buffer
    for (let i = 0; i < channelData.length; i++) {
      this.buffer[this.bufferIndex++] = channelData[i];

      // When buffer is full, convert and send
      if (this.bufferIndex >= this.bufferSize) {
        const pcm = this.convertToPCM(this.buffer);
        this.port.postMessage(pcm, [pcm]);
        this.bufferIndex = 0;
      }
    }

    return true; // Keep processor alive
  }

  /**
   * Convert Float32 [-1, 1] to PCM Int16 [-32768, 32767]
   */
  convertToPCM(floatData) {
    const pcm = new Int16Array(floatData.length);
    for (let i = 0; i < floatData.length; i++) {
      // Clamp to [-1, 1]
      const s = Math.max(-1, Math.min(1, floatData[i]));
      // Convert to Int16
      pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    return pcm.buffer;
  }
}

registerProcessor('pcm-processor', PCMProcessor);

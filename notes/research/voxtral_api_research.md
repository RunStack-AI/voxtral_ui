# Voxtral API Research

**Date**: 2026-03-13  
**Status**: Complete  
**Purpose**: Research Mistral's Voxtral for building a mobile transcription PWA

---

## Executive Summary

Voxtral is Mistral AI's new audio transcription suite, offering both offline (batch) and realtime transcription. It's competitively priced at **$0.001/minute** (less than half of OpenAI Whisper) and provides state-of-the-art accuracy.

### Key Decision Points for Mobile App

| Factor | Offline API | Realtime API |
|--------|-------------|-------------|
| **Latency** | Batch processing | **Sub-200ms** |
| **Use Case** | File upload, post-processing | **Live transcription** |
| **Protocol** | REST/SSE | **WebSocket** |
| **Best For** | Recorded audio | **Voice memos, live capture** |

**Recommendation**: Use **Realtime API** for live transcription experience on mobile.

---

## Model Options

### 1. Voxtral Mini Transcribe V2 (Offline)
- **Model ID**: `voxtral-mini-latest` / `voxtral-mini-2602`
- **Max Audio Length**: Up to 3 hours
- **Features**:
  - Speaker diarization ✅
  - Word-level timestamps ✅
  - Segment timestamps ✅
  - Context biasing (up to 100 words/phrases)
  - Language detection (13 languages)

### 2. Voxtral Mini Transcribe Realtime
- **Model ID**: `voxtral-mini-transcribe-realtime-2602`
- **Latency**: Sub-200ms (configurable via `target_streaming_delay_ms`)
- **Features**:
  - Live streaming transcription
  - Dual-delay mode (fast + accurate streams)
  - Edge-capable (4B parameters)
  - Apache 2.0 license (open weights available)
- **Limitations**: No diarization support

### 3. Voxtral Small (24B) - Chat with Audio
- **Model ID**: `voxtral-small-latest`
- **Use Case**: Audio understanding, Q&A about audio
- **Context**: 32k tokens (~30-40 min audio)

---

## API Details

### Base URL
```
https://api.mistral.ai
```

### Authentication
```
Authorization: Bearer YOUR_MISTRAL_API_KEY
```

### Endpoints

#### Offline Transcription
```
POST /v1/audio/transcriptions
```

#### Realtime Transcription (WebSocket)
```
wss://api.mistral.ai
```

---

## Audio Format Requirements

### Realtime API
| Property | Value |
|----------|-------|
| **Encoding** | `pcm_s16le` (PCM signed 16-bit little-endian) |
| **Sample Rates** | 8000, 16000, 22050, 44100, 48000 Hz |
| **Default** | 16000 Hz |
| **Channels** | Mono |

### Offline API
- Supports common formats: MP3, WAV, etc.
- Max length: 3 hours

---

## Supported Languages (13)

1. English
2. Chinese
3. Hindi
4. Spanish
5. Arabic
6. French
7. Portuguese
8. Russian
9. German
10. Japanese
11. Korean
12. Italian
13. Dutch

---

## TypeScript/JavaScript SDK

### Package
```bash
npm add @mistralai/mistralai
```

### Audio Methods Available
```typescript
// Offline transcription
mistral.audio.transcriptions.complete(options)
mistral.audio.transcriptions.stream(options)  // SSE streaming

// Standalone functions (tree-shakeable)
audioTranscriptionsComplete(options)
audioTranscriptionsStream(options)
```

### Basic Usage
```typescript
import { Mistral } from "@mistralai/mistralai";

const mistral = new Mistral({
  apiKey: process.env.MISTRAL_API_KEY,
});

// File upload for transcription
const result = await mistral.files.upload({
  file: audioBlob,
});

// Transcription
const transcription = await mistral.audio.transcriptions.complete({
  model: "voxtral-mini-latest",
  file: { content: audioFile, file_name: "audio.mp3" },
  // Optional:
  // language: "en",
  // timestamp_granularities: ["segment"], // or "word"
  // diarize: true,
  // context_bias: "specific,words,to,boost"
});
```

### Realtime (Python SDK has full support)
```python
# Python example - JS SDK may need raw WebSocket
async for event in client.audio.realtime.transcribe_stream(
    audio_stream=audio_stream,
    model="voxtral-mini-transcribe-realtime-2602",
    audio_format=AudioFormat(encoding="pcm_s16le", sample_rate=16000),
    target_streaming_delay_ms=1000,  # Optional delay for accuracy
):
    if isinstance(event, TranscriptionStreamTextDelta):
        print(event.text)
```

---

## Mobile App Considerations

### PWA + Capacitor Approach

#### Pros
- Single codebase for iOS/Android/Web
- Access to native audio APIs via Capacitor plugins
- Can use Web Audio API for recording
- Offline-capable with service workers

#### Challenges
- WebSocket handling for realtime
- Audio format conversion (browser records in different formats)
- Background audio recording permissions

### Required Capacitor Plugins
1. **@nicepromise/capacitor-voice-recorder** - Voice recording
2. **@nicepromise/capacitor-audio-recorder** - Alternative
3. **Native WebSocket** - Built into browsers/Capacitor

### Audio Recording Strategy
```javascript
// Web Audio API approach
const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
const mediaRecorder = new MediaRecorder(stream, {
  mimeType: 'audio/webm;codecs=opus'
});

// For realtime: Use AudioWorklet to get PCM chunks
// For offline: Record full audio, convert to supported format
```

### PCM Conversion for Realtime
Browser audio is typically Float32, need to convert to Int16:
```javascript
function floatTo16BitPCM(float32Array) {
  const buffer = new ArrayBuffer(float32Array.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < float32Array.length; i++) {
    const s = Math.max(-1, Math.min(1, float32Array[i]));
    view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }
  return buffer;
}
```

---

## Pricing

| Service | Price |
|---------|-------|
| Voxtral Transcription | **$0.001/minute** |
| OpenAI Whisper | $0.006/minute |
| ElevenLabs Scribe | ~$0.003/minute |

**Voxtral is 6x cheaper than Whisper!**

---

## Architecture Recommendation for Mobile App

```
┌─────────────────────────────────────────────────────────────┐
│                    PWA (Capacitor)                          │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │ Voice       │  │ Audio       │  │ Transcription       │  │
│  │ Recorder    │──│ Processor   │──│ Service             │  │
│  │ (Native)    │  │ (PCM Conv)  │  │ (WebSocket/REST)    │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
│                                              │              │
│                                              ▼              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │              UI (React/Vue/Svelte)                  │    │
│  │  - Live transcript display                          │    │
│  │  - Recording controls                               │    │
│  │  - History/saved transcripts                        │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                  Mistral Voxtral API                        │
│  - Realtime: wss://api.mistral.ai                          │
│  - Offline:  POST /v1/audio/transcriptions                 │
└─────────────────────────────────────────────────────────────┘
```

---

## Next Steps

1. **Design Phase**: Define app features and UX flow
2. **Tech Stack Decision**: React + Capacitor vs other options
3. **Prototype**: Build basic recording + transcription flow
4. **Realtime Integration**: Implement WebSocket connection for live transcription

---

## References

- [Voxtral Announcement](https://mistral.ai/news/voxtral)
- [Audio Transcription Docs](https://docs.mistral.ai/capabilities/audio_transcription)
- [Realtime Transcription Docs](https://docs.mistral.ai/capabilities/audio_transcription/realtime_transcription)
- [Offline Transcription Docs](https://docs.mistral.ai/capabilities/audio_transcription/offline_transcription)
- [TypeScript SDK](https://github.com/mistralai/client-ts)
- [API Reference](https://docs.mistral.ai/api)
- [Hugging Face Models](https://huggingface.co/mistralai/Voxtral-Mini-4B-Realtime-2602)

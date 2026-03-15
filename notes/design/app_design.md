# Voxtral App - Design Document

**Date**: 2026-03-13  
**Status**: In Progress  
**Version**: 1.0

---

## 1. Product Vision

**One-liner**: A beautiful, fast mobile app for real-time voice transcription powered by Mistral's Voxtral API.

**Target Users**:
- Journalists conducting interviews
- Students recording lectures
- Professionals in meetings
- Anyone needing quick voice-to-text

**Core Value Proposition**:
- Lightning-fast realtime transcription (sub-200ms)
- Incredibly affordable ($0.001/min)
- Works offline for recording, syncs when online
- Clean, distraction-free interface

---

## 2. Feature Set

### MVP Features (v1.0)

| Feature | Priority | Description |
|---------|----------|-------------|
| **Live Transcription** | P0 | Real-time voice-to-text as you speak |
| **Recording Controls** | P0 | Start/stop/pause recording |
| **Transcript Display** | P0 | Live updating text with auto-scroll |
| **Save Transcripts** | P0 | Local storage of completed transcripts |
| **Copy/Share** | P1 | Copy text or share to other apps |
| **Language Selection** | P1 | Choose from 13 supported languages |
| **Dark/Light Mode** | P1 | Theme support |

### Future Features (v2.0+)

| Feature | Description |
|---------|-------------|
| **Offline Recording** | Record without internet, transcribe later |
| **Speaker Diarization** | Identify different speakers (offline API) |
| **Audio Playback** | Play back recordings with synced transcript |
| **Search** | Full-text search across transcripts |
| **Folders/Tags** | Organize transcripts |
| **Export** | PDF, TXT, SRT formats |
| **Cloud Sync** | Sync across devices |

---

## 3. User Experience Flow

### 3.1 Main Flow

```mermaid
flowchart TD
    A[App Launch] --> B{Has Transcripts?}
    B -->|Yes| C[Show Transcript List]
    B -->|No| D[Show Empty State + CTA]
    
    C --> E[Tap FAB to Record]
    D --> E
    
    E --> F[Recording Screen]
    F --> G[Live Transcription Display]
    G --> H{User Action}
    
    H -->|Pause| I[Paused State]
    H -->|Stop| J[Save & Review]
    H -->|Cancel| K[Discard Confirmation]
    
    I --> G
    J --> L[Transcript Detail View]
    L --> M[Edit/Copy/Share/Delete]
```

### 3.2 Screen Inventory

1. **Home Screen** (Transcript List)
   - List of saved transcripts
   - Search bar
   - FAB (Floating Action Button) to start recording
   - Empty state for new users

2. **Recording Screen**
   - Large microphone visualization
   - Live waveform/audio level indicator
   - Real-time transcript appearing below
   - Timer showing duration
   - Pause/Stop controls
   - Language indicator

3. **Transcript Detail Screen**
   - Full transcript text (editable)
   - Metadata (date, duration, language)
   - Action buttons: Copy, Share, Delete
   - Audio playback (v2)

4. **Settings Screen**
   - Default language
   - Theme (dark/light/system)
   - Audio quality settings
   - About/Help

---

## 4. UI Design Specifications

### 4.1 Design Principles

1. **Minimal** - Focus on the transcript, hide chrome
2. **Fast** - Instant feedback, no loading spinners
3. **Accessible** - Large touch targets, good contrast
4. **Delightful** - Smooth animations, haptic feedback

### 4.2 Color Palette

```css
/* Light Mode */
--bg-primary: #FFFFFF;
--bg-secondary: #F5F5F5;
--text-primary: #1A1A1A;
--text-secondary: #666666;
--accent: #6366F1;        /* Indigo - matches Mistral brand */
--accent-light: #818CF8;
--recording: #EF4444;     /* Red for recording indicator */
--success: #22C55E;

/* Dark Mode */
--bg-primary: #0F0F0F;
--bg-secondary: #1A1A1A;
--text-primary: #FFFFFF;
--text-secondary: #A0A0A0;
--accent: #818CF8;
--accent-light: #A5B4FC;
```

### 4.3 Typography

```css
--font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;

--text-xs: 0.75rem;    /* 12px - metadata */
--text-sm: 0.875rem;   /* 14px - secondary */
--text-base: 1rem;     /* 16px - body */
--text-lg: 1.125rem;   /* 18px - transcript */
--text-xl: 1.25rem;    /* 20px - headings */
--text-2xl: 1.5rem;    /* 24px - titles */
```

### 4.4 Component Specs

#### Recording Button (FAB)
- Size: 64x64px
- Border radius: 50%
- Background: accent color
- Icon: Microphone (24px)
- Shadow: 0 4px 12px rgba(0,0,0,0.15)
- States: Default, Pressed (scale 0.95), Recording (pulsing red)

#### Transcript Card
- Padding: 16px
- Border radius: 12px
- Background: bg-secondary
- Title: First 50 chars of transcript
- Subtitle: Date + Duration

#### Live Transcript Display
- Font size: 18px (--text-lg)
- Line height: 1.6
- New text animates in with fade
- Auto-scroll with "scroll to bottom" button if user scrolls up

---

## 5. Technical Architecture

### 5.1 Tech Stack Decision

| Layer | Choice | Rationale |
|-------|--------|----------|
| **Framework** | React 18 | Ecosystem, hooks, fast |
| **Build Tool** | Vite | Fast HMR, modern |
| **Styling** | Tailwind CSS | Utility-first, small bundle |
| **State** | Zustand | Simple, no boilerplate |
| **Mobile** | Capacitor | Native APIs, PWA fallback |
| **Storage** | IndexedDB (Dexie) | Large transcript storage |
| **Audio** | Web Audio API + AudioWorklet | PCM processing |

### 5.2 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         PRESENTATION LAYER                          │
├─────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐              │
│  │  HomeScreen  │  │RecordScreen  │  │DetailScreen  │  + Settings  │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘              │
│         │                 │                 │                       │
│         └─────────────────┼─────────────────┘                       │
│                           │                                         │
│  ┌────────────────────────┴────────────────────────┐               │
│  │              COMPONENT LIBRARY                   │               │
│  │  TranscriptCard | RecordButton | WaveformViz    │               │
│  │  LiveTranscript | LanguagePicker | ThemeToggle  │               │
│  └─────────────────────────────────────────────────┘               │
└─────────────────────────────────────────────────────────────────────┘
                                │
┌─────────────────────────────────────────────────────────────────────┐
│                          STATE LAYER (Zustand)                      │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐     │
│  │  recordingStore │  │ transcriptStore │  │  settingsStore  │     │
│  │  - isRecording  │  │  - transcripts  │  │  - language     │     │
│  │  - isPaused     │  │  - current      │  │  - theme        │     │
│  │  - duration     │  │  - search       │  │  - audioQuality │     │
│  │  - liveText     │  │                 │  │                 │     │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘     │
└─────────────────────────────────────────────────────────────────────┘
                                │
┌─────────────────────────────────────────────────────────────────────┐
│                         SERVICE LAYER                               │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                    AudioService                              │   │
│  │  - startRecording()    - Uses MediaRecorder + AudioWorklet   │   │
│  │  - stopRecording()     - Converts Float32 → PCM Int16        │   │
│  │  - pauseRecording()    - Streams chunks to TranscriptionSvc  │   │
│  │  - getAudioLevel()     - Provides waveform data              │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                 TranscriptionService                         │   │
│  │  - connectRealtime()   - WebSocket to Mistral                │   │
│  │  - sendAudioChunk()    - Streams PCM data                    │   │
│  │  - onTranscript()      - Receives text deltas                │   │
│  │  - disconnect()        - Clean shutdown                      │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                   StorageService (Dexie)                     │   │
│  │  - saveTranscript()    - IndexedDB persistence               │   │
│  │  - getTranscripts()    - List with pagination                │   │
│  │  - deleteTranscript()  - Remove by ID                        │   │
│  │  - searchTranscripts() - Full-text search                    │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                                │
┌─────────────────────────────────────────────────────────────────────┐
│                        PLATFORM LAYER                               │
├─────────────────────────────────────────────────────────────────────┤
│  ┌───────────────────┐  ┌───────────────────┐                      │
│  │   Web APIs        │  │   Capacitor       │                      │
│  │   - MediaDevices  │  │   - Haptics       │                      │
│  │   - AudioWorklet  │  │   - StatusBar     │                      │
│  │   - IndexedDB     │  │   - Keyboard      │                      │
│  │   - WebSocket     │  │   - Share         │                      │
│  └───────────────────┘  └───────────────────┘                      │
└─────────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      MISTRAL VOXTRAL API                            │
│  wss://api.mistral.ai  │  Realtime transcription                   │
│  Model: voxtral-mini-transcribe-realtime-2602                      │
└─────────────────────────────────────────────────────────────────────┘
```

### 5.3 Data Models

```typescript
// Transcript stored in IndexedDB
interface Transcript {
  id: string;              // UUID
  title: string;           // Auto-generated or user-edited
  text: string;            // Full transcript text
  language: string;        // ISO 639-1 code
  duration: number;        // Seconds
  createdAt: Date;
  updatedAt: Date;
  audioBlob?: Blob;        // Optional: stored audio for playback
}

// Recording state
interface RecordingState {
  isRecording: boolean;
  isPaused: boolean;
  duration: number;        // Current duration in seconds
  liveText: string;        // Current transcript text
  audioLevel: number;      // 0-1 for visualization
  language: string;
  error: string | null;
}

// Settings
interface Settings {
  language: string;        // Default language
  theme: 'light' | 'dark' | 'system';
  audioQuality: 'standard' | 'high';  // 16kHz vs 48kHz
  autoSave: boolean;
  hapticFeedback: boolean;
}
```

### 5.4 WebSocket Protocol (Voxtral Realtime)

```typescript
// Connection
const ws = new WebSocket('wss://api.mistral.ai/v1/audio/transcriptions/realtime');

// Initial config message
ws.send(JSON.stringify({
  type: 'config',
  model: 'voxtral-mini-transcribe-realtime-2602',
  audio_format: {
    encoding: 'pcm_s16le',
    sample_rate: 16000
  },
  language: 'en',  // Optional, auto-detect if omitted
  target_streaming_delay_ms: 500  // Balance speed vs accuracy
}));

// Send audio chunks (binary)
ws.send(pcmAudioBuffer);  // ArrayBuffer of PCM data

// Receive transcription events
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  
  switch (data.type) {
    case 'transcript_delta':
      // Incremental text
      appendText(data.text);
      break;
    case 'transcript_final':
      // Final segment
      finalizeSegment(data.text);
      break;
    case 'error':
      handleError(data.message);
      break;
  }
};

// End session
ws.send(JSON.stringify({ type: 'end' }));
```

### 5.5 Audio Processing Pipeline

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│ Microphone  │───▶│ AudioContext│───▶│AudioWorklet │───▶│  WebSocket  │
│ (MediaStream)    │ (48kHz)     │    │ (Downsample │    │  (PCM chunks│
│             │    │             │    │  + PCM conv)│    │   to Mistral│
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
                                             │
                                             ▼
                                      ┌─────────────┐
                                      │  Optional:  │
                                      │  Save raw   │
                                      │  audio blob │
                                      └─────────────┘
```

**AudioWorklet Processor** (runs in separate thread):
```javascript
class PCMProcessor extends AudioWorkletProcessor {
  process(inputs) {
    const input = inputs[0][0]; // Mono channel
    if (input) {
      // Convert Float32 [-1, 1] to Int16 [-32768, 32767]
      const pcm = new Int16Array(input.length);
      for (let i = 0; i < input.length; i++) {
        const s = Math.max(-1, Math.min(1, input[i]));
        pcm[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
      }
      this.port.postMessage(pcm.buffer, [pcm.buffer]);
    }
    return true;
  }
}
```

---

## 6. File Structure

```
voxtral_app/
├── src/
│   ├── main.tsx                 # Entry point
│   ├── App.tsx                  # Root component + routing
│   ├── index.css                # Tailwind imports + globals
│   │
│   ├── components/
│   │   ├── ui/                  # Base UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Input.tsx
│   │   │   └── Modal.tsx
│   │   │
│   │   ├── RecordButton.tsx     # FAB with states
│   │   ├── WaveformViz.tsx      # Audio level visualization
│   │   ├── LiveTranscript.tsx   # Real-time text display
│   │   ├── TranscriptCard.tsx   # List item
│   │   ├── LanguagePicker.tsx   # Language selection
│   │   └── EmptyState.tsx       # No transcripts yet
│   │
│   ├── screens/
│   │   ├── HomeScreen.tsx       # Transcript list
│   │   ├── RecordScreen.tsx     # Recording + live transcript
│   │   ├── DetailScreen.tsx     # View/edit transcript
│   │   └── SettingsScreen.tsx   # App settings
│   │
│   ├── services/
│   │   ├── audio.service.ts     # Audio capture + processing
│   │   ├── transcription.service.ts  # WebSocket to Voxtral
│   │   ├── storage.service.ts   # IndexedDB via Dexie
│   │   └── share.service.ts     # Native share API
│   │
│   ├── stores/
│   │   ├── recording.store.ts   # Recording state
│   │   ├── transcript.store.ts  # Transcripts state
│   │   └── settings.store.ts    # Settings state
│   │
│   ├── hooks/
│   │   ├── useRecording.ts      # Recording logic hook
│   │   ├── useTranscripts.ts    # Transcript CRUD hook
│   │   └── useAudioLevel.ts     # Audio visualization hook
│   │
│   ├── workers/
│   │   └── pcm-processor.js     # AudioWorklet processor
│   │
│   ├── types/
│   │   └── index.ts             # TypeScript interfaces
│   │
│   └── utils/
│       ├── audio.utils.ts       # Audio format helpers
│       ├── date.utils.ts        # Date formatting
│       └── id.utils.ts          # UUID generation
│
├── public/
│   ├── manifest.json            # PWA manifest
│   ├── icons/                   # App icons
│   └── sw.js                    # Service worker
│
├── capacitor/
│   ├── capacitor.config.ts      # Capacitor config
│   ├── android/                 # Android project
│   └── ios/                     # iOS project
│
├── index.html
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
├── package.json
└── README.md
```

---

## 7. Implementation Phases

### Phase 1: Foundation (Week 1)
- [ ] Project setup (Vite + React + Tailwind + Capacitor)
- [ ] Basic routing (Home, Record, Detail, Settings)
- [ ] UI component library (Button, Card, Input)
- [ ] IndexedDB setup with Dexie
- [ ] Settings store

### Phase 2: Audio Capture (Week 2)
- [ ] AudioService with MediaRecorder
- [ ] AudioWorklet for PCM conversion
- [ ] Waveform visualization
- [ ] Recording controls (start/stop/pause)

### Phase 3: Transcription (Week 3)
- [ ] TranscriptionService WebSocket client
- [ ] Live transcript display
- [ ] Error handling + reconnection
- [ ] Save completed transcripts

### Phase 4: Polish (Week 4)
- [ ] Transcript list with search
- [ ] Detail view with edit/copy/share
- [ ] Dark mode
- [ ] Haptic feedback
- [ ] PWA manifest + service worker

### Phase 5: Mobile (Week 5)
- [ ] Capacitor iOS build
- [ ] Capacitor Android build
- [ ] Native testing
- [ ] App store prep

---

## 8. API Key Management

For MVP, API key will be stored client-side (user provides their own key).

**Future**: Backend proxy to protect API key:
```
Client → Your Backend (auth) → Mistral API
```

---

## 9. Open Questions

1. **Audio storage**: Store raw audio for playback? Increases storage significantly.
2. **Offline mode**: Priority for v1? Requires queueing + sync logic.
3. **Backend**: Build proxy service or client-side API key only?
4. **Monetization**: Free with user's API key? Or subscription with backend?

---

## 10. References

- [Voxtral API Research](./voxtral_api_research.md)
- [Mistral Docs](https://docs.mistral.ai/capabilities/audio_transcription)
- [Capacitor Docs](https://capacitorjs.com/docs)
- [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)

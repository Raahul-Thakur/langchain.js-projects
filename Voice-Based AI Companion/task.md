# Task Documentation: Voice-Based AI Companion

## Goal

Build a voice-first AI companion that demonstrates LangChain.js async orchestration in a UX-heavy flow:

1. Capture speech from microphone
2. Convert speech to text
3. Generate response with local WebLLM through LangChain
4. Read response aloud with text-to-speech

## End-to-End Flow

1. User taps `Speak` in `src/App.tsx`.
2. `transcribeOnce()` in `src/lib/voice.ts` starts browser speech recognition.
3. Transcript is passed to `VoiceCompanion.respond()` in `src/lib/companion.ts`.
4. LangChain `RunnableSequence` executes prompt -> model -> string output parser.
5. UI appends assistant message.
6. `speakText()` converts assistant output to voice.

## File Overview

### `package.json`

- App metadata, scripts, dependencies.
- Includes `@langchain/core`, `@langchain/community`, and `@mlc-ai/web-llm`.

### `.env.example`

- Configurable local model name and temperature.

### `index.html`

- Root document mounting React into `#root`.

### `vite.config.ts`

- Vite config with React plugin.

### `tsconfig*.json`

- TypeScript strict configuration for app and Vite config.

### `src/main.tsx`

- React bootstrap entry.

### `src/speech.d.ts`

- Type definitions for browser speech recognition interfaces, including `webkitSpeechRecognition` fallback.

### `src/lib/voice.ts`

- Voice utilities:
  - support detection
  - one-shot speech transcription
  - text-to-speech output
  - stop speaking helper

### `src/lib/companion.ts`

- LangChain orchestration layer:
  - initializes local `ChatWebLLM`
  - defines `RunnableSequence`
  - exposes `respond()` for assistant replies using recent conversation context

### `src/App.tsx`

- UX orchestration and state:
  - model warm-up
  - voice input trigger
  - text fallback
  - chat rendering
  - response playback status and controls

### `src/styles.css`

- Responsive two-panel UI styles and message cards.

### `README.md`

- Setup, run, usage, and troubleshooting notes.

## Runtime Characteristics

- Browser-only execution; no backend required.
- First response latency is highest due model initialization.
- Speech features depend on browser/device support.
- Conversation resets on page refresh.
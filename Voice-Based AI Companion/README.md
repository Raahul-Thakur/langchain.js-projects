# Voice-Based AI Companion (LangChain.js + Web Speech API + WebLLM)

This project is a browser-first voice companion that demonstrates async orchestration with LangChain.js.

It supports:

- Speech-to-text input (Web Speech API)
- LLM response generation (LangChain.js + local WebLLM)
- Text-to-speech output (Web Speech API)

## 1. Stack

- React + TypeScript + Vite
- LangChain.js (`RunnableSequence`)
- `@langchain/community/chat_models/webllm`
- Web Speech API (`SpeechRecognition` + `speechSynthesis`)

## 2. Prerequisites

- Node.js 18+
- npm 9+
- A browser with WebGPU support for WebLLM (recommended: Chromium-based)
- Microphone permission for speech input

## 3. Setup

```bash
cd "d:\Rahul\Other\langchain.js\Voice-Based AI Companion"
npm install
```

Create `.env`:

```bash
copy .env.example .env
```

Optional variables:

```env
VITE_WEBLLM_MODEL=Llama-3.2-1B-Instruct-q4f32_1-MLC
VITE_WEBLLM_TEMPERATURE=0.3
```

## 4. Run

```bash
npm run dev
```

Open the local URL printed by Vite.

## 5. Usage

1. Click `Warm Up Model` once (or simply click `Speak` and it will auto-load).
2. Click `Speak`, grant microphone permission, and talk.
3. App transcribes speech -> runs LangChain pipeline -> speaks answer back.
4. If microphone is unavailable, use text fallback input.

## 6. Notes

- First model load can take time due browser-side model asset download.
- SpeechRecognition is not supported in every browser.
- App is frontend-only and keeps chat in memory.

## 7. Scripts

- `npm run dev` - start dev server
- `npm run build` - build production bundle
- `npm run preview` - preview build locally
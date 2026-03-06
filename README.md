# LangChain.js Projects Collection

This repository contains six independent LangChain.js-based projects.  
Each project is self-contained, with its own dependencies, environment variables, and run/build scripts.

## Repository Projects

1. AI-Enhanced Notes App
2. Local-first Knowledge Base with Graph Search
3. Multi-Model AI Orchestrator
4. PDF Q&A Chat
5. Personal Research Assistant
6. Voice-Based AI Companion

## Common Prerequisites

- Node.js 18+ (Node 20+ recommended)
- npm 9+
- Modern Chromium-based browser (best compatibility for WebGPU/Web Speech features)

## Quick Start (Any Project)

```bash
cd "<project-folder>"
npm install
npm run dev
```

Many projects also require a `.env` file. If `.env.example` exists:

```bash
copy .env.example .env
```

## Detailed Project Guide

### 1) AI-Enhanced Notes App

**Folder:** `AI-Enhanced Notes App`  
**Type:** Offline-first notes app with local semantic search and summarization

**Core capabilities**
- Create/edit/delete notes in the browser
- Persist notes/chunks in IndexedDB
- Chunk note content via LangChain text splitters
- Generate embeddings with local Ollama models
- Run semantic search using cosine similarity
- Summarize notes locally with Ollama generation

**Key technologies**
- React + TypeScript + Vite
- LangChain text splitters
- Ollama APIs (`/api/embeddings`, `/api/generate`)
- IndexedDB repositories for notes and vectors

**Runtime dependencies**
- Local Ollama server running
- Models like `llama3.2:3b` and `nomic-embed-text`

**Primary workflow**
1. Start Ollama (`ollama serve`)
2. Run app (`npm run dev`)
3. Create note and click `Save + Embed`
4. Use semantic search and summarization features

---

### 2) Local-first Knowledge Base with Graph Search

**Folder:** `Local-first Knowledge Base with Graph Search`  
**Type:** In-browser graph RAG over uploaded files

**Core capabilities**
- Ingest Markdown, PDF, HTML, and TXT files
- Parse documents into sections/chunks
- Build semantic + relational graph edges
- Retrieve seed chunks via embeddings
- Traverse graph for multi-hop context expansion
- Generate answers with traversal/source evidence

**Key technologies**
- React + TypeScript + Vite
- LangChain.js orchestration
- `HuggingFaceTransformersEmbeddings`
- `ChatWebLLM`
- Custom in-memory graph traversal engine

**Runtime characteristics**
- Local-first in browser after first model download
- Best for questions requiring multi-hop context
- Source previews and traversal trace shown in UI

---

### 3) Multi-Model AI Orchestrator

**Folder:** `Multi-Model AI Orchestrator`  
**Type:** Hybrid orchestration between local and API models

**Core capabilities**
- Route tasks across `local`, `api`, and `hybrid` modes
- Local branch performs summary + extraction
- API branch performs deeper reasoning
- Combiner step synthesizes final answer
- Exposes route metadata and execution trace

**Key technologies**
- React + TypeScript + Vite
- LangChain runnables/chains
- Local model: `ChatWebLLM`
- API model: `ChatOpenAI`

**Environment variables**
- `VITE_WEBLLM_MODEL`
- `VITE_WEBLLM_TEMPERATURE`
- `VITE_OPENAI_API_KEY`
- `VITE_OPENAI_MODEL`
- `VITE_REASONING_TEMPERATURE`

**Important behavior**
- Missing API key causes graceful fallback to local mode in hybrid flow

---

### 4) PDF Q&A Chat

**Folder:** `PDF Q&A Chat`  
**Type:** Fully local PDF RAG chat in browser

**Core capabilities**
- Upload PDF in UI
- Extract text with `pdfjs-dist`
- Chunk + embed locally
- Build `MemoryVectorStore`
- Answer questions via LangChain retrieval chain
- Display supporting source snippets

**Key technologies**
- React + TypeScript + Vite
- LangChain retrieval (`createRetrievalChain`)
- `ChatWebLLM` + local embeddings
- In-memory vector storage

**Runtime characteristics**
- No backend required
- First run is slower (model download/init)
- Index resets on page refresh (no persistence)

---

### 5) Personal Research Assistant

**Folder:** `Personal Research Assistant`  
**Type:** Tool-using research chatbot with memory

**Core capabilities**
- Run web research loop using tools
- Search source candidates (Wikipedia search API)
- Fetch source summaries
- Synthesize answer with cited URLs
- Keep multi-turn context with `BufferMemory`

**Key technologies**
- React + TypeScript + Vite
- LangChain tools agent (`createOpenAIToolsAgent`)
- `AgentExecutor`
- `ChatOpenAI`
- Custom browser tools in `src/lib/tools.ts`

**Environment variables**
- `VITE_OPENAI_API_KEY` (required)
- `VITE_OPENAI_MODEL` (optional, defaults to `gpt-4o-mini`)

**Security note**
- Browser-exposed API keys are fine for demos, not for production

---

### 6) Voice-Based AI Companion

**Folder:** `Voice-Based AI Companion`  
**Type:** Voice-first assistant with speech I/O + local LLM

**Core capabilities**
- Capture speech input via Web Speech API
- Convert speech to text (`SpeechRecognition`)
- Generate response via LangChain + WebLLM
- Speak answer back via `speechSynthesis`
- Provide text fallback when microphone is unavailable

**Key technologies**
- React + TypeScript + Vite
- LangChain `RunnableSequence`
- `ChatWebLLM`
- Web Speech APIs

**Environment variables (optional)**
- `VITE_WEBLLM_MODEL`
- `VITE_WEBLLM_TEMPERATURE`

**Runtime characteristics**
- First interaction can be slower due model warmup
- Browser support for speech recognition varies

## Repo Conventions

- Each project has its own `README.md` and `task.md`
- `task.md` files provide architecture and file-level explanations
- Build outputs and dependencies are intentionally ignored via root `.gitignore`

## Suggested Usage Order

If you are exploring this repo for learning progression:

1. `PDF Q&A Chat` (simple local RAG)
2. `AI-Enhanced Notes App` (local persistence + semantic search)
3. `Personal Research Assistant` (tools + memory)
4. `Multi-Model AI Orchestrator` (routing across models)
5. `Voice-Based AI Companion` (speech + async orchestration)
6. `Local-first Knowledge Base with Graph Search` (multi-hop graph retrieval)


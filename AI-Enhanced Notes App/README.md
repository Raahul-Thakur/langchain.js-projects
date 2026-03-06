# AI Notes Offline (LangChain.js + Ollama)

This project is an offline-first notes application built with React + TypeScript. It stores notes and vector embeddings in the browser (IndexedDB), uses LangChain.js for chunking text, and calls local Ollama models for embeddings and summarization.

## What This App Does

- Create, edit, and delete notes.
- Save notes in browser IndexedDB.
- Split note content into chunks using LangChain text splitters.
- Generate embeddings locally via Ollama and store them.
- Perform semantic search over note chunks using cosine similarity.
- Generate local summaries for notes using Ollama chat/generate.

## Prerequisites

- Node.js 18+ (Node.js 20 LTS recommended)
- npm 9+
- Ollama installed and available in terminal
- A modern browser (Chrome/Edge/Firefox)

## Environment Configuration

The app reads Vite environment variables from `.env`.

1. Create `.env` from `.env.example`.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS/Linux:

```bash
cp .env.example .env
```

2. Review/edit values in `.env`:

```env
VITE_OLLAMA_BASE_URL=http://localhost:11434
VITE_OLLAMA_CHAT_MODEL=llama3.2:3b
VITE_OLLAMA_EMBED_MODEL=nomic-embed-text
```

Notes:
- Keep `VITE_OLLAMA_BASE_URL` pointed at your local Ollama server.
- Chat model is used for summarization.
- Embedding model is used for semantic search vectors.

## Setup Steps

1. Install dependencies:

```bash
npm install
```

2. Pull required Ollama models:

```bash
ollama pull llama3.2:3b
ollama pull nomic-embed-text
```

3. Start Ollama server:

```bash
ollama serve
```

Keep this process running while using the app.

## Run the App (Development)

Start Vite dev server:

```bash
npm run dev
```

Then open the URL shown in terminal (usually `http://localhost:5173`).

## Build and Preview (Production-like)

1. Build:

```bash
npm run build
```

2. Preview built app:

```bash
npm run preview
```

## Typical Local Workflow

1. Start Ollama (`ollama serve`).
2. Start app (`npm run dev`).
3. Create or open a note.
4. Click `Save + Embed` to:
   - save note,
   - chunk content,
   - generate embeddings,
   - replace stored vectors for that note.
5. Use `Summarize` to generate summary.
6. Use `Semantic Search` to query by meaning and optionally filter by tags.

## Data Storage Details

- Notes and vectors are stored in browser IndexedDB, not in a backend DB.
- Database name: `ai-notes-offline`
- Object stores:
  - `notes`
  - `chunks`

Because storage is browser-local:
- Data is tied to the browser profile.
- Clearing site data may remove notes and embeddings.

## Troubleshooting

### 1) Save/Embed fails

Symptoms:
- Alert: "Save or embedding failed. Is Ollama running locally?"

Checks:
- Confirm `ollama serve` is running.
- Confirm `VITE_OLLAMA_BASE_URL` matches Ollama endpoint.
- Confirm embedding model exists (`ollama list`).

### 2) Summarization fails

Symptoms:
- Alert: "Summarization failed. Is Ollama running with a chat model?"

Checks:
- Confirm chat model exists (`ollama list`).
- Verify `VITE_OLLAMA_CHAT_MODEL` value.

### 3) Search returns no results

Checks:
- Ensure notes were saved with `Save + Embed` (embeddings are created on save).
- Ensure query is non-empty.
- Remove strict tag filters and retry.

### 4) Port conflict on dev server

Use:

```bash
npm run dev -- --port 5174
```

## Project Scripts

From `package.json`:

- `npm run dev` -> start development server.
- `npm run build` -> run TypeScript build (`tsc -b`) and Vite production build.
- `npm run preview` -> preview built assets.

## Tech Stack

- React 18
- TypeScript 5
- Vite 5
- LangChain text splitters (`@langchain/textsplitters`)
- Ollama local APIs (`/api/generate`, `/api/embeddings`)

## File-Level Overview

See [task.md](./task.md) for detailed, file-by-file overview of the codebase.
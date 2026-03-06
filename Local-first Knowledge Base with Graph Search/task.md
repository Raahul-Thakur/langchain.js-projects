### Local-first Knowledge Base with Graph Search

## Goal

Build a browser-first knowledge base that can:

- ingest Markdown, PDF, and HTML files
- convert content into semantic chunks with embeddings
- create a relational + semantic graph over those chunks
- answer multi-hop questions by traversing graph neighborhoods instead of relying only on top-k vector matches

## Tech stack

- React + Vite + TypeScript (frontend app shell)
- LangChain.js (document pipeline and prompt orchestration)
- `HuggingFaceTransformersEmbeddings` (local embeddings in browser)
- `ChatWebLLM` (local answer generation)
- In-memory vector store + custom in-memory graph

## Feature flow

1. User uploads files from UI.
2. Files are parsed into structured sections by type (`.md`, `.pdf`, `.html`).
3. Sections are split into chunks (`RecursiveCharacterTextSplitter`).
4. Each chunk gets an embedding vector.
5. Graph nodes are created for chunks and edges are added:
   - `next`: neighboring chunks in same source
   - `same-source`: chunks in same file/section
   - `semantic`: chunks above similarity threshold
6. Question answering:
   - retrieve seed chunks from vector similarity
   - traverse graph for additional context (multi-hop)
   - send traversed context to local LLM
   - show answer + traversal trace + chunk previews

## File-by-file explanation

### Root config files

- `package.json`
  - Defines dependencies (`langchain`, `@langchain/community`, `pdfjs-dist`, React, Vite).
  - Defines scripts: `dev`, `build`, `preview`.
- `index.html`
  - Vite entry HTML; mounts React app into `#root`.
- `tsconfig.json`
  - Top-level TS project references (`tsconfig.app.json`, `tsconfig.node.json`).
- `tsconfig.app.json`
  - TS settings for browser app code in `src/`.
- `tsconfig.node.json`
  - TS settings for Node-side tooling config (`vite.config.ts`).
- `vite.config.ts`
  - Vite + React plugin setup.

### App/UI files

- `src/main.tsx`
  - React bootstrap file; renders `<App />`.
- `src/App.tsx`
  - Main UI and interaction logic.
  - Handles ingestion trigger, question submission, status display, and message timeline.
  - Renders traversal chips and source previews returned by graph QA.
- `src/styles.css`
  - Layout and visual styling for panel, chat, metrics, and trace blocks.

### Core knowledge-base logic

- `src/lib/parsers.ts`
  - Parses file content by extension.
  - PDF extraction via `pdfjs-dist`.
  - Markdown section splitting via heading detection.
  - HTML section splitting via heading blocks.
  - Returns normalized parsed sections.
- `src/lib/graph.ts`
  - Custom graph implementation.
  - Stores nodes and bidirectional adjacency edges.
  - Implements weighted traversal with hop and node limits.
- `src/lib/kb.ts`
  - Orchestrates end-to-end RAG + graph logic.
  - Initializes local models.
  - Ingests/parses/chunks/embeds documents.
  - Builds relational + semantic edges.
  - Performs seed retrieval + graph traversal + final answer generation.
  - Returns answer, traversal metadata, and source previews for UI.

### Docs

- `README.md`
  - User-facing setup/run guide and troubleshooting.
- `task.md`
  - Build scope, architecture summary, and file responsibilities (this file).

## Expected behavior

- Works fully local-first in browser after model download.
- Ingestion supports mixed file types in one batch.
- Answers include evidence trail:
  - graph traversal path
  - cited source chunk previews

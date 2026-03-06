# Local-first Knowledge Base with Graph Search

A browser-first knowledge base that ingests Markdown, PDF, and HTML files, builds a semantic + relational graph, and answers multi-hop questions through graph traversal.

## What this project does

- Accepts local files (`.md`, `.markdown`, `.pdf`, `.html`, `.htm`, `.txt`)
- Splits documents into chunks and computes embeddings in-browser
- Builds a graph with sequential, section/source, and semantic edges
- Uses vector retrieval for seeds and graph traversal for multi-hop context
- Generates answers locally and shows traversal/source evidence

## Stack

- React + Vite + TypeScript
- LangChain.js
- Local embeddings: `HuggingFaceTransformersEmbeddings`
- Local generation: `ChatWebLLM`
- In-memory graph + vector store

## Project structure

- `src/App.tsx`: UI workflow for ingestion, querying, and rendering answers
- `src/lib/parsers.ts`: file-type parsers (Markdown, PDF, HTML)
- `src/lib/graph.ts`: graph storage + weighted traversal implementation
- `src/lib/kb.ts`: core orchestration (ingest, embed, build graph, ask)
- `src/styles.css`: layout and component styles

## Prerequisites

- Node.js `18+` (Node `20+` recommended)
- npm (comes with Node)
- Modern browser (Chrome/Edge/Firefox recent versions)
- Stable internet for first model download (models are cached afterwards)

## Installation

From project root:

```bash
cd "Local-first Knowledge Base with Graph Search"
npm install
```

## Run in development

```bash
npm run dev
```

Vite prints a local URL (usually `http://localhost:5173`). Open it in your browser.

## How to use

1. Click file input and select one or more supported files.
2. Wait for parsing, model loading, embedding, and graph build to finish.
3. Ask a question in the input box (prefer multi-hop questions).
4. Review:
   - answer text
   - traversal chips (which chunks/hops were visited)
   - source previews (evidence used in generation)

## Build for production

```bash
npm run build
```

This generates production assets in `dist/`.

## Preview production build locally

```bash
npm run preview
```

## Troubleshooting

- First run is slow:
  - Expected. Local LLM/embedding models may download and initialize.
- Browser memory is high:
  - Reduce number/size of uploaded files.
  - Ingest fewer PDFs in one batch.
- No useful answer:
  - Ask more specific questions.
  - Re-upload files with clearer textual content (scanned-image PDFs may extract poorly).
- PDF text looks incomplete:
  - Some PDFs are image-based and need OCR before ingestion.
- Dev server fails to start:
  - Confirm Node version (`node -v`) and reinstall dependencies (`npm install`).

## Scripts reference

- `npm run dev`: start Vite dev server
- `npm run build`: create production build
- `npm run preview`: preview production build locally

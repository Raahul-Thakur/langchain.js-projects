# PDF Q&A Chat (Fully Local)

A fully local browser app that:

- Uploads a PDF
- Extracts text in the browser using `pdf.js`
- Builds local embeddings
- Runs LangChain retrieval
- Generates answers with a local WebLLM model

No backend server is required for the RAG pipeline.

## Tech Stack

- React + TypeScript + Vite
- `pdfjs-dist` for PDF text extraction
- LangChain.js (`createRetrievalChain`, `createStuffDocumentsChain`)
- `@langchain/community/embeddings/huggingface_transformers`
- `@langchain/community/chat_models/webllm`
- `MemoryVectorStore` (in-memory vector index)

## Prerequisites

1. Node.js 18+ (Node 20 recommended)
2. npm 9+
3. Modern browser (Chrome/Edge recommended for WebGPU support)

Check versions:

```bash
node -v
npm -v
```

## Project Setup (First Time)

1. Open terminal and move into the project folder.

```bash
cd "d:\Rahul\Other\langchain.js\PDF Q&A Chat"
```

Important: keep the path in quotes because the folder name contains `&`.

2. Install dependencies:

```bash
npm install
```

## Run in Development

Start the Vite dev server:

```bash
npm run dev
```

Then open the local URL shown in terminal (usually `http://localhost:5173`).

## How to Use the App

1. Click **Upload PDF** and select a PDF file.
2. Wait for status updates:
   - `Extracting text from PDF...`
   - `Loading local model...`
   - `Building embeddings and vector index...`
   - `Ready...`
3. Type a question in the input box.
4. Press **Enter** or click **Ask**.
5. Read the answer and source snippets from retrieved chunks.

## Build for Production

```bash
npm run build
```

Build output is created in:

```text
dist/
```

## Preview Production Build

```bash
npm run preview
```

Open the preview URL shown in terminal.

## Notes About First Run

- First model load can take time because the WebLLM model and embedding artifacts are downloaded by the browser.
- Build output can be large (WASM/model-related assets); this is expected for local AI in-browser workloads.
- Retrieval index is in-memory only and resets on page refresh.

## Troubleshooting

1. `No text could be extracted from this PDF`
   - PDF may be scanned/image-only.
   - Try a text-based PDF.

2. Browser is slow / model does not load
   - Use latest Chrome/Edge.
   - Close heavy tabs and retry.
   - Ensure hardware acceleration is enabled.

3. App resets after refresh
   - Expected behavior; vector store is not persisted.

4. `npm` command issues in this folder
   - Ensure you are inside the quoted folder path:
   - `cd "d:\Rahul\Other\langchain.js\PDF Q&A Chat"`

## Scripts

- `npm run dev`: start local dev server
- `npm run build`: create production build in `dist/`
- `npm run preview`: preview production build locally

# task.md - Codebase Overview (File by File)

This document explains what code exists in each important project file.

## Root Files

### `.env.example`
- Sample Vite environment variables.
- Defines Ollama base URL, chat model, and embedding model names.

### `index.html`
- Vite HTML entry.
- Contains `#root` mount node.
- Loads `/src/main.tsx` as module entry.

### `package.json`
- Project metadata (`ai-notes-offline`).
- Scripts:
  - `dev`: run Vite dev server
  - `build`: TypeScript project build + Vite build
  - `preview`: preview production build
- Dependencies include React and LangChain text splitters.

### `tsconfig.json`
- TypeScript project references file.
- Points to `tsconfig.app.json` and `tsconfig.node.json`.

### `tsconfig.app.json`
- TS config for browser app code in `src`.
- Uses ES2022, React JSX transform, strict mode, bundler resolution.

### `tsconfig.node.json`
- TS config for Node/Vite config context.
- Includes `vite.config.ts` and `node` types.

### `vite.config.ts`
- Vite config with React plugin enabled.

### `README.md`
- Setup/run guide, environment configuration, troubleshooting, and workflow.

## Source Folder: `src/`

### `src/main.tsx`
- React application bootstrap.
- Imports global CSS and renders `<App />` in `React.StrictMode`.

### `src/App.tsx`
- Main orchestrator component and core app flow.
- State:
  - notes list
  - active note id
  - busy flags for save/search
  - search results
- Behaviors:
  - load notes on mount
  - create note
  - delete note + its chunks
  - save note and regenerate embeddings/chunks
  - summarize note
  - semantic search by query/tags
- Integrates features and repositories.

### `src/styles.css`
- Global styles and layout.
- 3-column desktop grid and single-column responsive layout.
- Panel, list, editor, button, summary box, and utility styles.

## Types

### `src/types/note.ts`
- Shared domain types:
  - `Note`
  - `NoteChunk`
  - `SearchResult`
  - `UUID` alias

## Utilities

### `src/utils/constants.ts`
- App constants:
  - IndexedDB names/stores
  - defaults for Ollama endpoint/models from env
  - chunking parameters (`CHUNK_SIZE`, `CHUNK_OVERLAP`)

### `src/utils/id.ts`
- `newId()` helper.
- Uses `crypto.randomUUID()` when available.
- Falls back to timestamp+random string.

### `src/utils/logger.ts`
- Small logger wrapper around `console` with `[notes]` prefix.

## Data Layer (`src/db/`)

### `src/db/indexeddb.ts`
- Low-level IndexedDB setup and generic CRUD helpers.
- Handles DB open/upgrade logic.
- Creates stores and indexes:
  - `notes` store with `updatedAt` index
  - `chunks` store with `noteId` and `createdAt` indexes
- Exposes generic functions for read/write operations.

### `src/db/notes.repo.ts`
- Notes repository abstraction.
- `listNotes()` returns notes sorted by `updatedAt` desc.
- `saveNote()` upserts a note.
- `deleteNote()` removes note by id.

### `src/db/vectors.repo.ts`
- Vector/chunk repository abstraction.
- Lists all chunks or by note id.
- `replaceChunksForNote()` deletes old chunks for note and writes new ones in one transaction.
- `deleteChunksByNoteId()` clears chunks for note.
- `saveChunks()` bulk write helper.

## Embeddings (`src/embeddings/`)

### `src/embeddings/chunk.ts`
- Uses LangChain `RecursiveCharacterTextSplitter`.
- Splits note content using chunk constants.

### `src/embeddings/embed.ts`
- Embedding provider interface and Ollama implementation.
- Calls `POST /api/embeddings`.
- Supports:
  - `embedQuery(text)`
  - `embedDocuments(texts)` (sequential calls)
- Exposes `createEmbeddingProvider()` factory.

## LLM (`src/llm/`)

### `src/llm/llm.ts`
- Chat provider interface and Ollama generate implementation.
- Calls `POST /api/generate` with `stream: false`.
- Exposes `createChatProvider()` factory.

### `src/llm/summarize.ts`
- Summary prompt template.
- `summarizeNote(content)` builds prompt and calls chat provider.

## Search (`src/search/`)

### `src/search/similarity.ts`
- Pure cosine similarity function for numeric vectors.
- Handles empty/mismatched/zero-norm vectors safely.

### `src/search/vector-index.ts`
- In-memory cache for note chunks.
- `hydrateVectorCache(force)` and `invalidateVectorCache()`.
- Note: currently not used by main search path in `semantic-search.ts`.

### `src/search/semantic-search.ts`
- Core semantic retrieval pipeline.
- Loads chunks from repo.
- Embeds query using embedding provider.
- Optional tag filtering.
- Scores by cosine similarity.
- Maps to `SearchResult`, sorts descending, returns top K.

## UI Features

### `src/features/notes/NotesList.tsx`
- Left panel notes list UI.
- Supports select, create, delete actions.
- Shows last update timestamp.

### `src/features/notes/NotesEditor.tsx`
- Center editor panel for selected note.
- Local form state for title/content/tags.
- Save action sends normalized tags.
- Summarize button.
- Renders existing summary if available.

### `src/features/search/SearchBar.tsx`
- Search input + optional tag filter input.
- Parses comma-separated tags.
- Triggers async search.

### `src/features/search/SearchResults.tsx`
- Right panel list of search matches.
- Displays note title, similarity score, chunk snippet, tags.
- `Open note` action focuses selected note.

## Generated/Dependency Folders

### `node_modules/`
- Installed third-party dependencies.
- Not authored as app source.

### `dist/`
- Build output generated by Vite.
- Not source of truth for application code changes.
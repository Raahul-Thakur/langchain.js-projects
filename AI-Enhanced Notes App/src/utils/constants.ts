export const DB_NAME = "ai-notes-offline";
export const DB_VERSION = 1;
export const NOTES_STORE = "notes";
export const CHUNKS_STORE = "chunks";

export const DEFAULT_OLLAMA_BASE_URL =
  import.meta.env.VITE_OLLAMA_BASE_URL ?? "http://localhost:11434";
export const DEFAULT_CHAT_MODEL =
  import.meta.env.VITE_OLLAMA_CHAT_MODEL ?? "llama3.2:3b";
export const DEFAULT_EMBED_MODEL =
  import.meta.env.VITE_OLLAMA_EMBED_MODEL ?? "nomic-embed-text";

export const CHUNK_SIZE = 500;
export const CHUNK_OVERLAP = 80;

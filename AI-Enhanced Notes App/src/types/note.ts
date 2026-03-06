export type UUID = string;

export interface Note {
  id: UUID;
  title: string;
  content: string;
  tags: string[];
  summary?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NoteChunk {
  id: UUID;
  noteId: UUID;
  text: string;
  chunkIndex: number;
  tags: string[];
  embedding: number[];
  createdAt: string;
}

export interface SearchResult {
  noteId: UUID;
  noteTitle: string;
  chunkId: UUID;
  chunkText: string;
  score: number;
  tags: string[];
}

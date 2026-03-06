import { listChunks } from "../db/vectors.repo";
import { createEmbeddingProvider } from "../embeddings/embed";
import type { Note, SearchResult } from "../types/note";
import { cosineSimilarity } from "./similarity";

export async function semanticSearch(
  query: string,
  notesById: Map<string, Note>,
  topK = 8,
  requiredTags: string[] = []
): Promise<SearchResult[]> {
  const chunks = await listChunks();
  if (!chunks.length || !query.trim()) return [];

  const embedder = createEmbeddingProvider();
  const queryVector = await embedder.embedQuery(query);

  const filtered = chunks.filter((chunk) => {
    if (!requiredTags.length) return true;
    return requiredTags.every((tag) => chunk.tags.includes(tag));
  });

  return filtered
    .map((chunk) => {
      const score = cosineSimilarity(queryVector, chunk.embedding);
      const note = notesById.get(chunk.noteId);
      return {
        noteId: chunk.noteId,
        noteTitle: note?.title ?? "Untitled",
        chunkId: chunk.id,
        chunkText: chunk.text,
        score,
        tags: chunk.tags
      } satisfies SearchResult;
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

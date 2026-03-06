import { listChunks } from "../db/vectors.repo";
import type { NoteChunk } from "../types/note";

let cache: NoteChunk[] | null = null;

export async function hydrateVectorCache(force = false): Promise<NoteChunk[]> {
  if (!cache || force) cache = await listChunks();
  return cache;
}

export function invalidateVectorCache(): void {
  cache = null;
}

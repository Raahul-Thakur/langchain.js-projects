import type { NoteChunk } from "../types/note";
import { CHUNKS_STORE } from "../utils/constants";
import { bulkPutToStore, getAllFromStore, getByIndex, getDB } from "./indexeddb";

export async function listChunks(): Promise<NoteChunk[]> {
  return getAllFromStore<NoteChunk>(CHUNKS_STORE);
}

export async function listChunksByNoteId(noteId: string): Promise<NoteChunk[]> {
  return getByIndex<NoteChunk>(CHUNKS_STORE, "noteId", noteId);
}

export async function replaceChunksForNote(noteId: string, chunks: NoteChunk[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(CHUNKS_STORE, "readwrite");
  const store = tx.objectStore(CHUNKS_STORE);
  const index = store.index("noteId");

  await new Promise<void>((resolve, reject) => {
    const request = index.openCursor(IDBKeyRange.only(noteId));
    request.onsuccess = () => {
      const cursor = request.result;
      if (!cursor) {
        resolve();
        return;
      }
      cursor.delete();
      cursor.continue();
    };
    request.onerror = () => reject(request.error);
  });

  chunks.forEach((chunk) => store.put(chunk));
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteChunksByNoteId(noteId: string): Promise<void> {
  await replaceChunksForNote(noteId, []);
}

export async function saveChunks(chunks: NoteChunk[]): Promise<void> {
  await bulkPutToStore(CHUNKS_STORE, chunks);
}

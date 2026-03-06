import type { Note } from "../types/note";
import { NOTES_STORE } from "../utils/constants";
import { deleteFromStore, getAllFromStore, putToStore } from "./indexeddb";

export async function listNotes(): Promise<Note[]> {
  const notes = await getAllFromStore<Note>(NOTES_STORE);
  return notes.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function saveNote(note: Note): Promise<void> {
  await putToStore<Note>(NOTES_STORE, note);
}

export async function deleteNote(id: string): Promise<void> {
  await deleteFromStore(NOTES_STORE, id);
}

import { useEffect, useMemo, useState } from "react";
import NotesEditor from "./features/notes/NotesEditor";
import NotesList from "./features/notes/NotesList";
import SearchBar from "./features/search/SearchBar";
import SearchResults from "./features/search/SearchResults";
import { deleteNote, listNotes, saveNote } from "./db/notes.repo";
import { deleteChunksByNoteId, replaceChunksForNote } from "./db/vectors.repo";
import { chunkText } from "./embeddings/chunk";
import { createEmbeddingProvider } from "./embeddings/embed";
import { summarizeNote } from "./llm/summarize";
import { semanticSearch } from "./search/semantic-search";
import type { Note, NoteChunk, SearchResult } from "./types/note";
import { newId } from "./utils/id";
import { logger } from "./utils/logger";

function createEmptyNote(): Note {
  const now = new Date().toISOString();
  return {
    id: newId(),
    title: "New note",
    content: "",
    tags: [],
    createdAt: now,
    updatedAt: now
  };
}

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [searchBusy, setSearchBusy] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);

  useEffect(() => {
    void (async () => {
      const loaded = await listNotes();
      setNotes(loaded);
      if (loaded.length > 0) setActiveNoteId(loaded[0].id);
    })();
  }, []);

  const notesById = useMemo(() => new Map(notes.map((n) => [n.id, n])), [notes]);
  const activeNote = activeNoteId ? notesById.get(activeNoteId) ?? null : null;

  async function handleCreate(): Promise<void> {
    const note = createEmptyNote();
    await saveNote(note);
    setNotes((prev) => [note, ...prev]);
    setActiveNoteId(note.id);
  }

  async function handleDelete(noteId: string): Promise<void> {
    await deleteNote(noteId);
    await deleteChunksByNoteId(noteId);
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
    if (activeNoteId === noteId) setActiveNoteId(null);
  }

  async function handleSave(patch: Pick<Note, "title" | "content" | "tags">): Promise<void> {
    if (!activeNote) return;
    setBusy(true);
    try {
      const updated: Note = {
        ...activeNote,
        ...patch,
        updatedAt: new Date().toISOString()
      };
      await saveNote(updated);

      const chunksText = await chunkText(updated.content);
      const embedder = createEmbeddingProvider();
      const vectors = chunksText.length ? await embedder.embedDocuments(chunksText) : [];
      const chunks: NoteChunk[] = chunksText.map((text, index) => ({
        id: newId(),
        noteId: updated.id,
        text,
        chunkIndex: index,
        tags: updated.tags,
        embedding: vectors[index],
        createdAt: new Date().toISOString()
      }));
      await replaceChunksForNote(updated.id, chunks);

      setNotes((prev) =>
        prev
          .map((note) => (note.id === updated.id ? updated : note))
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      );
    } catch (error) {
      logger.error("Save failed", error);
      alert("Save or embedding failed. Is Ollama running locally?");
    } finally {
      setBusy(false);
    }
  }

  async function handleSummarize(): Promise<void> {
    if (!activeNote || !activeNote.content.trim()) return;
    setBusy(true);
    try {
      const summary = await summarizeNote(activeNote.content);
      const updated: Note = {
        ...activeNote,
        summary,
        updatedAt: new Date().toISOString()
      };
      await saveNote(updated);
      setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
    } catch (error) {
      logger.error("Summarization failed", error);
      alert("Summarization failed. Is Ollama running with a chat model?");
    } finally {
      setBusy(false);
    }
  }

  async function handleSearch(query: string, tags: string[]): Promise<void> {
    setSearchBusy(true);
    try {
      const found = await semanticSearch(query, notesById, 8, tags);
      setResults(found);
    } catch (error) {
      logger.error("Search failed", error);
      alert("Search failed. Check your embedding model setup.");
    } finally {
      setSearchBusy(false);
    }
  }

  return (
    <main className="app-shell">
      <NotesList
        notes={notes}
        activeNoteId={activeNoteId}
        onSelect={setActiveNoteId}
        onCreate={handleCreate}
        onDelete={(id) => void handleDelete(id)}
      />
      <section className="center-column">
        <SearchBar onSearch={handleSearch} busy={searchBusy} />
        <NotesEditor
          note={activeNote}
          onSave={handleSave}
          onSummarize={handleSummarize}
          busy={busy}
        />
      </section>
      <SearchResults results={results} onSelectNote={setActiveNoteId} />
    </main>
  );
}

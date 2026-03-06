import type { Note } from "../../types/note";

interface NotesListProps {
  notes: Note[];
  activeNoteId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
}

export default function NotesList({
  notes,
  activeNoteId,
  onSelect,
  onCreate,
  onDelete
}: NotesListProps) {
  return (
    <aside className="panel notes-list">
      <div className="panel-header">
        <h2>Notes</h2>
        <button onClick={onCreate}>New</button>
      </div>
      <div className="list-scroll">
        {notes.map((note) => (
          <div
            key={note.id}
            className={`note-item ${note.id === activeNoteId ? "active" : ""}`}
            onClick={() => onSelect(note.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && onSelect(note.id)}
          >
            <div className="note-item-title">{note.title || "Untitled note"}</div>
            <div className="note-item-meta">{new Date(note.updatedAt).toLocaleString()}</div>
            <button
              className="danger"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(note.id);
              }}
            >
              Delete
            </button>
          </div>
        ))}
        {notes.length === 0 && <p className="muted">No notes yet.</p>}
      </div>
    </aside>
  );
}

import { useEffect, useState } from "react";
import type { Note } from "../../types/note";

interface NotesEditorProps {
  note: Note | null;
  onSave: (patch: Pick<Note, "title" | "content" | "tags">) => Promise<void>;
  onSummarize: () => Promise<void>;
  busy: boolean;
}

export default function NotesEditor({ note, onSave, onSummarize, busy }: NotesEditorProps) {
  const [title, setTitle] = useState(note?.title ?? "");
  const [content, setContent] = useState(note?.content ?? "");
  const [tags, setTags] = useState((note?.tags ?? []).join(", "));

  useEffect(() => {
    setTitle(note?.title ?? "");
    setContent(note?.content ?? "");
    setTags((note?.tags ?? []).join(", "));
  }, [note]);

  if (!note) {
    return (
      <section className="panel editor-panel">
        <p className="muted">Create or select a note.</p>
      </section>
    );
  }

  const save = async () => {
    await onSave({
      title: title.trim(),
      content,
      tags: tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
    });
  };

  return (
    <section className="panel editor-panel">
      <div className="panel-header">
        <h2>Editor</h2>
        <div className="actions">
          <button onClick={save} disabled={busy}>
            {busy ? "Saving..." : "Save + Embed"}
          </button>
          <button onClick={onSummarize} disabled={busy || !content.trim()}>
            Summarize
          </button>
        </div>
      </div>
      <label>Title</label>
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Note title" />
      <label>Tags (comma-separated)</label>
      <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="ai, langchain, todo" />
      <label>Content</label>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={18}
        placeholder="Write your note..."
      />
      {note.summary && (
        <div className="summary-box">
          <h3>Summary</h3>
          <pre>{note.summary}</pre>
        </div>
      )}
    </section>
  );
}

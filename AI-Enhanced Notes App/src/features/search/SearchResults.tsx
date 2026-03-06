import type { SearchResult } from "../../types/note";

interface SearchResultsProps {
  results: SearchResult[];
  onSelectNote: (noteId: string) => void;
}

export default function SearchResults({ results, onSelectNote }: SearchResultsProps) {
  return (
    <section className="panel results-panel">
      <h2>Results</h2>
      <div className="list-scroll">
        {results.map((result) => (
          <div key={result.chunkId} className="result-item">
            <div className="row">
              <strong>{result.noteTitle}</strong>
              <span>score: {result.score.toFixed(3)}</span>
            </div>
            <p>{result.chunkText}</p>
            <div className="row">
              <small>{result.tags.join(", ") || "no tags"}</small>
              <button onClick={() => onSelectNote(result.noteId)}>Open note</button>
            </div>
          </div>
        ))}
        {results.length === 0 && <p className="muted">No results yet.</p>}
      </div>
    </section>
  );
}

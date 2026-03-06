import { useState } from "react";

interface SearchBarProps {
  onSearch: (query: string, tags: string[]) => Promise<void>;
  busy: boolean;
}

export default function SearchBar({ onSearch, busy }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [tags, setTags] = useState("");

  const run = async () => {
    const parsedTags = tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
    await onSearch(query, parsedTags);
  };

  return (
    <div className="panel search-panel">
      <h2>Semantic Search</h2>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by meaning..."
      />
      <input
        value={tags}
        onChange={(e) => setTags(e.target.value)}
        placeholder="Optional tags filter: ai, meeting"
      />
      <button onClick={run} disabled={busy || !query.trim()}>
        {busy ? "Searching..." : "Search"}
      </button>
    </div>
  );
}

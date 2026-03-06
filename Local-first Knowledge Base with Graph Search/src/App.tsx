import { useMemo, useState } from "react";
import { LocalGraphKb, type AskStats, type IngestStats } from "./lib/kb";

type Message = {
  role: "user" | "assistant";
  text: string;
  details?: AskStats;
};

export default function App() {
  const [status, setStatus] = useState("Choose markdown, PDF, or HTML files to ingest.");
  const [isIngesting, setIsIngesting] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const [stats, setStats] = useState<IngestStats | null>(null);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);

  const kb = useMemo(() => new LocalGraphKb(setStatus), []);

  async function onIngest(files: FileList | null) {
    if (!files || files.length === 0 || isIngesting) {
      return;
    }
    setIsIngesting(true);
    setMessages([]);
    try {
      const result = await kb.ingest(Array.from(files));
      setStats(result);
      setStatus(
        `Indexed ${result.chunks} chunks from ${result.files} files. Graph: ${result.nodes} nodes / ${result.edges} edges.`,
      );
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Ingestion failed.");
    } finally {
      setIsIngesting(false);
    }
  }

  async function onAsk() {
    const input = question.trim();
    if (!input || isAsking || isIngesting) {
      return;
    }

    setIsAsking(true);
    setQuestion("");
    setMessages((prev) => [...prev, { role: "user", text: input }]);
    try {
      const result = await kb.ask(input);
      setMessages((prev) => [...prev, { role: "assistant", text: result.answer, details: result }]);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Question failed.";
      setMessages((prev) => [...prev, { role: "assistant", text: `Error: ${message}` }]);
    } finally {
      setIsAsking(false);
    }
  }

  return (
    <main className="app-shell">
      <aside className="panel">
        <h1>Local-first Graph KB</h1>
        <p className="subtitle">LangChain.js + local embeddings + semantic/relational graph traversal</p>
        <label className="upload">
          <span>Ingest Files (.md, .pdf, .html)</span>
          <input
            type="file"
            multiple
            accept=".md,.markdown,.pdf,.html,.htm,.txt"
            disabled={isIngesting || isAsking}
            onChange={(event) => void onIngest(event.target.files)}
          />
        </label>
        <p className="status">{status}</p>
        {stats ? (
          <div className="metrics">
            <p>Files: {stats.files}</p>
            <p>Chunks: {stats.chunks}</p>
            <p>Nodes: {stats.nodes}</p>
            <p>Edges: {stats.edges}</p>
          </div>
        ) : null}
      </aside>

      <section className="chat">
        <div className="messages">
          {messages.length === 0 ? (
            <p className="placeholder">
              Ingest documents first, then ask multi-hop questions like: "Which tool is used for embeddings, and
              where is it applied?"
            </p>
          ) : (
            messages.map((message, idx) => (
              <article key={`${message.role}-${idx}`} className={`message ${message.role}`}>
                <header>{message.role === "user" ? "You" : "Assistant"}</header>
                <p>{message.text}</p>
                {message.details ? (
                  <>
                    <div className="details">
                      <strong>Traversal</strong>
                      <div className="chips">
                        {message.details.traversal.map((step) => (
                          <span key={`${step.id}-${step.hop}`}>
                            {step.id} (hop {step.hop}, {step.via})
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="sources">
                      {message.details.sources.map((source) => (
                        <pre key={source.id}>
                          [{source.id}] {source.source} / {source.section}
                          {"\n"}
                          {source.preview}
                        </pre>
                      ))}
                    </div>
                  </>
                ) : null}
              </article>
            ))
          )}
        </div>
        <div className="composer">
          <input
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder={isIngesting ? "Indexing..." : "Ask a multi-hop question"}
            disabled={isIngesting || isAsking}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                void onAsk();
              }
            }}
          />
          <button disabled={isIngesting || isAsking || !question.trim()} onClick={() => void onAsk()}>
            {isAsking ? "Reasoning..." : "Ask"}
          </button>
        </div>
      </section>
    </main>
  );
}

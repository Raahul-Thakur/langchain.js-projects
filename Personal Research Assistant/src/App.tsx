import { useMemo, useState } from "react";
import { ResearchAssistantAgent } from "./lib/agent";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
  toolTrace?: string[];
};

export default function App() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("Ready");
  const [isRunning, setIsRunning] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [errorText, setErrorText] = useState("");

  const agent = useMemo(() => {
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY ?? "";
    const model = import.meta.env.VITE_OPENAI_MODEL ?? "gpt-4o-mini";
    return new ResearchAssistantAgent(apiKey, model);
  }, []);

  async function handleResearch() {
    const trimmed = query.trim();
    if (!trimmed || isRunning) {
      return;
    }

    setErrorText("");
    setIsRunning(true);
    setStatus("Searching and summarizing sources...");
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setQuery("");

    try {
      const result = await agent.research(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: result.answer,
          sources: result.sources,
          toolTrace: result.toolTrace,
        },
      ]);
      setStatus("Done");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Research failed.";
      setErrorText(message);
      setStatus("Failed");
    } finally {
      setIsRunning(false);
    }
  }

  async function clearChat() {
    await agent.clearHistory();
    setMessages([]);
    setStatus("Memory cleared");
    setErrorText("");
  }

  return (
    <main className="app-shell">
      <section className="left-panel">
        <h1>Personal Research Assistant</h1>
        <p className="subtitle">LangChain.js Agent + Browser Fetch Tools + Memory</p>

        <div className="status-card">
          <p>
            <strong>Status:</strong> {status}
          </p>
          <p>
            <strong>Messages:</strong> {messages.length}
          </p>
        </div>

        <div className="composer">
          <textarea
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ask a research question..."
            disabled={isRunning}
            rows={5}
          />
          <div className="actions">
            <button onClick={() => void handleResearch()} disabled={isRunning || !query.trim()}>
              {isRunning ? "Working..." : "Research"}
            </button>
            <button className="secondary" onClick={() => void clearChat()} disabled={isRunning || messages.length === 0}>
              Clear Memory
            </button>
          </div>
        </div>

        {errorText ? <p className="error">{errorText}</p> : null}
      </section>

      <section className="chat-panel">
        {messages.length === 0 ? (
          <p className="empty">Start with a query like: "Summarize current uses of small language models in browsers."</p>
        ) : (
          messages.map((message, index) => (
            <article key={`${message.role}-${index}`} className={`message ${message.role}`}>
              <header>{message.role === "user" ? "You" : "Assistant"}</header>
              <p>{message.content}</p>

              {message.sources && message.sources.length > 0 ? (
                <div className="sources">
                  <h3>Sources</h3>
                  <ul>
                    {message.sources.map((source) => (
                      <li key={source}>
                        <a href={source} target="_blank" rel="noreferrer">
                          {source}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {message.toolTrace && message.toolTrace.length > 0 ? (
                <details>
                  <summary>Tool trace</summary>
                  <ul className="trace-list">
                    {message.toolTrace.map((step, stepIndex) => (
                      <li key={`${index}-${stepIndex}`}>{step}</li>
                    ))}
                  </ul>
                </details>
              ) : null}
            </article>
          ))
        )}
      </section>
    </main>
  );
}

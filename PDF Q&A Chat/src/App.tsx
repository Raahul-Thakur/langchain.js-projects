import { useMemo, useState } from "react";
import { extractPdfText } from "./lib/pdf";
import { PdfRagChat } from "./lib/rag";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
};

export default function App() {
  const [fileName, setFileName] = useState<string>("");
  const [indexingStatus, setIndexingStatus] = useState<string>("No PDF uploaded.");
  const [isIndexing, setIsIndexing] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const rag = useMemo(
    () =>
      new PdfRagChat({
        onModelProgress: (progressText) => setIndexingStatus(progressText),
      }),
    [],
  );

  async function handleFileChange(file: File | null) {
    if (!file) {
      return;
    }

    setIsIndexing(true);
    setFileName(file.name);
    setMessages([]);

    try {
      setIndexingStatus("Extracting text from PDF...");
      const text = await extractPdfText(file);
      if (!text.trim()) {
        throw new Error("No text could be extracted from this PDF.");
      }

      setIndexingStatus("Loading local model...");
      await rag.init();
      setIndexingStatus("Building embeddings and vector index...");
      const chunks = await rag.indexPdfText(text);
      setIndexingStatus(`Ready. Indexed ${chunks} chunks from ${file.name}.`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to process PDF.";
      setIndexingStatus(message);
    } finally {
      setIsIndexing(false);
    }
  }

  async function askQuestion() {
    const trimmed = question.trim();
    if (!trimmed || isAsking || isIndexing) {
      return;
    }

    setIsAsking(true);
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setQuestion("");

    try {
      const result = await rag.ask(trimmed);
      const sourceSnippets = result.sources.slice(0, 2).map((source) => source.chunk.slice(0, 200).trim());
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: result.answer,
          sources: sourceSnippets,
        },
      ]);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Question failed.";
      setMessages((prev) => [...prev, { role: "assistant", content: `Error: ${message}` }]);
    } finally {
      setIsAsking(false);
    }
  }

  return (
    <main className="app-shell">
      <section className="panel">
        <h1>PDF Q&A Chat</h1>
        <p className="subtitle">LangChain.js + pdf.js + local embeddings + local generation</p>
        <label className="upload">
          <span>Upload PDF</span>
          <input
            type="file"
            accept="application/pdf"
            onChange={(event) => handleFileChange(event.target.files?.[0] ?? null)}
            disabled={isIndexing}
          />
        </label>
        <p className="status">{indexingStatus}</p>
        {fileName ? <p className="file">Current file: {fileName}</p> : null}
      </section>

      <section className="chat">
        <div className="messages">
          {messages.length === 0 ? (
            <p className="placeholder">Upload a PDF, then ask questions about its content.</p>
          ) : (
            messages.map((msg, idx) => (
              <article key={`${msg.role}-${idx}`} className={`message ${msg.role}`}>
                <header>{msg.role === "user" ? "You" : "Assistant"}</header>
                <p>{msg.content}</p>
                {msg.sources && msg.sources.length > 0 ? (
                  <div className="sources">
                    {msg.sources.map((source, sourceIdx) => (
                      <pre key={sourceIdx}>{source}</pre>
                    ))}
                  </div>
                ) : null}
              </article>
            ))
          )}
        </div>

        <div className="composer">
          <input
            type="text"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder={isIndexing ? "Indexing PDF..." : "Ask a question about the uploaded PDF"}
            disabled={isIndexing || isAsking}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                void askQuestion();
              }
            }}
          />
          <button onClick={() => void askQuestion()} disabled={isIndexing || isAsking || !question.trim()}>
            {isAsking ? "Thinking..." : "Ask"}
          </button>
        </div>
      </section>
    </main>
  );
}

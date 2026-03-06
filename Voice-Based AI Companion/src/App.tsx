import { useMemo, useState } from "react";
import { VoiceCompanion } from "./lib/companion";
import { isSpeechRecognitionSupported, speakText, stopSpeaking, transcribeOnce } from "./lib/voice";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export default function App() {
  const [status, setStatus] = useState("Ready");
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [textInput, setTextInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [errorText, setErrorText] = useState("");

  const companion = useMemo(
    () =>
      new VoiceCompanion((progress) => {
        setStatus(progress);
      }),
    [],
  );

  async function ensureReady(): Promise<void> {
    setStatus("Loading local LLM...");
    await companion.initialize();
    setStatus(`Model ready: ${companion.getModelName()}`);
  }

  async function runTurn(userText: string): Promise<void> {
    const trimmed = userText.trim();
    if (!trimmed || isListening || isThinking) {
      return;
    }

    setErrorText("");
    setIsThinking(true);
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);

    const history = messages.map((msg) => `${msg.role}: ${msg.content}`);

    try {
      await ensureReady();
      setStatus("Thinking...");
      const answer = await companion.respond(trimmed, history);

      setMessages((prev) => [...prev, { role: "assistant", content: answer }]);
      setStatus("Speaking response...");
      setIsSpeaking(true);
      await speakText(answer);
      setStatus("Ready");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Voice companion request failed.";
      setErrorText(message);
      setStatus("Failed");
    } finally {
      setIsSpeaking(false);
      setIsThinking(false);
    }
  }

  async function handleVoiceInput(): Promise<void> {
    if (!isSpeechRecognitionSupported()) {
      setErrorText("Speech recognition is unavailable in this browser. Use text input instead.");
      return;
    }

    if (isListening || isThinking) {
      return;
    }

    setErrorText("");
    setIsListening(true);
    setStatus("Listening...");

    try {
      const transcript = await transcribeOnce("en-US");
      setTextInput(transcript);
      setStatus("Transcribed. Generating response...");
      await runTurn(transcript);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Voice capture failed.";
      setErrorText(message);
      setStatus("Ready");
    } finally {
      setIsListening(false);
    }
  }

  return (
    <main className="app-shell">
      <section className="control-panel">
        <h1>Voice-Based AI Companion</h1>
        <p className="subtitle">LangChain.js async pipeline + Web Speech API + local WebLLM</p>

        <div className="status-card">
          <p>
            <strong>Status:</strong> {status}
          </p>
          <p>
            <strong>Speech-to-text:</strong> {isSpeechRecognitionSupported() ? "Supported" : "Not supported"}
          </p>
        </div>

        <div className="actions-grid">
          <button onClick={() => void handleVoiceInput()} disabled={isListening || isThinking}>
            {isListening ? "Listening..." : "Speak"}
          </button>

          <button
            className="secondary"
            onClick={() => {
              stopSpeaking();
              setIsSpeaking(false);
              setStatus("Ready");
            }}
            disabled={!isSpeaking}
          >
            Stop Voice
          </button>

          <button className="ghost" onClick={() => void ensureReady()} disabled={isListening || isThinking}>
            Warm Up Model
          </button>
        </div>

        <div className="text-input-card">
          <label htmlFor="manualInput">Text fallback</label>
          <textarea
            id="manualInput"
            rows={4}
            value={textInput}
            onChange={(event) => setTextInput(event.target.value)}
            placeholder="Type your message if microphone is unavailable"
            disabled={isThinking || isListening}
          />
          <button onClick={() => void runTurn(textInput)} disabled={!textInput.trim() || isThinking || isListening}>
            {isThinking ? "Thinking..." : "Send"}
          </button>
        </div>

        {errorText ? <p className="error">{errorText}</p> : null}
      </section>

      <section className="chat-panel">
        {messages.length === 0 ? (
          <p className="empty">Click Speak and ask something like: "Plan my day in 3 priorities."</p>
        ) : (
          messages.map((message, index) => (
            <article key={`${message.role}-${index}`} className={`message ${message.role}`}>
              <header>{message.role === "user" ? "You" : "Companion"}</header>
              <p>{message.content}</p>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
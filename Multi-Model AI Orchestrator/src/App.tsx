import { useMemo, useState } from "react";
import { MultiModelOrchestrator } from "./lib/chains/orchestrator";
import type { OrchestratorResult, RunMode } from "./lib/types";
import { getConfiguredModels } from "./lib/models";

const SAMPLE_CONTEXT = [
  "Product options:",
  "- Option A: Lowest cost, limited integrations, basic analytics.",
  "- Option B: Mid cost, strong integrations, good analytics, moderate setup effort.",
  "- Option C: Highest cost, advanced analytics, enterprise controls, longest setup.",
  "Team constraints:",
  "- Budget is limited this quarter.",
  "- Team needs launch in under 6 weeks.",
  "- Security review is required for any external data sharing.",
].join("\n");

export default function App(): JSX.Element {
  const configured = getConfiguredModels();
  const [context, setContext] = useState<string>(SAMPLE_CONTEXT);
  const [question, setQuestion] = useState<string>("Which option should we choose and why?");
  const [mode, setMode] = useState<RunMode>("hybrid");
  const [status, setStatus] = useState<string>("Idle");
  const [running, setRunning] = useState<boolean>(false);
  const [result, setResult] = useState<OrchestratorResult | null>(null);
  const [error, setError] = useState<string>("");

  const orchestrator = useMemo(() => new MultiModelOrchestrator((text) => setStatus(text)), []);

  async function run(): Promise<void> {
    if (!context.trim() || !question.trim()) {
      setError("Please provide both context and question.");
      return;
    }

    setRunning(true);
    setError("");
    setResult(null);
    setStatus("Starting orchestration...");

    try {
      const output = await orchestrator.invoke({
        context,
        question,
        mode,
      });
      setResult(output);
      setStatus("Completed");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown orchestration error.";
      setError(message);
      setStatus("Failed");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="page">
      <header className="header">
        <h1>Multi-Model AI Orchestrator</h1>
        <p>
          Local model: <code>{configured.localModel}</code> | API model: <code>{configured.apiModel}</code>
        </p>
      </header>

      <main className="grid">
        <section className="panel">
          <h2>Input</h2>
          <label htmlFor="context">Context</label>
          <textarea
            id="context"
            value={context}
            onChange={(e) => setContext(e.target.value)}
            rows={12}
            placeholder="Paste long context/document text..."
          />

          <label htmlFor="question">Question</label>
          <textarea
            id="question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            rows={4}
            placeholder="Ask what should be reasoned from this context..."
          />

          <div className="modeRow">
            <label>
              <input type="radio" name="mode" value="hybrid" checked={mode === "hybrid"} onChange={() => setMode("hybrid")} />
              Hybrid
            </label>
            <label>
              <input type="radio" name="mode" value="local" checked={mode === "local"} onChange={() => setMode("local")} />
              Local only
            </label>
            <label>
              <input type="radio" name="mode" value="api" checked={mode === "api"} onChange={() => setMode("api")} />
              API only
            </label>
          </div>

          <button disabled={running} onClick={() => void run()}>
            {running ? "Running..." : "Run Orchestration"}
          </button>

          <p className="status">Status: {status}</p>
          {error ? <p className="error">{error}</p> : null}
        </section>

        <section className="panel">
          <h2>Output</h2>
          {!result ? <p className="muted">Run the orchestrator to view results.</p> : null}

          {result ? (
            <>
              <article className="block">
                <h3>Final Answer</h3>
                <p>{result.finalAnswer}</p>
              </article>

              <article className="block">
                <h3>Routing</h3>
                <p><strong>Requested:</strong> {result.route.requestedMode}</p>
                <p><strong>Effective:</strong> {result.route.effectiveMode}</p>
                <p><strong>Reason:</strong> {result.route.reason}</p>
              </article>

              <article className="block">
                <h3>Local Output</h3>
                {result.localOutput ? (
                  <>
                    <p><strong>Summary:</strong> {result.localOutput.summary}</p>
                    <p><strong>Key facts:</strong></p>
                    <ul>
                      {result.localOutput.keyFacts.map((fact, idx) => (
                        <li key={`fact-${idx}`}>{fact}</li>
                      ))}
                    </ul>
                    <p><strong>Entities:</strong> {result.localOutput.entities.join(", ") || "(none)"}</p>
                  </>
                ) : (
                  <p className="muted">No local branch output.</p>
                )}
              </article>

              <article className="block">
                <h3>API Output</h3>
                {result.apiOutput ? <p>{result.apiOutput}</p> : <p className="muted">No API branch output.</p>}
              </article>

              <article className="block">
                <h3>Trace</h3>
                <ul>
                  {result.trace.map((step, idx) => (
                    <li key={`trace-${idx}`}>{step}</li>
                  ))}
                </ul>
              </article>
            </>
          ) : null}
        </section>
      </main>
    </div>
  );
}

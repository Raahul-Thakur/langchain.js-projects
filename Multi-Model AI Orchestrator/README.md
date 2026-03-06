# Multi-Model AI Orchestrator

A hybrid LangChain.js application that routes tasks between:

- local model (`ChatWebLLM`) for summarization/extraction
- API model (`ChatOpenAI`) for deeper reasoning
- final combiner that returns one answer

## 1. Prerequisites

Install before running:

- Node.js 18+ (Node 20+ recommended)
- npm 9+
- Modern Chromium-based browser (recommended for WebLLM)

Check versions:

```bash
node -v
npm -v
```

## 2. Open project

```bash
cd "d:\Rahul\Other\langchain.js\Multi-Model AI Orchestrator"
```

## 3. Install dependencies

```bash
npm install
```

This installs React, Vite, LangChain packages, OpenAI integration, and WebLLM runtime.

## 4. Configure environment variables

Create `.env` from template:

```bash
copy .env.example .env
```

Then edit `.env`:

```env
VITE_WEBLLM_MODEL=Llama-3.2-1B-Instruct-q4f32_1-MLC
VITE_WEBLLM_TEMPERATURE=0.2
VITE_OPENAI_API_KEY=your_openai_api_key_here
VITE_OPENAI_MODEL=gpt-4o-mini
VITE_REASONING_TEMPERATURE=0.2
```

Variable details:

- `VITE_WEBLLM_MODEL`: local model loaded in browser
- `VITE_WEBLLM_TEMPERATURE`: local branch creativity
- `VITE_OPENAI_API_KEY`: required for API-only and full hybrid behavior
- `VITE_OPENAI_MODEL`: API reasoning model
- `VITE_REASONING_TEMPERATURE`: API branch creativity

Important:

- If `VITE_OPENAI_API_KEY` is missing:
  - `api` mode cannot run as intended
  - `hybrid` mode falls back to local processing

## 5. Run in development

```bash
npm run dev
```

Vite prints a local URL (typically `http://localhost:5173`). Open it in browser.

## 6. How to use the app

1. Paste or type source context in the **Context** box.
2. Enter the question in **Question**.
3. Choose run mode:
   - `Hybrid`: local preprocess + API reasoning + combine
   - `Local only`: only local summary/extraction
   - `API only`: reasoning via API branch
4. Click **Run Orchestration**.
5. Review outputs:
   - Final Answer
   - Routing info (requested vs effective mode)
   - Local Output (summary, key facts, entities)
   - API Output
   - Trace list

## 7. Build for production

```bash
npm run build
```

Output is generated in `dist/`.

## 8. Preview production build

```bash
npm run preview
```

Use this to validate the final bundled app locally.

## 9. Scripts reference

- `npm run dev` - start dev server
- `npm run build` - production build
- `npm run preview` - preview production build

## 10. Troubleshooting

### A) API key error

Symptom:

- Error mentioning missing `VITE_OPENAI_API_KEY`

Fix:

1. Ensure `.env` exists in project root.
2. Set a valid key.
3. Restart dev server.

### B) Local model loads slowly on first run

Cause:

- WebLLM downloads/initializes model assets.

Fix:

- Wait for status updates.
- Keep browser tab open so cache can be reused.

### C) Build warnings about chunk size

Cause:

- WebLLM and LLM-related packages increase bundle size.

Impact:

- Warning is common and non-fatal.

Optional improvement:

- Add dynamic imports/code-splitting for local branch modules.

### D) `npm install` issues on Windows

If dependency state becomes inconsistent:

```bash
rmdir /s /q node_modules
del package-lock.json
npm install
```

Then rerun build.

## 11. Security note

This is a frontend demo. Any `VITE_*` variable is exposed to browser runtime.

For production:

- move API calls to backend
- keep provider keys server-side
- expose only your controlled API routes to frontend

## 12. Project structure

```text
Multi-Model AI Orchestrator/
  .env.example
  index.html
  package.json
  README.md
  task.md
  tsconfig.app.json
  tsconfig.json
  tsconfig.node.json
  vite.config.ts
  src/
    main.tsx
    App.tsx
    styles.css
    vite-env.d.ts
    lib/
      types.ts
      models.ts
      chains/
        localChain.ts
        apiChain.ts
        orchestrator.ts
```

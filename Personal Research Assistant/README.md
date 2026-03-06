# Personal Research Assistant (LangChain.js + Browser Tools)

This project is a browser-based research chatbot built with React + LangChain.js.

It can:

- Search the web for a query (Wikipedia search API via browser fetch)
- Fetch and summarize multiple sources
- Keep multi-turn chat context with LangChain memory
- Return answers with cited source URLs

## 1. Project Overview

- Frontend: React + TypeScript + Vite
- Agent framework: LangChain.js (`createOpenAIToolsAgent` + `AgentExecutor`)
- LLM provider: OpenAI via `@langchain/openai`
- Tools: custom browser `fetch` tools in `src/lib/tools.ts`
- Memory: `BufferMemory` in `src/lib/agent.ts`

## 2. Prerequisites

Install these first:

- Node.js 18+ (Node 20 recommended)
- npm 9+

Check versions:

```bash
node -v
npm -v
```

## 3. Open the Project

From terminal:

```bash
cd "d:\Rahul\Other\langchain.js\Personal Research Assistant"
```

## 4. Install Dependencies

```bash
npm install
```

This installs React, Vite, LangChain, OpenAI SDK wrapper, and TypeScript tooling.

## 5. Configure Environment Variables

Create `.env` from template:

```bash
copy .env.example .env
```

Then open `.env` and set:

```env
VITE_OPENAI_API_KEY=your_real_openai_api_key
VITE_OPENAI_MODEL=gpt-4o-mini
```

Notes:

- `VITE_OPENAI_API_KEY` is required.
- `VITE_OPENAI_MODEL` is optional. If omitted, app uses `gpt-4o-mini`.
- `VITE_` prefix is required in Vite apps for browser exposure.

## 6. Start Development Server

```bash
npm run dev
```

Vite will print a local URL, usually:

- `http://localhost:5173`

Open that in your browser.

## 7. Use the App

1. Enter a research query in the text area.
2. Click `Research`.
3. The agent will:
   - call `search_web`
   - call `fetch_source_summary` for selected titles
   - synthesize final answer with source links
4. Review:
   - final answer
   - Sources section (URLs)
   - Tool trace (expand details)
5. Use `Clear Memory` to reset LangChain conversation memory.

## 8. Build and Preview Production

Build:

```bash
npm run build
```

Preview the build locally:

```bash
npm run preview
```

## 9. Available npm Scripts

- `npm run dev` -> start Vite dev server
- `npm run build` -> create production build in `dist/`
- `npm run preview` -> serve production build locally

## 10. Expected Runtime Behavior

- First query may take longer due to model API call.
- Follow-up questions can rely on previous chat context (memory enabled).
- Assistant should include source URLs in response.

## 11. Troubleshooting

### A) "Missing VITE_OPENAI_API_KEY in environment"

Cause: API key not configured.

Fix:

1. Ensure `.env` exists in project root.
2. Add valid `VITE_OPENAI_API_KEY`.
3. Restart `npm run dev`.

### B) Network/API errors from OpenAI

Cause: invalid key, quota/billing issue, model access restrictions, or network issue.

Fix:

- Verify OpenAI API key
- Check model name in `.env`
- Try `VITE_OPENAI_MODEL=gpt-4o-mini`
- Retry after confirming internet access

### C) CORS or source-fetch issues

Cause: third-party API restrictions or temporary endpoint issue.

Fix:

- Retry query
- Use a more specific query
- If needed, replace tool endpoints in `src/lib/tools.ts`

### D) Port already in use

Cause: another app is using default Vite port.

Fix:

- Stop conflicting process, or
- Start Vite on another port:

```bash
npm run dev -- --port 4173
```

## 12. Security Note

This demo runs fully in frontend, so browser users can inspect `VITE_OPENAI_API_KEY`.

For production:

- move model calls to a backend
- keep provider keys on server only
- expose only controlled APIs to frontend

## 13. Folder Structure

```text
Personal Research Assistant/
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
    lib/
      agent.ts
      tools.ts
```

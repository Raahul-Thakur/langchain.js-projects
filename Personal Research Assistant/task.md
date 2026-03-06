# Task Documentation: Personal Research Assistant

This file documents each project file and how the overall system works.

## 1. High-Level Flow

User query flow:

1. User enters a question in `src/App.tsx`.
2. `App.tsx` calls `ResearchAssistantAgent.research(query)` from `src/lib/agent.ts`.
3. Agent uses LangChain Tools from `src/lib/tools.ts`:
   - `search_web`
   - `fetch_source_summary`
4. Agent composes final response using LLM.
5. Response is shown in chat UI with source URLs + tool trace.
6. Conversation is stored in `BufferMemory` for follow-up context.

---

## 2. File-by-File Explanation

### `package.json`

Purpose:

- Defines project metadata
- Lists dependencies/devDependencies
- Defines run scripts (`dev`, `build`, `preview`)

Key runtime dependencies:

- `langchain`
- `@langchain/core`
- `@langchain/openai`
- `react`, `react-dom`
- `zod` (tool input schemas)

### `.env.example`

Purpose:

- Template environment file
- Documents required runtime variables

Variables:

- `VITE_OPENAI_API_KEY` (required)
- `VITE_OPENAI_MODEL` (optional)

### `index.html`

Purpose:

- Vite HTML entry file
- Hosts root element `<div id="root"></div>`
- Loads `src/main.tsx`

### `vite.config.ts`

Purpose:

- Vite configuration
- Enables React plugin (`@vitejs/plugin-react`)

### `tsconfig.json`

Purpose:

- TypeScript workspace-level config references
- Points to app and node tsconfigs

### `tsconfig.app.json`

Purpose:

- TypeScript compile settings for browser app source (`src/`)
- Strict typing and React JSX settings

### `tsconfig.node.json`

Purpose:

- TypeScript settings for Node-side config files like `vite.config.ts`

### `src/main.tsx`

Purpose:

- React application bootstrap
- Creates root and renders `<App />`
- Imports global styles

### `src/styles.css`

Purpose:

- Global UI styling
- Layout for left panel and chat panel
- Message, source list, and tool trace styles
- Responsive behavior for smaller screens

### `src/App.tsx`

Purpose:

- Main UI and interaction logic

Main responsibilities:

- Holds local UI state:
  - query input
  - status text
  - loading state
  - chat messages
  - error text
- Instantiates `ResearchAssistantAgent`
- Sends user queries via `handleResearch()`
- Displays assistant responses, source links, and tool trace
- Clears conversation memory via `clearChat()`

### `src/lib/tools.ts`

Purpose:

- Defines custom LangChain tools used by the agent

Tools implemented:

1. `search_web`
   - Calls Wikipedia search API
   - Returns normalized search results (`title`, `snippet`, `url`)

2. `fetch_source_summary`
   - Calls Wikipedia summary API for a selected title
   - Returns article summary and canonical URL

Implementation details:

- Uses `tool()` from `@langchain/core/tools`
- Uses `zod` schemas for validated structured tool inputs
- Returns JSON strings for easy agent consumption

### `src/lib/agent.ts`

Purpose:

- Encapsulates LangChain agent setup and research execution

Core components:

- `ChatOpenAI`: LLM client
- `BufferMemory`: stores chat history across turns
- `createOpenAIToolsAgent`: builds tool-calling agent
- `AgentExecutor`: runs agent + tools

Main methods:

- `research(query)`
  - invokes agent
  - returns final answer
  - extracts URLs
  - captures intermediate tool steps as trace

- `clearHistory()`
  - clears BufferMemory

- `getHistoryMessages()`
  - returns current stored chat history

### `README.md`

Purpose:

- User runbook
- Setup, run, build, usage, and troubleshooting instructions

---

## 3. Architecture Notes

- This is a frontend-only demo architecture.
- Tool calls happen in-browser via `fetch`.
- LLM calls use API key exposed to browser environment variables.
- Suitable for learning/prototyping; not suitable for production key security.

---

## 4. Suggested Production Improvements

1. Move LLM calls to backend API.
2. Keep secret keys on server.
3. Add request rate limiting.
4. Add source diversity (news APIs, academic APIs, etc.).
5. Add persistent memory store (DB/session) instead of in-memory-only behavior.
6. Add tests for tool outputs and UI integration.

---

## 5. Quick Start Reminder

```bash
cd "d:\Rahul\Other\langchain.js\Personal Research Assistant"
npm install
copy .env.example .env
npm run dev
```

Then open the local URL shown in terminal.

# Task Documentation: Multi-Model AI Orchestrator

## Goal

Build a production-style hybrid AI application with LangChain.js where:

- local inference handles low-cost, privacy-friendly preprocessing (summary + extraction)
- API inference handles higher-complexity reasoning
- a final combiner returns one coherent answer from both branches

This project demonstrates model orchestration rather than single-model prompting.

## Why this architecture

A single model usually forces a tradeoff:

- local-only: lower cost and better privacy, but weaker reasoning depth
- API-only: stronger reasoning, but paid usage and higher latency

This app uses a middle path:

1. local branch creates structured evidence quickly
2. API branch reasons over evidence when needed
3. final chain merges both outputs into an answer users can trust

## Runtime flow (end-to-end)

1. User enters context + question in the UI and chooses mode (`hybrid`, `local`, or `api`).
2. `orchestrator.ts` selects an effective route.
3. Local branch (`localChain.ts`) may run:
   - short contextual summary
   - structured extraction (`key_facts`, `entities`)
4. API branch (`apiChain.ts`) may run:
   - deeper reasoning using question + context + local evidence
5. Combiner step (inside orchestrator) synthesizes final answer.
6. UI prints:
   - final answer
   - local output
   - API output
   - route metadata and execution trace

## File-by-file explanation

### Root configuration

### `package.json`

- Declares project metadata and scripts.
- Key scripts:
  - `npm run dev` starts Vite dev server
  - `npm run build` creates production bundle
  - `npm run preview` serves built app
- Main runtime dependencies:
  - `@langchain/core` for runnables/chains/prompts
  - `@langchain/community` for `ChatWebLLM`
  - `@langchain/openai` for `ChatOpenAI`
  - `@mlc-ai/web-llm` runtime for browser local LLM

### `.env.example`

- Documents runtime configuration keys.
- Used as template to create `.env`.

### `index.html`

- Minimal Vite host page.
- Provides `<div id="root"></div>` mount target for React app.

### `vite.config.ts`

- Enables React plugin in Vite.
- Keeps build/dev config simple and default.

### `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`

- TypeScript project references and strict compiler options.
- Split app/browser config from node/tooling config.

## Source files

### `src/main.tsx`

- React entrypoint.
- Mounts `App` and imports global stylesheet.

### `src/styles.css`

- Layout and visual styles for two-column desktop and stacked mobile layout.
- Styles input panel, output blocks, status/error states, and trace lists.

### `src/App.tsx`

Main UI controller:

- holds state (`context`, `question`, `mode`, `status`, `result`, `error`)
- instantiates `MultiModelOrchestrator`
- executes orchestration via `run()`
- renders:
  - input context/question
  - mode selection (`hybrid` / `local` / `api`)
  - final answer + branch outputs + route trace

### `src/lib/types.ts`

Central type contracts for orchestrator data:

- `RunMode`
- `LocalOutput`
- `RouteInfo`
- `OrchestratorInput`
- `OrchestratorResult`

These keep chain interfaces explicit and easier to refactor.

### `src/lib/models.ts`

Model bootstrap and config access:

- local model singleton (`ChatWebLLM`) to avoid reinitializing each call
- local model initialization with progress callback
- API model factory (`ChatOpenAI`) with env validation
- helper exposing configured model names for UI display

### `src/lib/chains/localChain.ts`

Local preprocessing chain:

- initializes local model if not ready
- runs two runnables:
  - summary runnable (short answer-focused summary)
  - extraction runnable (JSON extraction)
- combines both using `RunnableMap`
- safely parses extraction JSON (`safeParseExtraction`) to prevent runtime crashes on malformed output

### `src/lib/chains/apiChain.ts`

API reasoning chain:

- uses `ChatOpenAI`
- includes local summary/facts/entities in prompt when available
- produces a single reasoning string used by combiner step

### `src/lib/chains/orchestrator.ts`

Core orchestration engine:

- `chooseRoute()` determines effective mode from user choice + API key availability + query intent hints
- `routeStep` records route decision
- `executeStep` runs local and/or API branches
- `combineStep` chooses combiner model and synthesizes final answer
- returns structured response with trace entries for observability

## Mode behavior

- `local`
  - runs local branch only
  - no API key required
- `api`
  - runs API branch only
  - if API key missing, falls back to local and records reason
- `hybrid`
  - runs local then API, then combined final output
  - if API key missing, degrades gracefully to local

## What to evaluate in this project

- orchestration quality (branching decisions and merge quality)
- practical cost/privacy tradeoff knobs
- chain composability and maintainability
- user-visible traceability of model decisions

import { ChatWebLLM } from "@langchain/community/chat_models/webllm";
import { ChatOpenAI } from "@langchain/openai";

const DEFAULT_WEBLLM_MODEL = import.meta.env.VITE_WEBLLM_MODEL ?? "Llama-3.2-1B-Instruct-q4f32_1-MLC";
const DEFAULT_WEBLLM_TEMPERATURE = Number(import.meta.env.VITE_WEBLLM_TEMPERATURE ?? "0.2");
const DEFAULT_OPENAI_MODEL = import.meta.env.VITE_OPENAI_MODEL ?? "gpt-4o-mini";
const DEFAULT_REASONING_TEMPERATURE = Number(import.meta.env.VITE_REASONING_TEMPERATURE ?? "0.2");

type ProgressUpdate = { text?: string; progress: number };

let localModelSingleton: ChatWebLLM | null = null;
let localInitPromise: Promise<void> | null = null;

export function getLocalModel(): ChatWebLLM {
  if (localModelSingleton) {
    return localModelSingleton;
  }

  localModelSingleton = new ChatWebLLM({
    model: DEFAULT_WEBLLM_MODEL,
    chatOptions: {
      temperature: Number.isFinite(DEFAULT_WEBLLM_TEMPERATURE) ? DEFAULT_WEBLLM_TEMPERATURE : 0.2,
      top_p: 0.9,
    },
  });

  return localModelSingleton;
}

export async function initializeLocalModel(onProgress?: (text: string) => void): Promise<void> {
  if (localInitPromise) {
    await localInitPromise;
    return;
  }

  const local = getLocalModel();
  localInitPromise = local.initialize((update: ProgressUpdate) => {
    const text = typeof update.text === "string" && update.text.length > 0
      ? update.text
      : `Loading local model ${Math.round(update.progress * 100)}%`;
    onProgress?.(text);
  });

  await localInitPromise;
}

export function getApiModel(): ChatOpenAI {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing VITE_OPENAI_API_KEY. API mode requires an API key.");
  }

  return new ChatOpenAI({
    apiKey,
    model: DEFAULT_OPENAI_MODEL,
    temperature: Number.isFinite(DEFAULT_REASONING_TEMPERATURE) ? DEFAULT_REASONING_TEMPERATURE : 0.2,
  });
}

export function getConfiguredModels(): { localModel: string; apiModel: string } {
  return {
    localModel: DEFAULT_WEBLLM_MODEL,
    apiModel: DEFAULT_OPENAI_MODEL,
  };
}

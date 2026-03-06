import { DEFAULT_CHAT_MODEL, DEFAULT_OLLAMA_BASE_URL } from "../utils/constants";

export interface ChatProvider {
  complete(prompt: string): Promise<string>;
}

interface OllamaGenerateResponse {
  response: string;
}

class OllamaChatProvider implements ChatProvider {
  constructor(
    private baseUrl: string = DEFAULT_OLLAMA_BASE_URL,
    private model: string = DEFAULT_CHAT_MODEL
  ) {}

  async complete(prompt: string): Promise<string> {
    const res = await fetch(`${this.baseUrl}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: this.model,
        prompt,
        stream: false
      })
    });
    if (!res.ok) {
      throw new Error(`LLM request failed: ${res.status}`);
    }
    const json = (await res.json()) as OllamaGenerateResponse;
    return json.response.trim();
  }
}

export function createChatProvider(): ChatProvider {
  return new OllamaChatProvider();
}

import { DEFAULT_EMBED_MODEL, DEFAULT_OLLAMA_BASE_URL } from "../utils/constants";

export interface EmbeddingProvider {
  embedDocuments(texts: string[]): Promise<number[][]>;
  embedQuery(text: string): Promise<number[]>;
}

interface OllamaEmbeddingResponse {
  embedding: number[];
}

class OllamaEmbeddingProvider implements EmbeddingProvider {
  constructor(
    private baseUrl: string = DEFAULT_OLLAMA_BASE_URL,
    private model: string = DEFAULT_EMBED_MODEL
  ) {}

  async embedDocuments(texts: string[]): Promise<number[][]> {
    const result: number[][] = [];
    for (const text of texts) {
      result.push(await this.embedQuery(text));
    }
    return result;
  }

  async embedQuery(text: string): Promise<number[]> {
    const res = await fetch(`${this.baseUrl}/api/embeddings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: this.model,
        prompt: text
      })
    });
    if (!res.ok) {
      throw new Error(`Embedding request failed: ${res.status}`);
    }
    const json = (await res.json()) as OllamaEmbeddingResponse;
    return json.embedding;
  }
}

export function createEmbeddingProvider(): EmbeddingProvider {
  return new OllamaEmbeddingProvider();
}

import { ChatPromptTemplate } from "@langchain/core/prompts";
import { RunnableSequence } from "@langchain/core/runnables";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatWebLLM } from "@langchain/community/chat_models/webllm";

type ProgressUpdate = { text?: string; progress: number };

const DEFAULT_MODEL = import.meta.env.VITE_WEBLLM_MODEL ?? "Llama-3.2-1B-Instruct-q4f32_1-MLC";
const DEFAULT_TEMPERATURE = Number(import.meta.env.VITE_WEBLLM_TEMPERATURE ?? "0.3");

export class VoiceCompanion {
  private readonly llm: ChatWebLLM;
  private readonly chain: RunnableSequence<{ input: string; history: string }, string>;
  private initialized = false;

  constructor(private readonly onModelProgress?: (text: string) => void) {
    this.llm = new ChatWebLLM({
      model: DEFAULT_MODEL,
      chatOptions: {
        temperature: Number.isFinite(DEFAULT_TEMPERATURE) ? DEFAULT_TEMPERATURE : 0.3,
        top_p: 0.9,
      },
    });

    const prompt = ChatPromptTemplate.fromMessages([
      [
        "system",
        [
          "You are a concise, helpful voice assistant.",
          "Keep answers clear and easy to listen to.",
          "If there is prior context, use it when relevant.",
        ].join("\n"),
      ],
      ["human", "Conversation so far:\n{history}\n\nUser: {input}"] ,
    ]);

    this.chain = RunnableSequence.from([prompt, this.llm, new StringOutputParser()]);
  }

  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    await this.llm.initialize((progress: ProgressUpdate) => {
      const text =
        typeof progress.text === "string" && progress.text.length > 0
          ? progress.text
          : `Loading model ${Math.round(progress.progress * 100)}%`;
      this.onModelProgress?.(text);
    });
    this.initialized = true;
  }

  async respond(input: string, history: string[]): Promise<string> {
    if (!this.initialized) {
      await this.initialize();
    }

    return this.chain.invoke({
      input,
      history: history.slice(-8).join("\n"),
    });
  }

  getModelName(): string {
    return DEFAULT_MODEL;
  }
}
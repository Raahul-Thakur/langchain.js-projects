import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { RunnableLambda, RunnableMap, RunnableSequence } from "@langchain/core/runnables";
import { getLocalModel, initializeLocalModel } from "../models";
import type { LocalOutput } from "../types";

type ChainInput = {
  context: string;
  question: string;
};

function safeParseExtraction(raw: string): { keyFacts: string[]; entities: string[] } {
  try {
    const parsed = JSON.parse(raw) as { key_facts?: unknown; entities?: unknown };
    const keyFacts = Array.isArray(parsed.key_facts) ? parsed.key_facts.filter((x): x is string => typeof x === "string") : [];
    const entities = Array.isArray(parsed.entities) ? parsed.entities.filter((x): x is string => typeof x === "string") : [];
    return { keyFacts, entities };
  } catch {
    return { keyFacts: [], entities: [] };
  }
}

export class LocalChain {
  constructor(private readonly onProgress?: (text: string) => void) {}

  async invoke(input: ChainInput): Promise<LocalOutput> {
    await initializeLocalModel(this.onProgress);
    const local = getLocalModel();

    const summaryPrompt = ChatPromptTemplate.fromMessages([
      [
        "system",
        [
          "You summarize user-provided context.",
          "Return a concise summary in at most 120 words.",
          "Keep only details relevant to answering the question.",
        ].join("\n"),
      ],
      ["human", "Question:\n{question}\n\nContext:\n{context}"],
    ]);

    const extractPrompt = ChatPromptTemplate.fromMessages([
      [
        "system",
        [
          "Extract useful structured evidence.",
          "Return strict JSON only with this schema:",
          '{"key_facts": string[], "entities": string[]}',
          "Do not include markdown fences.",
        ].join("\n"),
      ],
      ["human", "Question:\n{question}\n\nContext:\n{context}"],
    ]);

    const summaryChain = RunnableSequence.from([
      summaryPrompt,
      local,
      new StringOutputParser(),
      RunnableLambda.from((text: string) => text.trim()),
    ]);

    const extractionChain = RunnableSequence.from([
      extractPrompt,
      local,
      new StringOutputParser(),
      RunnableLambda.from((raw: string) => safeParseExtraction(raw.trim())),
    ]);

    const combined = RunnableMap.from({
      summary: summaryChain,
      extraction: extractionChain,
    });

    const result = await combined.invoke(input);

    return {
      summary: result.summary,
      keyFacts: result.extraction.keyFacts,
      entities: result.extraction.entities,
    };
  }
}

import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { RunnableSequence } from "@langchain/core/runnables";
import { getApiModel } from "../models";
import type { LocalOutput } from "../types";

type ApiInput = {
  context: string;
  question: string;
  localOutput: LocalOutput | null;
};

export class ApiChain {
  async invoke(input: ApiInput): Promise<string> {
    const model = getApiModel();

    const prompt = ChatPromptTemplate.fromMessages([
      [
        "system",
        [
          "You are the reasoning branch in a hybrid AI orchestrator.",
          "Use local extraction/summary when present as trusted evidence.",
          "Resolve ambiguity, compare options, and provide an actionable answer.",
          "Be concise but complete.",
        ].join("\n"),
      ],
      [
        "human",
        [
          "Question:\n{question}",
          "\nContext:\n{context}",
          "\nLocal summary:\n{localSummary}",
          "\nLocal key facts:\n{localFacts}",
          "\nLocal entities:\n{localEntities}",
        ].join("\n"),
      ],
    ]);

    const chain = RunnableSequence.from([
      prompt,
      model,
      new StringOutputParser(),
    ]);

    return chain.invoke({
      question: input.question,
      context: input.context,
      localSummary: input.localOutput?.summary ?? "(none)",
      localFacts: input.localOutput?.keyFacts.join("\n- ") ?? "(none)",
      localEntities: input.localOutput?.entities.join(", ") ?? "(none)",
    });
  }
}

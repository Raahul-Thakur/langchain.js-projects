import { AgentExecutor, createOpenAIToolsAgent } from "langchain/agents";
import { BufferMemory } from "langchain/memory";
import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import type { BaseMessage } from "@langchain/core/messages";
import { researchTools } from "./tools";

export type ResearchResult = {
  answer: string;
  sources: string[];
  toolTrace: string[];
};

export class ResearchAssistantAgent {
  private readonly llm: ChatOpenAI;
  private readonly memory: BufferMemory;
  private executor: AgentExecutor | null = null;

  constructor(apiKey: string, model: string) {
    if (!apiKey) {
      throw new Error("Missing VITE_OPENAI_API_KEY in environment.");
    }

    this.llm = new ChatOpenAI({
      apiKey,
      model,
      temperature: 0.2,
    });

    this.memory = new BufferMemory({
      memoryKey: "chat_history",
      inputKey: "input",
      outputKey: "output",
      returnMessages: true,
    });
  }

  private async getExecutor(): Promise<AgentExecutor> {
    if (this.executor) {
      return this.executor;
    }

    const prompt = ChatPromptTemplate.fromMessages([
      [
        "system",
        [
          "You are a personal research assistant.",
          "Use tools for factual claims, summarize across multiple sources, and keep answers concise but complete.",
          "When possible, use at least two sources before finalizing.",
          "Finish every response with a 'Sources:' section containing plain URLs.",
          "If evidence is weak or conflicting, say so explicitly.",
        ].join("\n"),
      ],
      new MessagesPlaceholder("chat_history"),
      ["human", "{input}"],
      new MessagesPlaceholder("agent_scratchpad"),
    ]);

    const agent = await createOpenAIToolsAgent({
      llm: this.llm,
      tools: researchTools,
      prompt,
    });

    this.executor = new AgentExecutor({
      agent,
      tools: researchTools,
      memory: this.memory,
      returnIntermediateSteps: true,
      maxIterations: 6,
    });

    return this.executor;
  }

  async research(query: string): Promise<ResearchResult> {
    const executor = await this.getExecutor();
    const response = await executor.invoke({ input: query });

    const answer = typeof response.output === "string" ? response.output : JSON.stringify(response.output);

    const intermediateSteps = Array.isArray(response.intermediateSteps) ? response.intermediateSteps : [];
    const trace = intermediateSteps.map((step) => {
      const toolName = step.action.tool;
      const input = typeof step.action.toolInput === "string" ? step.action.toolInput : JSON.stringify(step.action.toolInput);
      return `${toolName}(${input})`;
    });

    const sources = this.extractUrls(answer);

    return {
      answer,
      sources,
      toolTrace: trace,
    };
  }

  async clearHistory(): Promise<void> {
    await this.memory.clear();
  }

  async getHistoryMessages(): Promise<BaseMessage[]> {
    const values = (await this.memory.loadMemoryVariables({})) as {
      chat_history?: BaseMessage[];
    };
    return values.chat_history ?? [];
  }

  private extractUrls(text: string): string[] {
    const matches = text.match(/https?:\/\/[^\s)\]]+/g) ?? [];
    return [...new Set(matches)];
  }
}

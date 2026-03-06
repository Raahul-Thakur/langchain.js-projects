import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { RunnableLambda, RunnableSequence } from "@langchain/core/runnables";
import { getApiModel, getConfiguredModels, getLocalModel, initializeLocalModel } from "../models";
import type { OrchestratorInput, OrchestratorResult, RouteInfo, RunMode } from "../types";
import { LocalChain } from "./localChain";
import { ApiChain } from "./apiChain";

type ExecutionState = {
  input: OrchestratorInput;
  route: RouteInfo;
  trace: string[];
};

type ExecutedState = ExecutionState & {
  localOutput: Awaited<ReturnType<LocalChain["invoke"]>> | null;
  apiOutput: string | null;
};

function chooseRoute(mode: RunMode, question: string, hasApiKey: boolean): RouteInfo {
  if (mode === "local") {
    return { requestedMode: mode, effectiveMode: "local", reason: "User selected local-only mode." };
  }

  if (mode === "api") {
    if (!hasApiKey) {
      return {
        requestedMode: mode,
        effectiveMode: "local",
        reason: "API key missing, falling back to local mode.",
      };
    }
    return { requestedMode: mode, effectiveMode: "api", reason: "User selected API-only mode." };
  }

  const lower = question.toLowerCase();
  const likelyReasoning = ["compare", "tradeoff", "plan", "why", "strategy", "recommend"]
    .some((k) => lower.includes(k));

  if (!hasApiKey) {
    return {
      requestedMode: mode,
      effectiveMode: "local",
      reason: "Hybrid requested, but API key is missing.",
    };
  }

  if (likelyReasoning) {
    return {
      requestedMode: mode,
      effectiveMode: "hybrid",
      reason: "Detected reasoning-heavy query; using hybrid path.",
    };
  }

  return {
    requestedMode: mode,
    effectiveMode: "hybrid",
    reason: "Default hybrid mode to combine local and API outputs.",
  };
}

export class MultiModelOrchestrator {
  private readonly localChain: LocalChain;
  private readonly apiChain: ApiChain;

  constructor(private readonly onProgress?: (text: string) => void) {
    this.localChain = new LocalChain(onProgress);
    this.apiChain = new ApiChain();
  }

  async invoke(input: OrchestratorInput): Promise<OrchestratorResult> {
    const hasApiKey = Boolean(import.meta.env.VITE_OPENAI_API_KEY);

    const routeStep = RunnableLambda.from((payload: OrchestratorInput): ExecutionState => {
      const route = chooseRoute(payload.mode, payload.question, hasApiKey);
      return {
        input: payload,
        route,
        trace: [
          `route.requested=${route.requestedMode}`,
          `route.effective=${route.effectiveMode}`,
          `route.reason=${route.reason}`,
        ],
      };
    });

    const executeStep = RunnableLambda.from(async (state: ExecutionState): Promise<ExecutedState> => {
      const trace = [...state.trace];
      let localOutput: ExecutedState["localOutput"] = null;
      let apiOutput: string | null = null;

      if (state.route.effectiveMode === "local" || state.route.effectiveMode === "hybrid") {
        this.onProgress?.("Running local summarization and extraction...");
        localOutput = await this.localChain.invoke({
          context: state.input.context,
          question: state.input.question,
        });
        trace.push("local.done=true");
      }

      if (state.route.effectiveMode === "api" || state.route.effectiveMode === "hybrid") {
        this.onProgress?.("Running API reasoning branch...");
        apiOutput = await this.apiChain.invoke({
          context: state.input.context,
          question: state.input.question,
          localOutput,
        });
        trace.push("api.done=true");
      }

      return {
        ...state,
        trace,
        localOutput,
        apiOutput,
      };
    });

    const combineStep = RunnableLambda.from(async (state: ExecutedState): Promise<OrchestratorResult> => {
      this.onProgress?.("Combining branch outputs...");

      const configured = getConfiguredModels();

      const canUseApiCombiner = state.route.effectiveMode !== "local" && Boolean(import.meta.env.VITE_OPENAI_API_KEY);
      const combinerModel = canUseApiCombiner ? getApiModel() : getLocalModel();
      if (!canUseApiCombiner) {
        await initializeLocalModel(this.onProgress);
      }

      const combinerPrompt = ChatPromptTemplate.fromMessages([
        [
          "system",
          [
            "You are the final combiner in a multi-model orchestrator.",
            "Create one coherent final answer using available branch outputs.",
            "If one branch is missing, still produce the best answer and call out uncertainty.",
            "Keep answer practical and structured.",
          ].join("\n"),
        ],
        [
          "human",
          [
            "Question:\n{question}",
            "\nOriginal context:\n{context}",
            "\nLocal summary:\n{localSummary}",
            "\nLocal key facts:\n{localFacts}",
            "\nLocal entities:\n{localEntities}",
            "\nAPI reasoning:\n{apiReasoning}",
          ].join("\n"),
        ],
      ]);

      const combiner = RunnableSequence.from([
        combinerPrompt,
        combinerModel,
        new StringOutputParser(),
      ]);

      const finalAnswer = await combiner.invoke({
        question: state.input.question,
        context: state.input.context,
        localSummary: state.localOutput?.summary ?? "(none)",
        localFacts: state.localOutput?.keyFacts.join("\n- ") ?? "(none)",
        localEntities: state.localOutput?.entities.join(", ") ?? "(none)",
        apiReasoning: state.apiOutput ?? "(none)",
      });

      return {
        finalAnswer: finalAnswer.trim(),
        route: state.route,
        localOutput: state.localOutput,
        apiOutput: state.apiOutput,
        trace: [
          ...state.trace,
          `combiner.model=${canUseApiCombiner ? configured.apiModel : configured.localModel}`,
        ],
      };
    });

    const orchestrator = RunnableSequence.from([routeStep, executeStep, combineStep]);
    return orchestrator.invoke(input);
  }
}

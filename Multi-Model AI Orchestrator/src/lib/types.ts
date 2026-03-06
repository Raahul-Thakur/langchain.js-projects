export type RunMode = "hybrid" | "local" | "api";

export type LocalOutput = {
  summary: string;
  keyFacts: string[];
  entities: string[];
};

export type RouteInfo = {
  requestedMode: RunMode;
  effectiveMode: RunMode;
  reason: string;
};

export type OrchestratorResult = {
  finalAnswer: string;
  route: RouteInfo;
  localOutput: LocalOutput | null;
  apiOutput: string | null;
  trace: string[];
};

export type OrchestratorInput = {
  context: string;
  question: string;
  mode: RunMode;
};

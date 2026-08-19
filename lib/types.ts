export type ScopeEvent = {
  ts: string;
  event: string;
  conversationId: string;
  generationId: string | null;
  model: string | null;
  payload: Record<string, unknown>;
};

export type FileStat = {
  path: string;
  reads: number;
  edits: number;
};

export type ToolStat = {
  name: string;
  count: number;
  failures: number;
};

export type SessionSummary = {
  id: string;
  source: "live" | "fixture";
  startedAt: string;
  updatedAt: string;
  model: string | null;
  eventCount: number;
  toolCalls: number;
  toolFailures: number;
  subagents: number;
  compactions: number;
  filesTouched: number;
  hottestFile: string | null;
  hottestReads: number;
  tokensIn: number | null;
  tokensOut: number | null;
};

export type SessionDetail = SessionSummary & {
  files: FileStat[];
  tools: ToolStat[];
  events: ScopeEvent[];
  loopWarning: string | null;
};

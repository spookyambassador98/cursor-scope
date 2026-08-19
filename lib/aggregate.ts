import type { FileStat, ScopeEvent, SessionDetail, SessionSummary, ToolStat } from "./types";

function str(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function num(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function fileFrom(payload: Record<string, unknown>): string | null {
  return (
    str(payload.path) ||
    str(payload.file_path) ||
    str(payload.filePath) ||
    str(payload.uri) ||
    null
  );
}

function pickTokens(payload: Record<string, unknown>): { input: number; output: number } {
  const usage =
    payload.token_usage && typeof payload.token_usage === "object"
      ? (payload.token_usage as Record<string, unknown>)
      : payload.usage && typeof payload.usage === "object"
        ? (payload.usage as Record<string, unknown>)
        : payload;

  return {
    input:
      num(usage.inputTokens) ??
      num(usage.input_tokens) ??
      num(usage.prompt_tokens) ??
      0,
    output:
      num(usage.outputTokens) ??
      num(usage.output_tokens) ??
      num(usage.completion_tokens) ??
      0,
  };
}

function pushFile(map: Map<string, FileStat>, path: string, kind: "read" | "edit") {
  const current = map.get(path) ?? { path, reads: 0, edits: 0 };
  if (kind === "read") current.reads += 1;
  else current.edits += 1;
  map.set(path, current);
}

export function aggregate(id: string, events: ScopeEvent[], source: "live" | "fixture"): SessionDetail {
  const files = new Map<string, FileStat>();
  const tools = new Map<string, ToolStat>();
  let toolCalls = 0;
  let toolFailures = 0;
  let subagents = 0;
  let compactions = 0;
  let tokensIn = 0;
  let tokensOut = 0;
  let sawTokens = false;
  let model: string | null = null;

  for (const event of events) {
    if (event.model) model = event.model;
    const p = event.payload;

    if (event.event === "preToolUse" || event.event === "postToolUse") {
      const name = str(p.tool_name) || "unknown";
      const row = tools.get(name) ?? { name, count: 0, failures: 0 };
      if (event.event === "preToolUse") {
        row.count += 1;
        toolCalls += 1;
      }
      tools.set(name, row);
    }

    if (event.event === "postToolUseFailure") {
      toolFailures += 1;
      const name = str(p.tool_name) || "unknown";
      const row = tools.get(name) ?? { name, count: 0, failures: 0 };
      row.failures += 1;
      tools.set(name, row);
    }

    if (event.event === "beforeReadFile") {
      const path = fileFrom(p) || str((p.tool_input as Record<string, unknown> | undefined)?.path);
      if (path) pushFile(files, path, "read");
    }

    if (event.event === "afterFileEdit") {
      const path = fileFrom(p) || str((p.tool_input as Record<string, unknown> | undefined)?.path);
      if (path) pushFile(files, path, "edit");
    }

    if (event.event === "subagentStart") subagents += 1;
    if (event.event === "preCompact") compactions += 1;

    if (event.event === "afterAgentResponse" || event.event === "stop") {
      const t = pickTokens(p);
      if (t.input || t.output) {
        sawTokens = true;
        tokensIn += t.input;
        tokensOut += t.output;
      }
    }
  }

  const fileList = [...files.values()].sort((a, b) => b.reads + b.edits - (a.reads + a.edits));
  const hottest = fileList[0] ?? null;
  const loopWarning =
    hottest && hottest.reads >= 4
      ? `Agent re-read ${hottest.path} ${hottest.reads} times. That is usually the token leak, not the model.`
      : null;

  const startedAt = events[0]?.ts ?? new Date().toISOString();
  const updatedAt = events[events.length - 1]?.ts ?? startedAt;

  const summary: SessionSummary = {
    id,
    source,
    startedAt,
    updatedAt,
    model,
    eventCount: events.length,
    toolCalls,
    toolFailures,
    subagents,
    compactions,
    filesTouched: fileList.length,
    hottestFile: hottest?.path ?? null,
    hottestReads: hottest?.reads ?? 0,
    tokensIn: sawTokens ? tokensIn : null,
    tokensOut: sawTokens ? tokensOut : null,
  };

  return {
    ...summary,
    files: fileList,
    tools: [...tools.values()].sort((a, b) => b.count - a.count),
    events,
    loopWarning,
  };
}

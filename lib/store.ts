import { existsSync, readdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { aggregate } from "./aggregate";
import type { ScopeEvent, SessionDetail, SessionSummary } from "./types";

function projectRoot() {
  return process.cwd();
}

function sessionDirs() {
  return [
    { dir: join(projectRoot(), ".scope", "sessions"), source: "live" as const },
    { dir: join(homedir(), ".cursor-scope", "sessions"), source: "live" as const },
    { dir: join(projectRoot(), "fixture", "sessions"), source: "fixture" as const },
  ];
}

function parseJsonl(text: string): ScopeEvent[] {
  const events: ScopeEvent[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    try {
      events.push(JSON.parse(line) as ScopeEvent);
    } catch {
      /* skip bad line */
    }
  }
  return events;
}

function loadFile(path: string, id: string, source: "live" | "fixture"): SessionDetail | null {
  if (!existsSync(path)) return null;
  const events = parseJsonl(readFileSync(path, "utf8"));
  if (events.length === 0) return null;
  return aggregate(id, events, source);
}

export function listSessions(): SessionSummary[] {
  const seen = new Set<string>();
  const out: SessionSummary[] = [];

  for (const { dir, source } of sessionDirs()) {
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir)) {
      if (!file.endsWith(".jsonl")) continue;
      const id = file.replace(/\.jsonl$/, "");
      const key = `${source}:${id}`;
      if (seen.has(key)) continue;
      const detail = loadFile(join(dir, file), id, source);
      if (!detail) continue;
      seen.add(key);
      const { files: _f, tools: _t, events: _e, ...summary } = detail;
      out.push(summary);
    }
  }

  return out.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getSession(id: string): SessionDetail | null {
  for (const { dir, source } of sessionDirs()) {
    const detail = loadFile(join(dir, `${id}.jsonl`), id, source);
    if (detail) return detail;
  }
  return null;
}

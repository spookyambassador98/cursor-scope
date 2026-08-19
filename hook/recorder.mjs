#!/usr/bin/env node
/**
 * Observational Cursor hook. Appends one JSONL event and always allows.
 * Fail-open: any error still exits 0 so we never stall the agent.
 */
import { appendFileSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const MAX_STRING = 4000;

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8").trim();
}

function truncate(value) {
  if (typeof value !== "string") return value;
  if (value.length <= MAX_STRING) return value;
  return `${value.slice(0, MAX_STRING)}…[+${value.length - MAX_STRING} chars]`;
}

function slim(payload) {
  const out = { ...payload };
  for (const key of Object.keys(out)) {
    const val = out[key];
    if (typeof val === "string") out[key] = truncate(val);
    else if (val && typeof val === "object" && !Array.isArray(val)) {
      try {
        const json = JSON.stringify(val);
        if (json.length > MAX_STRING) out[key] = truncate(json);
      } catch {
        /* ignore */
      }
    }
  }
  return out;
}

function dataDir(workspaceRoots) {
  if (process.env.SCOPE_DATA_DIR) return process.env.SCOPE_DATA_DIR;
  const root = Array.isArray(workspaceRoots) ? workspaceRoots[0] : null;
  if (typeof root === "string" && root.length > 0) return join(root, ".scope");
  return join(homedir(), ".cursor-scope");
}

try {
  const raw = await readStdin();
  if (!raw) {
    process.stdout.write("{}\n");
    process.exit(0);
  }

  const payload = JSON.parse(raw);
  const conversationId =
    payload.conversation_id || payload.session_id || payload.parent_conversation_id || "unknown";
  const dir = join(dataDir(payload.workspace_roots), "sessions");
  mkdirSync(dir, { recursive: true });

  const event = {
    ts: new Date().toISOString(),
    event: payload.hook_event_name || "unknown",
    conversationId,
    generationId: payload.generation_id ?? null,
    model: payload.model_id || payload.model || null,
    payload: slim(payload),
  };

  appendFileSync(join(dir, `${conversationId}.jsonl`), `${JSON.stringify(event)}\n`, "utf8");
} catch {
  /* fail-open */
}

process.stdout.write("{}\n");
process.exit(0);

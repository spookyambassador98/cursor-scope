# Cursor Scope

Flight recorder for Cursor agent sessions. Shows **why** a chat burned tokens — not just that it did.

Official surfaces only: Cursor Hooks (record) and later `@cursor/sdk` (prove / A/B config). No traffic intercept. No IDE remote-control.

## What it does

1. A hook writes every agent event to JSONL.
2. The inspector shows a timeline, file heat (re-reads / edits), tool loops, and token fields when Cursor sends them.
3. Next: turn a bad session into a fixture and A/B `.cursor/rules` on the real SDK.

## Plan

### Now — slice 0 (this repo)

- [x] Hook recorder (`hook/recorder.mjs`)
- [x] Session aggregator (tools, file heat, tokens if present)
- [x] Local web inspector
- [x] Demo fixture so the UI is usable before you record anything

### Week 1 — dogfood

- Install the hook in this repo (already wired via `.cursor/hooks.json`)
- Use Cursor here; confirm live sessions appear in the UI
- Harden payload slimming (no dumping whole files into JSONL)

### Week 2 — prove

- `@cursor/sdk` runner: same prompt, config on vs off
- Metrics: tests pass, `$` via `getUsage()`, step count, hottest file
- One public number from a real ablation (or this is still a dashboard)

### Week 3 — ship the work sample

- README with method (strict-ish: say what you did not measure)
- 20s demo: expensive chat → heat → why
- Optional: GitHub Action later, not now

Not in v1: marketplace, IAM, mobile commander, nine services.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You should see the bundled demo session immediately.

## Record live sessions

This repo already contains `.cursor/hooks.json`. Open **this folder** in Cursor, run an agent, then refresh the inspector.

Traces are written to `.scope/sessions/` (gitignored). Fallback: `%USERPROFILE%\.cursor-scope\sessions\`.

The recorder is observational. It always exits 0 and never blocks the agent (fail-open).

## Honest limits

- Parent-turn tokens only when Cursor includes them on hook payloads. Subagent spend is incomplete without the team Admin API.
- Hooks do not dump the hidden system prompt. Config cost is correlated, not read from Cursor internals.
- The demo fixture is labeled as a fixture. Live sessions are labeled live.

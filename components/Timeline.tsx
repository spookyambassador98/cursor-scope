import type { ScopeEvent } from "@/lib/types";

function label(event: ScopeEvent) {
  const p = event.payload;
  const tool = typeof p.tool_name === "string" ? p.tool_name : null;
  const path = typeof p.path === "string" ? p.path : null;
  const task = typeof p.task === "string" ? p.task : null;

  if (event.event === "beforeSubmitPrompt" && typeof p.prompt === "string") return p.prompt;
  if (tool && path) return `${tool} ${path}`;
  if (tool) return tool;
  if (path) return path;
  if (task) return task;
  if (typeof p.text === "string") return p.text.slice(0, 180);
  if (event.event === "preCompact") {
    return `context ${String(p.context_usage_percent ?? "?")}% · ${String(p.context_tokens ?? "?")} tokens`;
  }
  return event.event;
}

export function Timeline({ events }: { events: ScopeEvent[] }) {
  return (
    <section>
      <h2 className="mb-3 font-mono text-xs uppercase tracking-widest text-mute">timeline</h2>
      <ol className="space-y-0 rounded-xl border border-line bg-panel">
        {events.map((event, index) => (
          <li
            key={`${event.ts}-${index}`}
            className="grid grid-cols-[140px_120px_1fr] gap-3 border-b border-line px-4 py-2.5 last:border-b-0"
          >
            <span className="font-mono text-[11px] text-mute">
              {new Date(event.ts).toLocaleTimeString()}
            </span>
            <span className="font-mono text-[11px] text-warn">{event.event}</span>
            <span className="truncate font-mono text-[11px]">{label(event)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

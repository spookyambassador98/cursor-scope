import { listSessions } from "@/lib/store";
import Link from "next/link";

export const dynamic = "force-dynamic";

function fmt(iso: string) {
  return new Date(iso).toLocaleString();
}

export default function HomePage() {
  const sessions = listSessions();

  return (
    <main>
      <header className="mb-10 flex items-end justify-between gap-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-warn">recorder</p>
          <h1 className="mt-2 text-3xl font-semibold">Cursor Scope</h1>
          <p className="mt-2 max-w-xl text-sm text-mute">
            Not a remote control. A flight tape: which files the agent re-read, which tools looped,
            whether compaction kicked in, and token fields when Cursor actually sends them.
          </p>
        </div>
        <p className="font-mono text-xs text-mute">{sessions.length} sessions</p>
      </header>

      {sessions.length === 0 ? (
        <p className="text-mute">No traces yet. Run an agent in this repo with hooks enabled.</p>
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line bg-panel">
          {sessions.map((session) => (
            <li key={`${session.source}-${session.id}`}>
              <Link
                href={`/sessions/${encodeURIComponent(session.id)}`}
                className="flex flex-col gap-2 px-5 py-4 hover:bg-white/5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm">{session.id}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] uppercase ${
                        session.source === "fixture"
                          ? "bg-warn/15 text-warn"
                          : "bg-ok/15 text-ok"
                      }`}
                    >
                      {session.source}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-mute">
                    {session.model ?? "unknown model"} · {fmt(session.updatedAt)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-4 font-mono text-xs text-mute">
                  <span>{session.toolCalls} tools</span>
                  <span>{session.filesTouched} files</span>
                  {session.hottestReads > 1 ? (
                    <span className="text-heat">
                      {session.hottestReads}× {session.hottestFile}
                    </span>
                  ) : null}
                  {session.tokensIn != null ? (
                    <span>{session.tokensIn.toLocaleString()} in</span>
                  ) : (
                    <span>tokens n/a</span>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

import { getSession } from "@/lib/store";
import { FileHeat } from "@/components/FileHeat";
import { Timeline } from "@/components/Timeline";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function SessionPage({ params }: Props) {
  const { id } = await params;
  const session = getSession(decodeURIComponent(id));
  if (!session) notFound();

  return (
    <main className="space-y-8">
      <Link href="/" className="font-mono text-xs text-mute hover:text-white">
        ← sessions
      </Link>

      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-mono text-xl">{session.id}</h1>
          <span
            className={`rounded px-1.5 py-0.5 font-mono text-[10px] uppercase ${
              session.source === "fixture" ? "bg-warn/15 text-warn" : "bg-ok/15 text-ok"
            }`}
          >
            {session.source}
          </span>
        </div>
        <p className="text-sm text-mute">
          {session.model ?? "unknown model"} · {session.eventCount} events · {session.toolCalls}{" "}
          tool calls · {session.subagents} subagents · {session.compactions} compact
        </p>
        {session.loopWarning ? (
          <p className="rounded-lg border border-heat/40 bg-heat/10 px-4 py-3 text-sm text-heat">
            {session.loopWarning}
          </p>
        ) : null}
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <Stat
          label="input tokens"
          value={session.tokensIn != null ? session.tokensIn.toLocaleString() : "not in payload"}
          hint="Parent turn only. Subagents are incomplete without Admin API."
        />
        <Stat
          label="output tokens"
          value={session.tokensOut != null ? session.tokensOut.toLocaleString() : "not in payload"}
        />
        <Stat
          label="hottest file"
          value={session.hottestFile ? `${session.hottestReads}×` : "—"}
          hint={session.hottestFile ?? "no file events"}
        />
      </section>

      <FileHeat files={session.files} />
      <Timeline events={session.events} />
    </main>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-line bg-panel px-4 py-3">
      <p className="font-mono text-[10px] uppercase tracking-widest text-mute">{label}</p>
      <p className="mt-2 font-mono text-lg">{value}</p>
      {hint ? <p className="mt-1 truncate text-xs text-mute">{hint}</p> : null}
    </div>
  );
}

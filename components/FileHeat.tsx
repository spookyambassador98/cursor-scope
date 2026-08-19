import type { FileStat } from "@/lib/types";

export function FileHeat({ files }: { files: FileStat[] }) {
  const max = Math.max(1, ...files.map((f) => f.reads + f.edits));

  return (
    <section>
      <h2 className="mb-3 font-mono text-xs uppercase tracking-widest text-mute">file heat</h2>
      {files.length === 0 ? (
        <p className="text-sm text-mute">No file events in this tape.</p>
      ) : (
        <ul className="space-y-2">
          {files.slice(0, 16).map((file) => {
            const total = file.reads + file.edits;
            const pct = Math.round((total / max) * 100);
            return (
              <li key={file.path}>
                <div className="mb-1 flex justify-between gap-4 font-mono text-xs">
                  <span className="truncate">{file.path}</span>
                  <span className="shrink-0 text-mute">
                    {file.reads} read · {file.edits} edit
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded bg-line">
                  <div className="h-full bg-heat" style={{ width: `${pct}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

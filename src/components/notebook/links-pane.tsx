import { ArrowUpRight, Link2 } from "lucide-react";
import type { Note } from "@/lib/content/notebook";

const outgoingLinkPattern = /\[\[([^\]]+)\]\]/g;

export function LinksPane({ note }: { note: Note }) {
  const outgoing = Array.from(note.body.matchAll(outgoingLinkPattern)).map((m) => m[1] ?? "");
  const uniqueOutgoing = Array.from(new Set(outgoing));

  return (
    <div className="scroll-region flex h-full min-h-0 flex-col gap-6 p-4">
      <section>
        <p className="mb-2 type-label">Metadata</p>
        <dl className="grid gap-1.5 type-caption">
          <div className="flex justify-between gap-2">
            <dt>Folder</dt>
            <dd className="text-foreground">{note.folder}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt>Updated</dt>
            <dd className="text-foreground">{note.updated}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt>Pinned</dt>
            <dd className="text-foreground">{note.pinned ? "Yes" : "No"}</dd>
          </div>
        </dl>
      </section>

      <section>
        <p className="mb-2 type-label">Tags</p>
        {note.tags.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {note.tags.map((t) => (
              <span
                key={t}
                className="rounded-md border border-border px-2 py-0.5 type-cli text-muted-foreground"
              >
                #{t}
              </span>
            ))}
          </div>
        ) : (
          <p className="type-caption">No tags.</p>
        )}
      </section>

      <section>
        <p className="mb-2 flex items-center gap-1.5 type-label">
          <Link2 className="size-3.5" strokeWidth={1.75} />
          Outgoing links
        </p>
        {uniqueOutgoing.length > 0 ? (
          <ul className="grid gap-1">
            {uniqueOutgoing.map((l) => (
              <li key={l}>
                <a
                  href="#"
                  className="flex items-center gap-1.5 type-nav text-primary hover:underline"
                >
                  <ArrowUpRight className="size-3.5 shrink-0" strokeWidth={1.9} />
                  <span className="min-w-0 truncate">{l}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="type-caption">This note links nowhere yet.</p>
        )}
      </section>

      <section>
        <p className="mb-2 type-label">Backlinks</p>
        {note.backlinks.length > 0 ? (
          <ul className="grid gap-1">
            {note.backlinks.map((l) => (
              <li key={l}>
                <a
                  href="#"
                  className="flex items-center gap-1.5 type-nav text-muted-foreground hover:text-foreground"
                >
                  <ArrowUpRight className="size-3.5 shrink-0 rotate-180" strokeWidth={1.9} />
                  <span className="min-w-0 truncate">{l}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="type-caption">Nothing links here yet.</p>
        )}
      </section>
    </div>
  );
}

import { Pin, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { noteFolders, noteTags, notes, type Note } from "@/lib/content/notebook";

export function FilesPane({
  activeId,
  onSelect,
  search,
  onSearch,
  activeTag,
  onTag,
}: {
  activeId: string;
  onSelect: (id: string) => void;
  search: string;
  onSearch: (v: string) => void;
  activeTag: string | null;
  onTag: (t: string | null) => void;
}) {
  const filtered = notes.filter((n) => {
    const matchesSearch =
      search.trim() === "" ||
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.body.toLowerCase().includes(search.toLowerCase());
    const matchesTag = !activeTag || n.tags.includes(activeTag);
    return matchesSearch && matchesTag;
  });

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 border-b border-border p-3">
        <label className="flex h-8 items-center gap-2 rounded-control border border-border bg-background px-2.5 transition-colors duration-150 focus-within:border-border-strong">
          <Search className="size-3.5 shrink-0 text-muted-foreground" strokeWidth={1.75} />
          <input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search notes…"
            className="min-w-0 flex-1 bg-transparent type-nav text-foreground outline-none placeholder:text-muted-foreground"
          />
        </label>
      </div>

      <div className="scroll-region min-h-0 flex-1 p-3">
        <p className="mb-1.5 type-label">Folders</p>
        <ul className="mb-4 grid gap-0.5">
          {noteFolders.map((f) => (
            <li
              key={f.id}
              className="flex items-center justify-between gap-2 rounded-md px-2 py-1 type-nav text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground"
            >
              <span className="min-w-0 truncate">{f.label}</span>
              <span className="shrink-0 type-cli text-muted-foreground">{f.count}</span>
            </li>
          ))}
        </ul>

        <p className="mb-1.5 type-label">Tags</p>
        <div className="mb-4 flex flex-wrap gap-1">
          {noteTags.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={activeTag === t}
              onClick={() => onTag(activeTag === t ? null : t)}
              className={cn(
                "rounded-md border px-2 py-0.5 type-cli transition-colors duration-150",
                activeTag === t
                  ? "border-primary/50 bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:bg-elevated hover:text-foreground",
              )}
            >
              #{t}
            </button>
          ))}
        </div>

        <p className="mb-1.5 type-label">Notes</p>
        <ul className="grid gap-0.5">
          {filtered.map((n) => (
            <li key={n.id}>
              <NoteRow note={n} active={n.id === activeId} onSelect={onSelect} />
            </li>
          ))}
          {filtered.length === 0 && <p className="px-2 py-3 type-caption">No notes match.</p>}
        </ul>
      </div>
    </div>
  );
}

function NoteRow({
  note,
  active,
  onSelect,
}: {
  note: Note;
  active: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(note.id)}
      aria-current={active ? "true" : undefined}
      className={cn(
        "grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors duration-150",
        active
          ? "bg-elevated text-foreground"
          : "text-muted-foreground hover:bg-elevated/60 hover:text-foreground",
      )}
    >
      <span className="min-w-0 truncate type-nav">{note.title}</span>
      <span className="flex shrink-0 items-center gap-1.5">
        {note.pinned && <Pin className="size-3 text-accent" strokeWidth={2} />}
        <span className="type-cli text-muted-foreground">{note.updated}</span>
      </span>
    </button>
  );
}

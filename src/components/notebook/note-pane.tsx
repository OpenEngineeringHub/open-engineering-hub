import { Eye, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { MarkdownLite } from "@/components/notebook/markdown-lite";
import type { Note } from "@/lib/content/notebook";

export function NotePane({
  note,
  mode,
  onMode,
  draft,
  onDraft,
}: {
  note: Note;
  mode: "preview" | "edit";
  onMode: (m: "preview" | "edit") => void;
  draft: string;
  onDraft: (v: string) => void;
}) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center gap-3 border-b border-border px-5 py-3">
        <div className="min-w-0 flex-1">
          <h1 className="truncate type-h2 text-foreground">{note.title}</h1>
          <p className="mt-0.5 type-caption">
            {note.folder} · updated {note.updated}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1 rounded-control border border-border bg-surface p-0.5">
          <button
            type="button"
            aria-pressed={mode === "preview"}
            onClick={() => onMode("preview")}
            className={cn(
              "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 type-cli transition-colors duration-150",
              mode === "preview"
                ? "bg-elevated text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Eye className="size-3.5" strokeWidth={1.75} />
            Preview
          </button>
          <button
            type="button"
            aria-pressed={mode === "edit"}
            onClick={() => onMode("edit")}
            className={cn(
              "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 type-cli transition-colors duration-150",
              mode === "edit"
                ? "bg-elevated text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Pencil className="size-3.5" strokeWidth={1.75} />
            Edit
          </button>
        </div>
      </div>

      <div className="scroll-region min-h-0 flex-1 px-6 py-6">
        {mode === "preview" ? (
          <div className="prose-measure">
            <MarkdownLite text={draft} />
          </div>
        ) : (
          <textarea
            value={draft}
            onChange={(e) => onDraft(e.target.value)}
            spellCheck={false}
            aria-label="Edit note"
            className="h-full min-h-[60vh] w-full resize-none bg-transparent type-code text-foreground outline-none"
          />
        )}
      </div>
    </div>
  );
}

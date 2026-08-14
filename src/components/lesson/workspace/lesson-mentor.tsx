import { useState } from "react";
import { ArrowUp, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { activeLesson } from "@/lib/content/lessons";

const suggestions = [
  "Why does gzip break SSE?",
  "Show a Node equivalent of this handler",
  "How would I test TTFT in CI?",
];

const seed = [
  {
    role: "mentor" as const,
    body: `You're on "${activeLesson.title}". Ask about any block on the page — I can see the section you're hovering.`,
  },
];

/** Cursor-style mentor panel. Hidden by default, opened with ⌘I. */
export function LessonMentor({ onClose }: { onClose: () => void }) {
  const [draft, setDraft] = useState("");
  const [thread] = useState(seed);

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border px-3">
        <Sparkles className="size-3.5 text-accent" strokeWidth={1.9} />
        <span className="type-label">Mentor</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close mentor"
          className="ml-auto rounded-md p-1 text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground"
        >
          <X className="size-3.5" strokeWidth={1.9} />
        </button>
      </div>

      <div className="scroll-region min-h-0 flex-1 px-3 py-4">
        <ul className="grid gap-4">
          {thread.map((m, i) => (
            <li
              key={i}
              className={cn("min-w-0", m.role === "mentor" && "border-l border-border pl-3")}
            >
              <p className="type-body text-foreground/85">{m.body}</p>
            </li>
          ))}
        </ul>

        <p className="mb-2 mt-8 type-label">Suggested</p>
        <div className="grid gap-0.5">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setDraft(s)}
              className="rounded-md px-2 py-1.5 text-left type-nav text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setDraft("");
        }}
        className="shrink-0 border-t border-border p-2"
      >
        <div className="flex items-end gap-2 rounded-control border border-border bg-background px-2 py-1.5 focus-within:border-border-strong">
          <textarea
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ask about this lesson…"
            aria-label="Ask the mentor"
            className="min-w-0 flex-1 resize-none bg-transparent type-body text-foreground outline-none placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            aria-label="Send"
            className="mb-0.5 shrink-0 rounded-md bg-primary p-1 text-primary-foreground transition-opacity duration-150 hover:opacity-90"
          >
            <ArrowUp className="size-3.5" strokeWidth={2.2} />
          </button>
        </div>
      </form>
    </div>
  );
}

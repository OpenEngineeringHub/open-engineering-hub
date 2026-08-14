import { useState } from "react";
import { ArrowUp, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { assistantActions, labMeta } from "@/lib/content/lab-workspace";
import { useLab } from "./lab-context";

/** Hidden by default, opened with ⌘I. Never occupies space permanently. */
export function LabAssistant() {
  const { toggle, checks } = useLab();
  const [draft, setDraft] = useState("");
  const failing = checks.filter((c) => c.state === "fail").length;

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border px-3">
        <Sparkles className="size-3.5 text-accent" strokeWidth={1.9} />
        <span className="type-label">Assistant</span>
        <button
          type="button"
          onClick={() => toggle("assistant")}
          aria-label="Close assistant"
          className="ml-auto rounded-md p-1 text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground"
        >
          <X className="size-3.5" strokeWidth={1.9} />
        </button>
      </div>

      <div className="scroll-region min-h-0 flex-1 px-3 py-4">
        <p className="border-l border-border pl-3 type-body text-foreground/85">
          You are on “{labMeta.title}”.{" "}
          {failing > 0
            ? `${failing} validation checks are failing — the block pool is the root cause, everything else is downstream.`
            : "All checks pass. Ask me to review the configuration for production readiness."}
        </p>

        <p className="mb-2 mt-8 type-label">Actions</p>
        <div className="grid gap-0.5">
          {assistantActions.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setDraft(a)}
              className="rounded-md px-2 py-1.5 text-left type-nav text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground"
            >
              {a}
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
        <div
          className={cn(
            "flex items-end gap-2 rounded-control border border-border bg-background px-2 py-1.5 focus-within:border-border-strong",
          )}
        >
          <textarea
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ask about this lab…"
            aria-label="Ask the assistant"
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

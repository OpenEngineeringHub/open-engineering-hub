import { terminalChallenge } from "@/lib/workspace-state";
import { useAppStore } from "@/store/app-store";

export function TerminalChallenge() {
  const openTerminal = useAppStore((s) => s.toggleTerminal);
  const c = terminalChallenge;

  return (
    <div className="overflow-hidden rounded-card border border-border bg-terminal elevation-raised">
      <div className="flex items-center gap-2 border-b border-border/60 px-4 py-2">
        <span aria-hidden className="size-2 rounded-full bg-danger/70" />
        <span aria-hidden className="size-2 rounded-full bg-warning/70" />
        <span aria-hidden className="size-2 rounded-full bg-primary/70" />
        <span className="ml-2 type-cli text-terminal-foreground/60">challenge — bash</span>
      </div>

      <div className="px-4 py-4">
        <p className="type-cli text-terminal-foreground">
          <span className="text-primary">{c.prompt}</span>
          <span className="text-terminal-foreground/50"> ~ $ </span>
          {c.command}
          <span aria-hidden className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 bg-primary" />
        </p>
        <p className="mt-3 type-caption text-terminal-foreground/60">{c.objective}</p>

        <button
          type="button"
          onClick={openTerminal}
          className="mt-4 inline-flex h-8 items-center rounded-control border border-border px-3 type-button text-terminal-foreground transition-colors duration-150 hover:bg-elevated/40"
        >
          Open terminal
        </button>
      </div>
    </div>
  );
}

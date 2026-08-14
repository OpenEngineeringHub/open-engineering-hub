import { terminalChallenge } from "@/lib/workspace-state";
import { useAppStore } from "@/store/app-store";

export function TerminalChallenge() {
  const openTerminal = useAppStore((s) => s.setTerminalOpen);
  const c = terminalChallenge;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-card border border-border bg-terminal elevation-raised">
      <div className="flex items-center gap-2 border-b border-border/60 px-4 py-2">
        <span aria-hidden className="size-2 rounded-full bg-danger/70" />
        <span aria-hidden className="size-2 rounded-full bg-warning/70" />
        <span aria-hidden className="size-2 rounded-full bg-primary/70" />
        <span className="ml-2 type-cli text-terminal-foreground/60">challenge — bash</span>
        <span className="ml-auto type-cli text-terminal-foreground/45">
          {"★".repeat(c.difficulty) + "☆".repeat(5 - c.difficulty)} · {c.estimateMinutes} min
        </span>
      </div>

      <div className="flex flex-1 flex-col px-4 py-4">
        <p className="type-title text-terminal-foreground">{c.title}</p>
        <p className="mt-1 type-caption text-terminal-foreground/60">{c.objective}</p>

        <p className="mt-4 type-cli text-terminal-foreground">
          <span className="text-primary">{c.prompt}</span>
          <span className="text-terminal-foreground/50"> ~ $ </span>
          {c.command}
          <span
            aria-hidden
            className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 bg-primary"
          />
        </p>

        <div className="mt-3 rounded-control border border-border/60 bg-background/20 px-3 py-2">
          <p className="type-cli text-terminal-foreground/45">expected output</p>
          {c.expected.map((line) => (
            <p key={line} className="type-cli text-terminal-foreground/80">
              {line}
            </p>
          ))}
        </div>

        <button
          type="button"
          onClick={() => openTerminal(true)}
          className="mt-4 inline-flex h-8 w-fit items-center rounded-control border border-border px-3 type-button text-terminal-foreground transition-transform duration-150 hover:bg-elevated/40 active:scale-[0.98]"
        >
          Open terminal
        </button>
      </div>
    </div>
  );
}

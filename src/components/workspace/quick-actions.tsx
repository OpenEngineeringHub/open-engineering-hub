import { Link } from "@tanstack/react-router";
import { BookOpen, FlaskConical, TerminalSquare, Hammer, type LucideIcon } from "lucide-react";
import { quickActions } from "@/lib/workspace-state";
import { useAppStore } from "@/store/app-store";
import { cn } from "@/lib/utils";

const icons: Record<string, LucideIcon> = {
  lesson: BookOpen,
  lab: FlaskConical,
  terminal: TerminalSquare,
  project: Hammer,
};

const cardClass =
  "group flex h-full flex-col gap-2 rounded-card border border-border bg-surface p-6 text-left elevation-raised transition-[transform,border-color,box-shadow] duration-[170ms] ease-[var(--ease-standard)] hover:-translate-y-0.5 hover:border-border-strong hover:elevation-overlay";

export function QuickActions() {
  const setTerminalOpen = useAppStore((s) => s.setTerminalOpen);

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {quickActions.map((a) => {
        const Icon = icons[a.id] ?? TerminalSquare;
        const body = (
          <>
            <div className="flex items-center justify-between">
              <Icon
                className="size-5 text-muted-foreground transition-colors duration-150 group-hover:text-primary"
                strokeWidth={1.75}
              />
              <kbd className="rounded-md border border-border bg-elevated px-1.5 py-0.5 type-cli text-muted-foreground">
                {a.shortcut}
              </kbd>
            </div>
            <p className="type-title text-foreground">{a.title}</p>
            <p className="type-caption">{a.description}</p>
          </>
        );

        return a.to ? (
          <Link key={a.id} to={a.to} className={cardClass}>
            {body}
          </Link>
        ) : (
          <button
            key={a.id}
            type="button"
            onClick={() => setTerminalOpen(true)}
            className={cn(cardClass, "active:scale-[0.99]")}
          >
            {body}
          </button>
        );
      })}
    </div>
  );
}

import { useState } from "react";
import {
  Bot,
  BookMarked,
  FileText,
  Bookmark,
  ListChecks,
  PanelRightClose,
  type LucideIcon,
} from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type ContextTab = { id: string; label: string; icon: LucideIcon };

const contextTabs: ContextTab[] = [
  { id: "mentor", label: "Mentor", icon: Bot },
  { id: "lesson", label: "Lesson", icon: BookMarked },
  { id: "docs", label: "Docs", icon: FileText },
  { id: "notes", label: "Notes", icon: Bookmark },
  { id: "tasks", label: "Tasks", icon: ListChecks },
];

export function ContextPanel() {
  const open = useAppStore((s) => s.contextPanelOpen);
  const toggle = useAppStore((s) => s.toggleContextPanel);
  const [active, setActive] = useState("mentor");

  if (!open) return null;

  const ActiveIcon = contextTabs.find((t) => t.id === active)?.icon ?? Bot;

  return (
    <aside
      aria-label="Context"
      className="hidden h-full shrink-0 flex-col border-l border-border bg-surface lg:flex"
      style={{ width: "var(--shell-context-width)" }}
    >
      <div className="flex h-10 shrink-0 items-center gap-1 border-b border-border px-2">
        <div className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto">
          {contextTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActive(tab.id)}
              aria-pressed={active === tab.id}
              className={cn(
                "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 type-caption transition-colors duration-150",
                active === tab.id
                  ? "bg-elevated text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <tab.icon className="size-3.5" strokeWidth={1.75} />
              {tab.label}
            </button>
          ))}
        </div>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label="Close context panel"
              onClick={toggle}
              className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground"
            >
              <PanelRightClose className="size-4" strokeWidth={1.75} />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom">Close context panel</TooltipContent>
        </Tooltip>
      </div>

      <div className="flex flex-1 items-center justify-center px-8">
        <div className="text-center">
          <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-xl border border-border bg-elevated">
            <ActiveIcon className="size-4 text-muted-foreground" strokeWidth={1.5} />
          </div>
          <p className="type-caption">
            Context appears here when a lesson, lab or project is open.
          </p>
        </div>
      </div>
    </aside>
  );
}

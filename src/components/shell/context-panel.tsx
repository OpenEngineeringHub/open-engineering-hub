import { useState } from "react";
import {
  Bot,
  BookMarked,
  FileText,
  Bookmark,
  ListChecks,
  PanelRightClose,
  Target,
  Flag,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useAppStore } from "@/store/app-store";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { contextToday, currentMission } from "@/lib/workspace-state";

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

      <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
        <Section icon={Target} label="Today's goal">
          <p className="type-body">{contextToday.goal}</p>
        </Section>

        <Section label="Current mission">
          <p className="type-cli text-primary">{currentMission.track}</p>
          <p className="mt-0.5 type-nav text-foreground">{currentMission.title}</p>
          <p className="mt-0.5 type-caption">
            Step {currentMission.step} of {currentMission.totalSteps} ·{" "}
            {currentMission.estimateMinutes} min
          </p>
          <Link
            to={currentMission.to}
            className="mt-2 inline-flex items-center gap-1 type-button text-muted-foreground transition-colors duration-150 hover:text-primary"
          >
            Continue
            <ArrowRight className="size-3.5" strokeWidth={2} />
          </Link>
        </Section>

        <Section icon={Bookmark} label="Recent notes">
          <ul className="space-y-1.5">
            {contextToday.notes.map((n) => (
              <li key={n} className="type-caption">
                {n}
              </li>
            ))}
          </ul>
        </Section>

        <Section icon={FileText} label="Pinned docs">
          <ul className="space-y-1">
            {contextToday.pinnedDocs.map((d) => (
              <li key={d.id}>
                <Link
                  to="/notebook"
                  className="block truncate type-nav text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  {d.label}
                </Link>
              </li>
            ))}
          </ul>
        </Section>

        <Section icon={Bot} label="AI mentor">
          <p className="type-caption">Ask about the current lesson, lab or error output.</p>
          <button
            type="button"
            className="mt-2 h-8 w-full rounded-control border border-border bg-elevated type-button text-foreground transition-transform duration-150 hover:border-border-strong active:scale-[0.99]"
          >
            Ask mentor
          </button>
        </Section>

        <Section label="Keyboard shortcuts">
          <ul className="space-y-1">
            {contextToday.shortcuts.map((s) => (
              <li key={s.keys} className="flex items-center justify-between gap-3">
                <span className="type-caption">{s.label}</span>
                <kbd className="rounded-md border border-border bg-elevated px-1.5 py-0.5 type-cli text-muted-foreground">
                  {s.keys}
                </kbd>
              </li>
            ))}
          </ul>
        </Section>

        <Section icon={Flag} label="Upcoming milestone">
          <p className="type-nav text-foreground">{contextToday.milestone.label}</p>
          <div className="mt-2 h-0.5 w-full rounded-full bg-border">
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500 ease-[var(--ease-standard)]"
              style={{ width: `${contextToday.milestone.progress}%` }}
            />
          </div>
          <p className="mt-1 type-caption">{contextToday.milestone.progress}% complete</p>
        </Section>
      </div>
    </aside>
  );
}

function Section({
  icon: Icon,
  label,
  children,
}: {
  icon?: LucideIcon;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-panel border border-border bg-elevated/40 p-3">
      <h3 className="mb-2 flex items-center gap-1.5 type-label">
        {Icon && <Icon className="size-3.5" strokeWidth={1.75} />}
        {label}
      </h3>
      {children}
    </section>
  );
}

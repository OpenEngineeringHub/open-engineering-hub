import { useState } from "react";
import { Check, ChevronRight, Circle, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { lessonTree } from "@/lib/content/lessons";

export function LessonNav({ activeId, onNavigate }: { activeId: string; onNavigate?: () => void }) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  return (
    <nav aria-label="Lessons" className="grid gap-4">
      {lessonTree.map((section) => {
        const isCollapsed = !!collapsed[section.id];
        return (
          <div key={section.id}>
            <button
              type="button"
              onClick={() => setCollapsed((c) => ({ ...c, [section.id]: !c[section.id] }))}
              aria-expanded={!isCollapsed}
              className="flex w-full items-center gap-1.5 py-1 text-left type-label transition-colors duration-150 hover:text-foreground"
            >
              <ChevronRight
                className={cn(
                  "size-3 shrink-0 transition-transform duration-150",
                  !isCollapsed && "rotate-90",
                )}
                strokeWidth={2}
              />
              {section.title}
            </button>
            {!isCollapsed && (
              <ul className="mt-0.5 grid gap-0.5 border-l border-border pl-3">
                {section.lessons.map((l) => {
                  const active = l.id === activeId;
                  return (
                    <li key={l.id}>
                      <a
                        href={active ? undefined : "#"}
                        aria-current={active ? "page" : undefined}
                        onClick={onNavigate}
                        className={cn(
                          "flex items-center gap-2 rounded-md px-2 py-1.5 type-nav transition-colors duration-150",
                          active
                            ? "bg-elevated text-foreground"
                            : "text-muted-foreground hover:bg-elevated/60 hover:text-foreground",
                        )}
                      >
                        {l.status === "done" ? (
                          <Check className="size-3.5 shrink-0 text-primary" strokeWidth={2} />
                        ) : l.status === "active" ? (
                          <Play className="size-3.5 shrink-0 text-accent" strokeWidth={2} />
                        ) : (
                          <Circle
                            className="size-3.5 shrink-0 text-border-strong"
                            strokeWidth={2}
                          />
                        )}
                        <span className="min-w-0 flex-1 truncate">{l.title}</span>
                        <span className="shrink-0 type-cli text-muted-foreground">
                          {l.minutes}m
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}

import { useMemo, useState } from "react";
import { Check, ChevronRight, Circle, Dot, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { lessonTree } from "@/lib/content/lessons";

/**
 * VSCode-style explorer for the lesson corpus.
 * Filterable, collapsible, keyboard reachable, no cards.
 */
export function LessonExplorer({
  activeId,
  onNavigate,
}: {
  activeId: string;
  onNavigate?: () => void;
}) {
  const [query, setQuery] = useState("");
  const [closed, setClosed] = useState<Record<string, boolean>>({});

  const tree = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return lessonTree;
    return lessonTree
      .map((s) => ({ ...s, lessons: s.lessons.filter((l) => l.title.toLowerCase().includes(q)) }))
      .filter((s) => s.lessons.length > 0);
  }, [query]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border px-3">
        <Search className="size-3.5 shrink-0 text-muted-foreground" strokeWidth={1.9} />
        <input
          data-lesson-search
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter lessons"
          aria-label="Filter lessons"
          className="min-w-0 flex-1 bg-transparent type-nav text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>

      <nav aria-label="Lesson explorer" className="scroll-region min-h-0 flex-1 py-2">
        {tree.map((section) => {
          const open = !closed[section.id];
          return (
            <div key={section.id} className="px-1.5">
              <button
                type="button"
                onClick={() => setClosed((c) => ({ ...c, [section.id]: !c[section.id] }))}
                aria-expanded={open}
                className="flex w-full items-center gap-1 rounded-md px-1.5 py-1 text-left type-label transition-colors duration-150 hover:bg-elevated hover:text-foreground"
              >
                <ChevronRight
                  className={cn(
                    "size-3 shrink-0 transition-transform duration-150",
                    open && "rotate-90",
                  )}
                  strokeWidth={2.2}
                />
                <span className="truncate">{section.title}</span>
                <span className="ml-auto shrink-0 type-cli text-muted-foreground/70">
                  {section.lessons.length}
                </span>
              </button>

              {open && (
                <ul className="mb-1 ml-[13px] border-l border-border">
                  {section.lessons.map((l) => {
                    const active = l.id === activeId;
                    return (
                      <li key={l.id}>
                        <a
                          href={active ? undefined : "#"}
                          aria-current={active ? "page" : undefined}
                          onClick={onNavigate}
                          className={cn(
                            "group flex items-center gap-2 py-1 pl-2.5 pr-2 type-nav transition-colors duration-150",
                            active
                              ? "bg-elevated text-foreground shadow-[inset_2px_0_0_var(--color-primary)]"
                              : "text-muted-foreground hover:bg-elevated/60 hover:text-foreground",
                          )}
                        >
                          {l.status === "done" ? (
                            <Check className="size-3.5 shrink-0 text-primary" strokeWidth={2.2} />
                          ) : l.status === "active" ? (
                            <Dot className="size-3.5 shrink-0 text-accent" strokeWidth={6} />
                          ) : (
                            <Circle
                              className="size-3 shrink-0 text-border-strong"
                              strokeWidth={2}
                            />
                          )}
                          <span className="min-w-0 flex-1 truncate">{l.title}</span>
                          <span className="shrink-0 type-cli text-muted-foreground/60 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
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
    </div>
  );
}

import { cn } from "@/lib/utils";
import { kanban } from "@/lib/content/projects";

const tagTone: Record<string, string> = {
  transport: "text-info",
  routing: "text-primary",
  k8s: "text-accent",
  probe: "text-warning",
  observability: "text-research",
  docs: "text-muted-foreground",
};

export function KanbanBoard() {
  return (
    <div className="scroll-region -mx-1 flex gap-4 overflow-x-auto px-1 pb-2">
      {kanban.columns.map((col) => (
        <div key={col.id} className="w-[260px] shrink-0">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <h3 className="type-label">{col.title}</h3>
            <span className="type-cli text-muted-foreground">{col.tickets.length}</span>
          </div>
          <ul className="mt-2 grid gap-2">
            {col.tickets.map((t) => (
              <li
                key={t.id}
                className="rounded-control border border-border bg-surface px-3 py-2 transition-colors duration-150 hover:border-border-strong"
              >
                <p className="type-body text-foreground">{t.title}</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className={cn("type-cli", tagTone[t.tag] ?? "text-muted-foreground")}>
                    {t.tag}
                  </span>
                  <span className="flex items-center gap-1.5 type-cli text-muted-foreground">
                    {t.id}
                    <span className="rounded border border-border px-1">{t.size}</span>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

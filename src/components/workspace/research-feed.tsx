import { Link } from "@tanstack/react-router";
import { Bookmark, ExternalLink } from "lucide-react";
import { researchFeed, type ResearchItem } from "@/lib/workspace-state";
import { ModuleSurface } from "@/components/workspace/module";
import { cn } from "@/lib/utils";

const importanceLabel: Record<ResearchItem["importance"], string> = {
  high: "high signal",
  medium: "medium",
  low: "low",
};

export function ResearchFeed() {
  return (
    <ModuleSurface className="overflow-hidden">
      <ol className="divide-y divide-border">
        {researchFeed.map((item) => (
          <li key={item.id} className="group relative flex gap-3 px-5 py-3.5">
            <div className="flex flex-col items-center pt-1.5" aria-hidden>
              <span
                className={cn(
                  "size-1.5 shrink-0 rounded-full",
                  item.importance === "high" ? "bg-primary" : "bg-border-strong",
                )}
              />
              <span className="mt-1 w-px flex-1 bg-border" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 type-cli text-muted-foreground">
                <span className="text-research">{item.source}</span>
                <span aria-hidden>·</span>
                <span>{item.date}</span>
                <span aria-hidden>·</span>
                <span>{item.readMinutes} min</span>
                <span aria-hidden>·</span>
                <span>{importanceLabel[item.importance]}</span>
              </div>

              <Link
                to="/research"
                className="mt-1 block type-body text-foreground transition-colors duration-150 hover:text-primary"
              >
                <span className="absolute inset-0" aria-hidden />
                {item.title}
              </Link>

              <span className="mt-2 inline-flex items-center rounded-md border border-border px-1.5 py-0.5 type-caption">
                {item.tag}
              </span>
            </div>

            <div className="relative z-10 flex shrink-0 items-start gap-1 opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-within:opacity-100">
              <button
                type="button"
                aria-label={`Bookmark ${item.title}`}
                className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground"
              >
                <Bookmark className="size-4" strokeWidth={1.75} />
              </button>
              <Link
                to="/research"
                aria-label={`Open ${item.title}`}
                className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground"
              >
                <ExternalLink className="size-4" strokeWidth={1.75} />
              </Link>
            </div>
          </li>
        ))}
      </ol>
    </ModuleSurface>
  );
}

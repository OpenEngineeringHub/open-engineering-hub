import { ChevronDown, Lock } from "lucide-react";
import { engineeringGraph } from "@/lib/workspace-state";
import { ModuleSurface } from "@/components/workspace/module";
import { cn } from "@/lib/utils";

export function EngineeringGraph() {
  return (
    <ModuleSurface className="grid-field p-5">
      <ol className="flex flex-col items-stretch">
        {engineeringGraph.map((node, i) => (
          <li key={node.id}>
            <div
              className={cn(
                "flex items-center gap-3 rounded-control border px-4 py-3",
                node.state === "active"
                  ? "border-primary/50 bg-elevated"
                  : "border-border bg-surface",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "size-1.5 shrink-0 rounded-full",
                  node.state === "active" && "bg-primary",
                  node.state === "done" && "bg-accent",
                  node.state === "locked" && "bg-border-strong",
                )}
              />
              <span
                className={cn(
                  "min-w-0 flex-1 truncate type-nav",
                  node.state === "locked" && "text-muted-foreground",
                )}
              >
                {node.label}
              </span>
              {node.state === "locked" ? (
                <Lock className="size-3.5 shrink-0 text-muted-foreground" strokeWidth={1.75} />
              ) : (
                <span className={cn("shrink-0 type-cli", node.state === "active" ? "text-primary" : "text-accent")}>{node.state === "active" ? "active" : "done"}</span>
              )}
            </div>
            {i < engineeringGraph.length - 1 && (
              <div className="flex justify-center py-1" aria-hidden>
                <ChevronDown className="size-3.5 text-border-strong" strokeWidth={2} />
              </div>
            )}
          </li>
        ))}
      </ol>
    </ModuleSurface>
  );
}

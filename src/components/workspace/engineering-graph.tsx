import { Lock, Check, Play } from "lucide-react";
import { engineeringGraph } from "@/lib/workspace-state";
import { ModuleSurface } from "@/components/workspace/module";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function EngineeringGraph() {
  return (
    <ModuleSurface className="grid-field overflow-hidden p-5">
      <ol className="relative flex flex-col">
        <span
          aria-hidden
          className="absolute bottom-4 left-[13px] top-4 w-px bg-border-strong/60"
        />
        {engineeringGraph.map((node) => {
          const Icon = node.state === "done" ? Check : node.state === "active" ? Play : Lock;
          return (
            <li key={node.id} className="relative flex items-center gap-3 py-1">
              <span
                className={cn(
                  "relative z-10 inline-flex size-[27px] shrink-0 items-center justify-center rounded-full border bg-background",
                  node.state === "active" && "border-primary text-primary",
                  node.state === "done" && "border-border-strong text-accent",
                  node.state === "locked" && "border-border text-muted-foreground",
                )}
              >
                <Icon className="size-3.5" strokeWidth={2} />
              </span>

              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    className={cn(
                      "min-w-0 flex-1 truncate rounded-control border px-3 py-2 text-left type-nav transition-[transform,border-color,background-color] duration-[170ms] ease-[var(--ease-standard)] hover:-translate-y-px",
                      node.state === "active"
                        ? "border-primary/50 bg-elevated text-foreground"
                        : node.state === "locked"
                          ? "border-border bg-surface/70 text-muted-foreground hover:border-border-strong"
                          : "border-border bg-surface hover:border-border-strong",
                    )}
                  >
                    {node.label}
                  </button>
                </TooltipTrigger>
                <TooltipContent side="left" className="max-w-56">
                  {node.hint}
                </TooltipContent>
              </Tooltip>

              <span
                className={cn(
                  "shrink-0 type-cli",
                  node.state === "active"
                    ? "text-primary"
                    : node.state === "done"
                      ? "text-accent"
                      : "text-muted-foreground",
                )}
              >
                {node.state}
              </span>
            </li>
          );
        })}
      </ol>
    </ModuleSurface>
  );
}

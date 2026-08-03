import { Check, Play, Circle } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { recentLabs } from "@/lib/workspace-state";
import { ModuleSurface } from "@/components/workspace/module";
import { cn } from "@/lib/utils";

export function RecentLabs() {
  return (
    <ModuleSurface className="divide-y divide-border overflow-hidden">
      {recentLabs.map((lab) => {
        const Icon = lab.status === "done" ? Check : lab.status === "active" ? Play : Circle;
        return (
          <Link
            key={lab.id}
            to="/labs"
            className="flex items-center gap-3 px-4 py-3 transition-colors duration-150 hover:bg-elevated"
          >
            <Icon
              className={cn(
                "size-3.5 shrink-0",
                lab.status === "done" && "text-primary",
                lab.status === "active" && "text-accent",
                lab.status === "queued" && "text-muted-foreground",
              )}
              strokeWidth={2}
            />
            <span
              className={cn(
                "min-w-0 flex-1 truncate type-nav",
                lab.status === "queued" && "text-muted-foreground",
              )}
            >
              {lab.title}
            </span>
            <span className="shrink-0 type-cli text-muted-foreground">
              {lab.status === "done" ? "passed" : lab.status === "active" ? "running" : "queued"}
            </span>
          </Link>
        );
      })}
    </ModuleSurface>
  );
}

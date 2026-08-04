import { Check, Play, Circle, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { recentLabs, type LabState } from "@/lib/workspace-state";
import { ModuleSurface } from "@/components/workspace/module";
import { cn } from "@/lib/utils";

const meta: Record<
  LabState["status"],
  { icon: typeof Check; label: string; tone: string }
> = {
  done: { icon: Check, label: "completed", tone: "text-primary" },
  active: { icon: Play, label: "running", tone: "text-accent" },
  queued: { icon: Circle, label: "queued", tone: "text-muted-foreground" },
  failed: { icon: X, label: "failed", tone: "text-danger" },
};

export function RecentLabs() {
  return (
    <ModuleSurface className="divide-y divide-border overflow-hidden">
      {recentLabs.map((lab) => {
        const { icon: Icon, label, tone } = meta[lab.status];
        return (
          <Link
            key={lab.id}
            to="/labs"
            className="flex items-center gap-3 px-5 py-3.5 transition-colors duration-150 hover:bg-elevated"
          >
            <span
              className={cn(
                "inline-flex size-6 shrink-0 items-center justify-center rounded-md border border-border bg-elevated",
                tone,
              )}
            >
              <Icon className="size-3.5" strokeWidth={2} />
            </span>
            <span
              className={cn(
                "min-w-0 flex-1 truncate type-nav",
                lab.status === "queued" && "text-muted-foreground",
              )}
            >
              {lab.title}
            </span>
            <span className={cn("shrink-0 type-cli", tone)}>{label}</span>
            <span className="w-16 shrink-0 text-right type-cli text-muted-foreground">
              {lab.time}
            </span>
          </Link>
        );
      })}
    </ModuleSurface>
  );
}

import { CheckCircle2, CircleDot, Clock, XCircle } from "lucide-react";
import { deployments } from "@/lib/content/projects";
import { cn } from "@/lib/utils";

const statusIcon = {
  success: <CheckCircle2 className="size-4 text-primary" strokeWidth={1.9} />,
  building: <CircleDot className="size-4 animate-pulse text-warning" strokeWidth={1.9} />,
  failed: <XCircle className="size-4 text-danger" strokeWidth={1.9} />,
};

export function DeploymentsList() {
  return (
    <ul className="grid gap-4">
      {deployments.map((d) => (
        <li key={d.env} className="border-b border-border pb-4">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:flex sm:flex-wrap">
            {statusIcon[d.status]}
            <span className="min-w-0 truncate type-nav text-foreground">{d.env}</span>
            <span className="shrink-0 rounded border border-border px-1.5 py-0.5 type-cli text-muted-foreground">
              {d.sha}
            </span>
            <span className="flex shrink-0 items-center gap-1 type-cli text-muted-foreground">
              <Clock className="size-3" strokeWidth={1.9} />
              {d.duration}
            </span>
            <span className="ml-auto shrink-0 type-caption">{d.when}</span>
          </div>
          <pre className="mt-2 overflow-x-auto rounded-control border border-border bg-terminal px-3 py-2">
            <code className="type-cli text-terminal-foreground/80">
              {d.log.map((l, i) => (
                <div
                  key={i}
                  className={cn(d.status === "failed" && i === d.log.length - 1 && "text-danger")}
                >
                  {l}
                </div>
              ))}
            </code>
          </pre>
        </li>
      ))}
    </ul>
  );
}

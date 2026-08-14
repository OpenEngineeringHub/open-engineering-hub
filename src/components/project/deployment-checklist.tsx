import { useState } from "react";
import { Check, Circle, ChevronDown, ChevronRight, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

type CheckItem = {
  id: string;
  label: string;
  description?: string;
  status: "done" | "pending" | "warning";
  link?: string;
};

type ChecklistSection = {
  id: string;
  title: string;
  icon: string;
  items: CheckItem[];
};

const sections: ChecklistSection[] = [
  {
    id: "docker",
    title: "Docker",
    icon: "🐳",
    items: [
      { id: "d1", label: "Multi-stage Dockerfile created", status: "done" },
      { id: "d2", label: "docker-compose.yml with GPU passthrough", status: "done" },
      { id: "d3", label: "Image size < 4 GB", status: "done", description: "Current: 3.2 GB" },
      { id: "d4", label: "Health check configured", status: "done" },
    ],
  },
  {
    id: "helm",
    title: "Helm Chart",
    icon: "⚓",
    items: [
      { id: "h1", label: "Helm chart scaffolded", status: "done" },
      { id: "h2", label: "Values.yaml parameterized", status: "done" },
      { id: "h3", label: "Resource limits set (GPU: 1, CPU: 4, RAM: 16Gi)", status: "pending" },
      { id: "h4", label: "Liveness & readiness probes", status: "pending" },
    ],
  },
  {
    id: "kubernetes",
    title: "Kubernetes",
    icon: "☸️",
    items: [
      { id: "k1", label: "Deployment manifest with replica count", status: "pending" },
      { id: "k2", label: "HPA configured (min=1, max=4)", status: "pending" },
      { id: "k3", label: "Service + Ingress defined", status: "pending" },
      { id: "k4", label: "PodDisruptionBudget set", status: "pending" },
    ],
  },
  {
    id: "monitoring",
    title: "Monitoring",
    icon: "📊",
    items: [
      { id: "m1", label: "Prometheus /metrics endpoint exposed", status: "done" },
      { id: "m2", label: "Grafana dashboard imported", status: "pending" },
      { id: "m3", label: "Alerting rules: p99 > 500ms", status: "pending" },
      { id: "m4", label: "Distributed tracing (OpenTelemetry)", status: "pending" },
    ],
  },
  {
    id: "loadtest",
    title: "Load Testing",
    icon: "⚡",
    items: [
      { id: "l1", label: "wrk2 / k6 script ready", status: "done" },
      { id: "l2", label: "Baseline benchmark recorded", status: "done" },
      {
        id: "l3",
        label: "100 req/s for 5 min sustained",
        status: "warning",
        description: "Failing at 87 req/s",
      },
      { id: "l4", label: "Autoscaling triggered at threshold", status: "pending" },
    ],
  },
];

export function DeploymentChecklist() {
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["docker", "helm"]));
  const [overrides, setOverrides] = useState<Record<string, CheckItem["status"]>>({});

  const toggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const totalItems = sections.flatMap((s) => s.items).length;
  const doneItems = sections
    .flatMap((s) => s.items)
    .filter((i) => {
      const status = overrides[i.id] ?? i.status;
      return status === "done";
    }).length;

  const completion = Math.round((doneItems / totalItems) * 100);

  return (
    <div className="space-y-4">
      {/* Overall progress */}
      <div className="rounded-xl border border-border bg-surface p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="type-nav text-foreground">Deployment readiness</span>
          <span className="type-cli text-foreground">
            {doneItems}/{totalItems} complete
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-border">
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-500 ease-[var(--ease-standard)]"
            style={{ width: `${completion}%` }}
          />
        </div>
        <p className="mt-1.5 type-caption">{completion}% production ready</p>
      </div>

      {/* Sections */}
      {sections.map((section) => {
        const isOpen = expanded.has(section.id);
        const sectionDone = section.items.filter(
          (i) => (overrides[i.id] ?? i.status) === "done",
        ).length;
        return (
          <div key={section.id} className="overflow-hidden rounded-xl border border-border">
            <button
              type="button"
              onClick={() => toggle(section.id)}
              className="flex w-full items-center gap-3 bg-surface px-4 py-3 text-left transition-colors duration-150 hover:bg-elevated"
            >
              <span className="text-base">{section.icon}</span>
              <span className="flex-1 type-nav text-foreground">{section.title}</span>
              <span className="type-cli text-muted-foreground">
                {sectionDone}/{section.items.length}
              </span>
              {isOpen ? (
                <ChevronDown className="size-4 text-muted-foreground" strokeWidth={1.75} />
              ) : (
                <ChevronRight className="size-4 text-muted-foreground" strokeWidth={1.75} />
              )}
            </button>
            {isOpen && (
              <ul className="divide-y divide-border border-t border-border">
                {section.items.map((item) => {
                  const status = overrides[item.id] ?? item.status;
                  return (
                    <li key={item.id} className="flex items-start gap-3 px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setOverrides((o) => ({
                            ...o,
                            [item.id]: status === "done" ? "pending" : "done",
                          }))
                        }
                        className={cn(
                          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors duration-150",
                          status === "done"
                            ? "border-primary bg-primary/15 text-primary"
                            : status === "warning"
                              ? "border-warning/50 bg-warning/10 text-warning"
                              : "border-border text-muted-foreground hover:border-border-strong",
                        )}
                      >
                        {status === "done" ? (
                          <Check className="size-3" strokeWidth={2.5} />
                        ) : status === "warning" ? (
                          <span className="type-cli text-[9px] font-bold">!</span>
                        ) : null}
                      </button>
                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "block type-nav",
                            status === "done"
                              ? "text-muted-foreground line-through"
                              : "text-foreground",
                          )}
                        >
                          {item.label}
                        </span>
                        {item.description && (
                          <span
                            className={cn(
                              "block type-caption",
                              status === "warning" ? "text-warning" : "text-muted-foreground",
                            )}
                          >
                            {item.description}
                          </span>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}

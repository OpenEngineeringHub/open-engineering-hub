import { Link } from "@tanstack/react-router";
import { ArrowRight, Timer, Signal, Cpu, TerminalSquare, Hammer, Check } from "lucide-react";
import { ModuleSurface } from "@/components/workspace/module";
import { currentMission } from "@/lib/workspace-state";
import { cn } from "@/lib/utils";

const requirementMeta = {
  gpu: { icon: Cpu, label: "GPU required" },
  cli: { icon: TerminalSquare, label: "Terminal required" },
  project: { icon: Hammer, label: "Build required" },
} as const;

export function CurrentMission() {
  const m = currentMission;
  const progress = Math.round((m.step / m.totalSteps) * 100);

  return (
    <ModuleSurface className="surface-sheen overflow-hidden">
      <div className="grid gap-8 p-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-10">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <p className="type-cli text-primary">{m.track}</p>
            <span aria-hidden className="h-3 w-px bg-border-strong" />
            <div className="flex items-center gap-2">
              {m.requires.map((r) => {
                const { icon: Icon, label } = requirementMeta[r];
                return (
                  <span
                    key={r}
                    title={label}
                    className="inline-flex size-6 items-center justify-center rounded-md border border-border bg-elevated text-muted-foreground"
                  >
                    <Icon className="size-3.5" strokeWidth={1.75} />
                    <span className="sr-only">{label}</span>
                  </span>
                );
              })}
            </div>
          </div>

          <h3 className="mt-3 type-heading text-foreground">{m.title}</h3>
          <p className="mt-2 max-w-xl type-body">{m.objective}</p>

          <dl className="mt-6 grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-3">
            <Fact
              icon={Signal}
              label="Progress"
              value={`${progress}% · ${m.step}/${m.totalSteps}`}
            />
            <Fact
              label="Difficulty"
              value={"★".repeat(m.difficulty) + "☆".repeat(5 - m.difficulty)}
            />
            <Fact icon={Timer} label="Estimated" value={`${m.estimateMinutes} min`} />
            <Fact label="Chapter" value={m.chapter} />
            <Fact label="Lesson" value={m.lesson} />
            <Fact label="Labs" value={`${m.labsCompleted}/${m.labsTotal} complete`} />
          </dl>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Link
              to={m.to}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-control bg-primary px-5 type-button text-primary-foreground transition-transform duration-150 ease-[var(--ease-standard)] hover:opacity-95 active:scale-[0.98]"
            >
              Continue
              <ArrowRight className="size-4" strokeWidth={2} />
            </Link>
            {m.prerequisitesComplete && (
              <span className="inline-flex items-center gap-1.5 type-caption">
                <Check className="size-3.5 text-accent" strokeWidth={2} />
                Prerequisites complete
              </span>
            )}
          </div>
        </div>

        <Pipeline steps={m.pipeline} />
      </div>

      <div className="h-0.5 w-full bg-border">
        <div
          className="h-full bg-primary transition-[width] duration-500 ease-[var(--ease-standard)]"
          style={{ width: `${progress}%` }}
        />
      </div>
    </ModuleSurface>
  );
}

function Pipeline({ steps }: { steps: string[] }) {
  return (
    <div
      aria-hidden
      className="grid-field hidden w-56 shrink-0 content-center gap-1 rounded-panel border border-border bg-background/40 p-4 lg:grid"
    >
      {steps.map((s, i) => (
        <div key={s} className="grid gap-1 justify-items-center">
          <span className="w-full rounded-md border border-border bg-surface px-3 py-1.5 text-center type-cli text-muted-foreground">
            {s}
          </span>
          {i < steps.length - 1 && <span className="h-3 w-px bg-border-strong" />}
        </div>
      ))}
    </div>
  );
}

function Fact({
  icon: Icon,
  label,
  value,
  className,
}: {
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="flex items-center gap-1.5 type-caption">
        {Icon && <Icon className="size-3.5" strokeWidth={1.75} />}
        {label}
      </dt>
      <dd className="mt-0.5 truncate type-cli text-foreground">{value}</dd>
    </div>
  );
}

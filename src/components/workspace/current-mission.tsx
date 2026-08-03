import { Link } from "@tanstack/react-router";
import { ArrowRight, Timer, Signal } from "lucide-react";
import { ModuleSurface } from "@/components/workspace/module";
import { currentMission } from "@/lib/workspace-state";

export function CurrentMission() {
  const m = currentMission;
  const progress = Math.round((m.step / m.totalSteps) * 100);

  return (
    <ModuleSurface className="surface-sheen overflow-hidden">
      <div className="flex flex-col gap-6 p-6 md:flex-row md:items-end md:justify-between md:p-8">
        <div className="min-w-0">
          <p className="type-cli text-primary">{m.track}</p>
          <h3 className="mt-2 type-heading text-foreground">{m.title}</h3>

          <dl className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Fact icon={Timer} label="Estimated" value={`${m.estimateMinutes} min`} />
            <Fact
              icon={Signal}
              label="Difficulty"
              value={"★".repeat(m.difficulty) + "☆".repeat(5 - m.difficulty)}
            />
            <Fact label="Step" value={`${m.step} / ${m.totalSteps}`} />
          </dl>
        </div>

        <Link
          to={m.to}
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-control bg-primary px-5 type-button text-primary-foreground transition-opacity duration-150 hover:opacity-90"
        >
          Resume
          <ArrowRight className="size-4" strokeWidth={2} />
        </Link>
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

function Fact({
  icon: Icon,
  label,
  value,
}: {
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2">
      {Icon && <Icon className="size-3.5 text-muted-foreground" strokeWidth={1.75} />}
      <dt className="type-caption">{label}</dt>
      <dd className="type-cli text-foreground">{value}</dd>
    </div>
  );
}

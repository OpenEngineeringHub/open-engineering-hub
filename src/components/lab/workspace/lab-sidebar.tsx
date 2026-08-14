import { useState } from "react";
import {
  Activity,
  Check,
  ChevronRight,
  CircleDashed,
  Cpu,
  FileCode2,
  Folder,
  Lightbulb,
  Package,
  Pin,
  Search,
  Target,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Difficulty, ProgressBar, StatusChip } from "@/components/common/primitives";
import { labEnvironment, labFiles, labMeta, labResources } from "@/lib/content/lab-workspace";
import { useLab } from "./lab-context";

/** Structured lab workflow rail: mission → objectives → tasks → files → env. */
export function LabSidebar() {
  const {
    tasks,
    toggleTask,
    toggleSubtask,
    activeTaskId,
    selectTask,
    justCompleted,
    activeFile,
    openFile,
  } = useLab();
  const [filter, setFilter] = useState("");

  const done = tasks.filter((t) => t.done).length;
  const pct = Math.round((done / tasks.length) * 100);
  const files = labFiles.filter((f) => f.path.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="scroll-region flex h-full min-h-0 flex-col bg-surface/40">
      {/* Header */}
      <div className="shrink-0 border-b border-border px-3 py-3">
        <p className="type-caption">{labMeta.track}</p>
        <h2 className="mt-1 type-nav text-foreground">{labMeta.title}</h2>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Difficulty level={labMeta.difficulty} />
          <StatusChip>{labMeta.minutes} min</StatusChip>
          <StatusChip tone="accent">{labMeta.xp} XP</StatusChip>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <ProgressBar value={pct} className="flex-1" />
          <span className="type-cli text-muted-foreground">{pct}%</span>
        </div>
      </div>

      <div className="min-h-0 flex-1 px-1 py-1">
        <Section title="Mission" icon={Target} defaultOpen>
          <p className="px-2 pb-2 type-body text-foreground/80">{labMeta.mission}</p>
        </Section>

        <Section title="Learning objectives" icon={Check} defaultOpen>
          <ul className="grid gap-1.5 px-2 pb-2">
            {labMeta.objectives.map((o) => (
              <li key={o} className="flex gap-2 type-body text-foreground/80">
                <span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-border-strong" />
                {o}
              </li>
            ))}
          </ul>
        </Section>

        <Section title={`Tasks · ${done}/${tasks.length}`} icon={Check} defaultOpen>
          <ul className="grid gap-0.5 pb-2">
            {tasks.map((t) => (
              <li key={t.id}>
                <div
                  className={cn(
                    "flex items-start gap-2 rounded-control px-2 py-1.5 transition-colors duration-200",
                    activeTaskId === t.id && "bg-elevated/70",
                    justCompleted === t.id && "bg-primary/15 ring-1 ring-primary/40",
                  )}
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={t.done}
                    aria-label={`Mark "${t.label}" complete`}
                    onClick={() => toggleTask(t.id)}
                    className={cn(
                      "mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded border transition-all duration-200",
                      t.done
                        ? "border-primary bg-primary/20 text-primary"
                        : "border-border-strong hover:border-primary/60",
                      justCompleted === t.id && "scale-110",
                    )}
                  >
                    {t.done && <Check className="size-3" strokeWidth={2.6} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => selectTask(t.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <span
                      className={cn("type-body", t.done && "text-muted-foreground line-through")}
                    >
                      {t.label}
                    </span>
                    <span className="mt-0.5 block type-caption">
                      {t.minutes} min · difficulty {t.difficulty}/5
                    </span>
                  </button>
                </div>
                {t.children && (
                  <ul className="ml-7 grid gap-0.5 border-l border-border pl-2">
                    {t.children.map((c) => (
                      <li key={c.id}>
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={c.done}
                          onClick={() => toggleSubtask(t.id, c.id)}
                          className="flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left transition-colors duration-150 hover:bg-elevated/60"
                        >
                          {c.done ? (
                            <Check className="size-3 shrink-0 text-primary" strokeWidth={2.6} />
                          ) : (
                            <CircleDashed
                              className="size-3 shrink-0 text-muted-foreground"
                              strokeWidth={2}
                            />
                          )}
                          <span className={cn("type-caption", c.done && "line-through")}>
                            {c.label}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Hints" icon={Lightbulb}>
          <ul className="grid gap-1 pb-2">
            {labMeta.hints.map((h, i) => (
              <li key={h.id}>
                <details className="group rounded-control px-2 py-1.5 hover:bg-elevated/50">
                  <summary className="cursor-pointer list-none type-nav text-foreground/85">
                    Hint {i + 1} · {h.title}
                  </summary>
                  <p className="mt-1.5 type-caption">{h.body}</p>
                </details>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Files" icon={Folder} defaultOpen>
          <div className="mb-1 flex items-center gap-2 rounded-control border border-border bg-background px-2 py-1">
            <Search className="size-3 shrink-0 text-muted-foreground" strokeWidth={2} />
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Search files"
              aria-label="Search lab files"
              data-lab-search
              className="min-w-0 flex-1 bg-transparent type-cli text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
          <ul className="grid gap-0.5 pb-2">
            {files.map((f) => (
              <li key={f.path}>
                <button
                  type="button"
                  onClick={() => openFile(f.path)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-2 py-1 text-left type-cli transition-colors duration-150",
                    activeFile === f.path
                      ? "bg-elevated text-foreground"
                      : "text-muted-foreground hover:bg-elevated/60 hover:text-foreground",
                  )}
                >
                  <FileCode2 className="size-3.5 shrink-0" strokeWidth={1.8} />
                  <span className="truncate">{f.path}</span>
                  {f.pinned && <Pin className="size-3 shrink-0 text-accent" strokeWidth={2} />}
                  {f.git === "modified" && <span className="ml-auto shrink-0 text-warning">M</span>}
                  {f.git === "added" && <span className="ml-auto shrink-0 text-primary">A</span>}
                </button>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Dependencies" icon={Package}>
          <ul className="grid gap-1 px-2 pb-2">
            {labEnvironment.dependencies.map((d) => (
              <li key={d.name} className="flex items-center justify-between gap-2 type-cli">
                <span className="truncate text-foreground/80">{d.name}</span>
                <span className={d.ok ? "text-muted-foreground" : "text-warning"}>{d.version}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Environment" icon={Cpu} defaultOpen>
          <div className="px-2 pb-2">
            <p className="flex items-center gap-2 type-cli text-primary">
              <span className="size-1.5 rounded-full bg-primary" />
              {labEnvironment.status} · {labEnvironment.uptime}
            </p>
            <p className="mt-1 type-caption">{labEnvironment.runtime}</p>
          </div>
        </Section>

        <Section title="Resources" icon={Activity}>
          <ul className="grid gap-0.5 pb-2">
            {labResources.map((r) => (
              <li key={r.title}>
                <button
                  type="button"
                  className="w-full rounded-md px-2 py-1.5 text-left transition-colors duration-150 hover:bg-elevated/60"
                >
                  <span className="block type-body text-foreground/85">{r.title}</span>
                  <span className="block type-caption">{r.meta}</span>
                </button>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Expected skills" icon={Target}>
          <div className="flex flex-wrap gap-1.5 px-2 pb-3">
            {labMeta.skills.map((s) => (
              <StatusChip key={s}>{s}</StatusChip>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}

function Section({
  title,
  icon: Icon,
  defaultOpen,
  children,
}: {
  title: string;
  icon: typeof Target;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen ?? false);
  return (
    <section className="border-b border-border/60 last:border-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-1.5 px-2 py-2 text-left type-label transition-colors duration-150 hover:text-foreground"
      >
        <ChevronRight
          className={cn("size-3 shrink-0 transition-transform duration-200", open && "rotate-90")}
          strokeWidth={2.2}
        />
        <Icon className="size-3.5 shrink-0" strokeWidth={1.9} />
        {title}
      </button>
      {open && <div className="px-1">{children}</div>}
    </section>
  );
}

import { AlertTriangle, Check, ChevronRight, CircleDashed, Gauge, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProgressBar, StatusChip } from "@/components/common/primitives";
import { labDebug, labMetrics, labScores, type Metric } from "@/lib/content/lab-workspace";
import { useLab } from "./lab-context";

/** Right panel — never static: it describes whatever the engineer is doing. */
export function LabInspector() {
  const { mode, setMode, tasks, activeTaskId, checks, runState, runProgress, toggle } = useLab();
  const task = tasks.find((t) => t.id === activeTaskId);

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface/40">
      <div className="flex h-9 shrink-0 items-center gap-0.5 border-b border-border px-2">
        {(["code", "task", "validation", "debug"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            aria-pressed={mode === m}
            className={cn(
              "h-6 rounded-md px-2 type-cli capitalize transition-colors duration-150",
              mode === m
                ? "bg-elevated text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {m}
          </button>
        ))}
      </div>

      <div className="scroll-region min-h-0 flex-1 px-3 py-3">
        {mode === "code" && (
          <div className="grid gap-5">
            <Group title="Diagnostics">
              <Diagnostic
                level="error"
                text="max_model_len 2048 × 128 seqs needs 32 GiB; 23.1 GiB free."
              />
              <Diagnostic level="warn" text="gpu_memory_utilization 0.90 leaves 4 GiB unusable." />
            </Group>
            <Group title="Suggestions">
              <p className="type-body text-foreground/80">
                Set <code className="rounded bg-elevated px-1 type-cli">kv_cache_dtype="fp8"</code>{" "}
                to halve the per-token footprint before shortening context.
              </p>
            </Group>
            <Group title="Runtime">
              <KV k="Execution" v={runState === "running" ? "running" : "idle"} />
              <KV k="GPU memory" v="36.1 / 40 GiB" />
              <KV k="Resident weights" v="15.02 GiB" />
              <KV k="Block pool" v="1 842 blocks" />
            </Group>
            <Group title="Live telemetry">
              <div className="grid gap-3">
                {labMetrics.slice(0, 4).map((m) => (
                  <MetricRow key={m.id} metric={m} />
                ))}
              </div>
            </Group>
          </div>
        )}

        {mode === "task" && task && (
          <div className="grid gap-5">
            <div>
              <p className="type-caption">
                Task · difficulty {task.difficulty}/5 · {task.minutes} min
              </p>
              <h3 className="mt-1 type-nav text-foreground">{task.label}</h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {task.knowledge.map((k) => (
                  <StatusChip key={k}>{k}</StatusChip>
                ))}
              </div>
            </div>
            <Group title="What to do">
              <p className="type-body text-foreground/80">{task.description}</p>
            </Group>
            <Group title="Expected output">
              <pre className="overflow-x-auto rounded-control border border-border bg-terminal px-3 py-2 type-cli text-terminal-foreground/85">
                {task.expected}
              </pre>
            </Group>
            <Group title="Engineering insight">
              <p className="border-l-2 border-accent pl-3 type-body text-foreground/80">
                {task.insight}
              </p>
            </Group>
            <Group title="Common mistakes">
              <ul className="grid gap-1.5">
                {task.mistakes.map((m) => (
                  <li key={m} className="flex gap-2 type-caption">
                    <X className="mt-0.5 size-3 shrink-0 text-danger" strokeWidth={2.5} />
                    {m}
                  </li>
                ))}
              </ul>
            </Group>
            <Group title="Optimisation">
              <p className="type-body text-foreground/80">{task.optimization}</p>
            </Group>
            {task.paper && (
              <Group title="Related research">
                <p className="type-body text-foreground/85">{task.paper.title}</p>
                <p className="type-caption">{task.paper.ref}</p>
              </Group>
            )}
            {task.production && (
              <Group title="Production example">
                <p className="type-caption">{task.production}</p>
              </Group>
            )}
          </div>
        )}

        {mode === "validation" && (
          <div className="grid gap-5">
            {runState === "running" && (
              <div>
                <p className="mb-1.5 flex items-center gap-2 type-label">
                  <Gauge className="size-3.5" strokeWidth={1.9} /> Validating
                </p>
                <ProgressBar value={runProgress} />
              </div>
            )}
            <Group title="Checks">
              <ul className="grid gap-1">
                {checks.map((c) => (
                  <li key={c.id}>
                    <details className="group rounded-control px-1.5 py-1 hover:bg-elevated/50">
                      <summary className="flex cursor-pointer list-none items-start gap-2">
                        {c.state === "pass" && (
                          <Check
                            className="mt-0.5 size-3.5 shrink-0 text-primary"
                            strokeWidth={2.6}
                          />
                        )}
                        {c.state === "fail" && (
                          <X className="mt-0.5 size-3.5 shrink-0 text-danger" strokeWidth={2.6} />
                        )}
                        {c.state === "pending" && (
                          <CircleDashed
                            className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
                            strokeWidth={2}
                          />
                        )}
                        <span className="min-w-0 flex-1 type-body text-foreground/85">
                          {c.label}
                        </span>
                        <span className="shrink-0 type-cli text-muted-foreground">{c.ms}ms</span>
                      </summary>
                      <div className="mt-1.5 grid gap-1 border-l border-border pl-3">
                        <KV k="Expected" v={c.expected} />
                        <KV k="Actual" v={c.actual} />
                        {c.reason && <p className="type-caption text-danger">{c.reason}</p>}
                        {c.fix && <p className="type-caption">Fix · {c.fix}</p>}
                      </div>
                    </details>
                  </li>
                ))}
              </ul>
            </Group>
            <Group title="Scores">
              <div className="grid gap-2">
                {labScores.map((s) => (
                  <div key={s.label}>
                    <div className="flex items-baseline justify-between">
                      <span className="type-caption">{s.label}</span>
                      <span className="type-cli text-foreground">{s.value}</span>
                    </div>
                    <ProgressBar
                      value={s.value}
                      tone={s.tone === "primary" ? "primary" : "accent"}
                    />
                  </div>
                ))}
              </div>
            </Group>
            <Group title="Performance vs previous run">
              <div className="grid gap-3">
                {labMetrics.map((m) => (
                  <MetricRow key={m.id} metric={m} />
                ))}
              </div>
            </Group>
            <button
              type="button"
              onClick={() => toggle("assistant")}
              className="inline-flex items-center gap-2 rounded-control border border-border px-3 py-2 type-nav text-foreground transition-colors duration-150 hover:bg-elevated"
            >
              <Sparkles className="size-3.5 text-accent" strokeWidth={1.9} />
              Ask the assistant about these failures
            </button>
          </div>
        )}

        {mode === "debug" && (
          <div className="grid gap-5">
            <Group title="Call stack">
              <ul className="grid gap-1">
                {labDebug.callStack.map((f) => (
                  <li key={f} className="flex items-start gap-1.5 type-cli text-foreground/80">
                    <ChevronRight
                      className="mt-0.5 size-3 shrink-0 text-muted-foreground"
                      strokeWidth={2}
                    />
                    {f}
                  </li>
                ))}
              </ul>
            </Group>
            <Group title="Variables">
              {labDebug.variables.map((v) => (
                <KV key={v.name} k={v.name} v={v.value} />
              ))}
            </Group>
            <Group title="Breakpoints">
              {labDebug.breakpoints.map((b) => (
                <p key={`${b.file}:${b.line}`} className="flex items-center gap-2 type-cli">
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      b.enabled ? "bg-danger" : "bg-border-strong",
                    )}
                  />
                  {b.file}:{b.line}
                </p>
              ))}
            </Group>
            <Group title="Execution timeline">
              <ul className="grid gap-1.5 border-l border-border pl-3">
                {labDebug.timeline.map((t) => (
                  <li key={t.t} className="type-caption">
                    <span className="type-cli text-foreground/80">{t.t}</span> · {t.event}
                  </li>
                ))}
              </ul>
            </Group>
          </div>
        )}
      </div>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-1.5 type-label">{title}</h3>
      <div className="grid gap-1.5">{children}</div>
    </section>
  );
}

function KV({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="shrink-0 type-caption">{k}</span>
      <span className="min-w-0 truncate type-cli text-foreground/85">{v}</span>
    </div>
  );
}

function Diagnostic({ level, text }: { level: "error" | "warn"; text: string }) {
  return (
    <p
      className={cn(
        "flex gap-2 border-l-2 pl-2 type-caption",
        level === "error" ? "border-danger text-danger" : "border-warning text-warning",
      )}
    >
      <AlertTriangle className="mt-0.5 size-3 shrink-0" strokeWidth={2} />
      {text}
    </p>
  );
}

/** Compact streaming sparkline with hover tooltips. */
export function MetricRow({ metric }: { metric: Metric }) {
  const max = Math.max(...metric.series);
  const points = metric.series
    .map((v, i) => `${(i / (metric.series.length - 1)) * 100},${28 - (v / max) * 24}`)
    .join(" ");
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="type-caption">{metric.label}</span>
        <span className={cn("type-cli", metric.ok ? "text-foreground" : "text-warning")}>
          {metric.value}
        </span>
      </div>
      <svg
        viewBox="0 0 100 30"
        preserveAspectRatio="none"
        className="mt-1 h-7 w-full"
        role="img"
        aria-label={`${metric.label} history`}
      >
        <polyline
          points={points}
          fill="none"
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
          className={metric.ok ? "stroke-primary" : "stroke-warning"}
        />
        {metric.series.map((v, i) => (
          <circle
            key={i}
            cx={(i / (metric.series.length - 1)) * 100}
            cy={28 - (v / max) * 24}
            r={1.6}
            className={cn(
              "opacity-0 hover:opacity-100",
              metric.ok ? "fill-primary" : "fill-warning",
            )}
          >
            <title>{`${metric.label}: ${v}`}</title>
          </circle>
        ))}
      </svg>
      <p className="type-caption">target {metric.target}</p>
    </div>
  );
}

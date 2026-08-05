import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  BookOpen,
  Check,
  ChevronRight,
  CircleDashed,
  FileCode2,
  Lightbulb,
  Play,
  RotateCcw,
  Send,
  TriangleAlert,
  X,
} from "lucide-react";
import { WorkspacePage } from "@/components/workspace/workspace-page";
import { ModuleSurface } from "@/components/workspace/module";
import {
  Difficulty,
  RailSection,
  SideRail,
  StatusChip,
  buttonGhost,
  buttonPrimary,
} from "@/components/common/primitives";
import { activeLab, labCatalog } from "@/lib/content/labs";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/labs")({
  head: () => ({
    meta: [
      { title: "Labs — KV cache sizing under load" },
      {
        name: "description",
        content:
          "Three-pane engineering labs: instructions and hints, an editor with terminal and logs, and a mentor pane with validation and performance targets.",
      },
      { property: "og:title", content: "Labs — KV cache sizing under load" },
      {
        property: "og:description",
        content: "Run, reset and submit real engineering labs with validation checklists and live output.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LabsPage,
});

const paneTabs = ["editor", "terminal", "logs", "output"] as const;

function LabsPage() {
  const [tab, setTab] = useState<(typeof paneTabs)[number]>("editor");
  const [file, setFile] = useState(activeLab.files[0]!.path);
  const [revealed, setRevealed] = useState(0);
  const [tasks, setTasks] = useState(activeLab.tasks);
  const done = tasks.filter((t) => t.done).length;

  return (
    <WorkspacePage className="max-w-[1500px]">
      <header className="mb-6 flex flex-wrap items-center gap-3">
        <div className="min-w-0">
          <p className="type-cli text-primary">{activeLab.track}</p>
          <h1 className="mt-1 type-heading text-foreground">{activeLab.title}</h1>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <StatusChip tone="accent">{activeLab.xp} XP</StatusChip>
          <StatusChip>{activeLab.minutes} min</StatusChip>
          <Difficulty level={activeLab.difficulty} />
        </div>
      </header>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,300px)_minmax(0,1fr)_minmax(0,280px)]">
        {/* LEFT — instructions */}
        <div className="grid min-w-0 gap-4">
          <ModuleSurface className="p-5">
            <h2 className="type-label">Objective</h2>
            <p className="mt-2 type-body">{activeLab.objective}</p>
            <ul className="mt-4 grid gap-1.5">
              {activeLab.objectives.map((o) => (
                <li key={o} className="flex gap-2 type-body">
                  <span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-border-strong" />
                  {o}
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {activeLab.requirements.map((r) => (
                <StatusChip key={r}>{r}</StatusChip>
              ))}
            </div>
          </ModuleSurface>

          <ModuleSurface className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="type-label">Tasks</h2>
              <span className="type-cli text-muted-foreground">
                {done}/{tasks.length}
              </span>
            </div>
            <ul className="mt-2 grid gap-1">
              {tasks.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() =>
                      setTasks((prev) =>
                        prev.map((p) => (p.id === t.id ? { ...p, done: !p.done } : p)),
                      )
                    }
                    className="flex w-full items-start gap-2 rounded-control px-2 py-1.5 text-left transition-colors duration-150 hover:bg-elevated"
                  >
                    <span
                      className={cn(
                        "mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded border",
                        t.done ? "border-primary bg-primary/15 text-primary" : "border-border-strong",
                      )}
                    >
                      {t.done && <Check className="size-3" strokeWidth={2.5} />}
                    </span>
                    <span className={cn("type-body", t.done && "line-through opacity-60")}>{t.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </ModuleSurface>

          <ModuleSurface className="p-5">
            <h2 className="type-label">Hints</h2>
            <div className="mt-2 grid gap-2">
              {activeLab.hints.map((h, i) => (
                <div key={h.id} className="rounded-control border border-border bg-background/40 px-3 py-2">
                  <p className="flex items-center gap-2 type-nav text-foreground">
                    <Lightbulb className="size-3.5 text-accent" strokeWidth={1.9} />
                    {i < revealed ? h.title : `Hint ${i + 1}`}
                  </p>
                  {i < revealed && <p className="mt-1 type-body">{h.body}</p>}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setRevealed((r) => Math.min(activeLab.hints.length, r + 1))}
              disabled={revealed >= activeLab.hints.length}
              className={cn(buttonGhost, "mt-3 w-full justify-center disabled:opacity-50")}
            >
              Reveal hint
            </button>
          </ModuleSurface>

          <ModuleSurface className="p-5">
            <h2 className="type-label">Lab queue</h2>
            <ul className="mt-2 grid gap-1">
              {labCatalog.map((l) => (
                <li
                  key={l.id}
                  className="flex items-center gap-2 rounded-control px-2 py-1.5 transition-colors duration-150 hover:bg-elevated"
                >
                  <span
                    className={cn(
                      "size-1.5 shrink-0 rounded-full",
                      l.status === "active" && "bg-accent",
                      l.status === "done" && "bg-primary",
                      l.status === "queued" && "bg-border-strong",
                      l.status === "locked" && "bg-muted-foreground/40",
                    )}
                  />
                  <span className="min-w-0 flex-1 truncate type-nav">{l.title}</span>
                  <span className="shrink-0 type-cli text-muted-foreground">{l.xp}</span>
                </li>
              ))}
            </ul>
          </ModuleSurface>
        </div>

        {/* CENTER — workbench */}
        <div className="grid min-w-0 gap-4">
          <ModuleSurface className="overflow-hidden">
            <div className="flex items-center gap-1 border-b border-border px-2 py-1.5">
              {paneTabs.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={cn(
                    "h-7 rounded-md px-3 type-cli transition-colors duration-150",
                    tab === t
                      ? "bg-elevated text-foreground"
                      : "text-muted-foreground hover:bg-elevated/60 hover:text-foreground",
                  )}
                >
                  {t}
                </button>
              ))}
              <span className="ml-auto type-cli text-muted-foreground">runtime · python 3.11 · cuda 12.4</span>
            </div>

            <div className="grid md:grid-cols-[minmax(0,170px)_minmax(0,1fr)]">
              <div className="border-b border-border p-2 md:border-b-0 md:border-r">
                <p className="px-2 py-1 type-label">Files</p>
                {activeLab.files.map((f) => (
                  <button
                    key={f.path}
                    type="button"
                    onClick={() => setFile(f.path)}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left type-cli transition-colors duration-150",
                      file === f.path
                        ? "bg-elevated text-foreground"
                        : "text-muted-foreground hover:bg-elevated/60",
                    )}
                  >
                    <FileCode2 className="size-3.5 shrink-0" strokeWidth={1.75} />
                    <span className="truncate">{f.path}</span>
                  </button>
                ))}
              </div>

              <div className="min-w-0 bg-terminal">
                {tab === "editor" && (
                  <pre className="max-h-[420px] overflow-auto px-4 py-3">
                    <code className="type-cli whitespace-pre text-terminal-foreground/90">
                      {activeLab.editorCode}
                    </code>
                  </pre>
                )}
                {tab === "terminal" && (
                  <div className="max-h-[420px] overflow-auto px-4 py-3 type-cli text-terminal-foreground/90">
                    <p>
                      <span className="text-primary">lab@oeh</span>
                      <span className="text-terminal-foreground/50"> ~/kv-sizing $ </span>
                      python serve.py --max-num-seqs 128
                    </p>
                    <p className="text-terminal-foreground/60">INFO 12:04:27 # GPU blocks: 1 842</p>
                    <p className="text-warning">WARNING 12:05:10 preemption RECOMPUTE ×14</p>
                    <p>
                      <span className="text-primary">lab@oeh</span>
                      <span className="text-terminal-foreground/50"> ~/kv-sizing $ </span>
                      <span aria-hidden className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 bg-primary" />
                    </p>
                  </div>
                )}
                {tab === "logs" && (
                  <ul className="max-h-[420px] overflow-auto px-4 py-3">
                    {activeLab.logs.map((l) => (
                      <li key={l.t + l.msg} className="type-cli">
                        <span className="text-terminal-foreground/40">{l.t} </span>
                        <span
                          className={cn(
                            l.level === "error" && "text-danger",
                            l.level === "warn" && "text-warning",
                            l.level === "info" && "text-terminal-foreground/80",
                          )}
                        >
                          {l.level.toUpperCase()} {l.msg}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                {tab === "output" && (
                  <div className="max-h-[420px] overflow-auto px-4 py-3">
                    {activeLab.expected.map((e) => (
                      <p key={e} className="type-cli text-terminal-foreground/80">
                        {e}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-border px-3 py-2">
              <button type="button" className={buttonPrimary}>
                <Play className="size-4" strokeWidth={2} />
                Run
              </button>
              <button type="button" className={buttonGhost}>
                <RotateCcw className="size-4" strokeWidth={2} />
                Reset
              </button>
              <button type="button" className={buttonGhost}>
                <Send className="size-4" strokeWidth={2} />
                Submit
              </button>
              <button type="button" className={cn(buttonGhost, "ml-auto")}>
                <BookOpen className="size-4" strokeWidth={2} />
                Documentation
              </button>
            </div>
          </ModuleSurface>
        </div>

        {/* RIGHT — mentor */}
        <SideRail className="h-fit xl:sticky xl:top-6">
          <RailSection label="AI mentor">
            <div className="grid gap-2">
              {activeLab.mentor.map((m) => (
                <p key={m} className="rounded-control border border-border bg-elevated px-3 py-2 type-body">
                  {m}
                </p>
              ))}
            </div>
          </RailSection>

          <RailSection label="Errors">
            {activeLab.errors.map((e) => (
              <div key={e.id} className="rounded-control border border-danger/40 bg-danger/10 px-3 py-2">
                <p className="flex items-center gap-2 type-nav text-danger">
                  <TriangleAlert className="size-3.5" strokeWidth={1.9} />
                  {e.title}
                </p>
                <p className="mt-1 type-caption">{e.body}</p>
              </div>
            ))}
          </RailSection>

          <RailSection label="Expected output">
            <pre className="overflow-x-auto rounded-control border border-border bg-terminal px-3 py-2">
              <code className="type-cli text-terminal-foreground/80">{activeLab.expected.join("\n")}</code>
            </pre>
          </RailSection>

          <RailSection label="Performance">
            <ul className="grid gap-1.5">
              {activeLab.perf.map((p) => (
                <li key={p.label} className="flex items-baseline justify-between gap-2">
                  <span className="type-caption">{p.label}</span>
                  <span className="type-cli text-foreground">{p.value}</span>
                  <span className="type-cli text-muted-foreground">{p.target}</span>
                </li>
              ))}
            </ul>
          </RailSection>

          <RailSection label="Validation">
            <ul className="grid gap-1">
              {activeLab.validation.map((v) => (
                <li key={v.id} className="flex items-start gap-2">
                  {v.state === "pass" && <Check className="mt-0.5 size-3.5 shrink-0 text-primary" strokeWidth={2} />}
                  {v.state === "fail" && <X className="mt-0.5 size-3.5 shrink-0 text-danger" strokeWidth={2} />}
                  {v.state === "pending" && (
                    <CircleDashed className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" strokeWidth={2} />
                  )}
                  <span className="type-caption">{v.label}</span>
                </li>
              ))}
            </ul>
          </RailSection>

          <button type="button" className={cn(buttonGhost, "justify-between")}>
            Next lab
            <ChevronRight className="size-4" strokeWidth={2} />
          </button>
        </SideRail>
      </div>
    </WorkspacePage>
  );
}

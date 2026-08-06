import { useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Check,
  ChevronDown,
  CircleDashed,
  FileCode2,
  Folder,
  GripHorizontal,
  Lightbulb,
  Play,
  RotateCcw,
  Send,
  TerminalSquare,
  TimerReset,
  TriangleAlert,
  X,
} from "lucide-react";
import { Workbench } from "@/components/layout/page";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Difficulty, KeyHint, StatusChip, buttonGhost, buttonPrimary } from "@/components/common/primitives";
import { CodePane } from "@/components/lab/code-pane";
import { activeLab, labKeymap, labTests, type TestCase } from "@/lib/content/labs";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/labs")({
  head: () => ({
    meta: [
      { title: "Lab — Size the KV cache for 128 concurrent streams" },
      {
        name: "description",
        content:
          "An IDE-style lab workbench: instructions and hints on the left, an editor with terminal and tests in the center, and live validation with a mentor thread on the right.",
      },
      { property: "og:title", content: "Lab — Size the KV cache for 128 concurrent streams" },
      {
        property: "og:description",
        content: "Run, submit and validate a real KV-cache sizing exercise against measured performance targets.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LabsPage,
});

const mobileTabs = ["Instructions", "Editor", "Terminal", "Validation"] as const;
type MobileTab = (typeof mobileTabs)[number];
const bottomTabs = ["terminal", "output", "tests"] as const;
type BottomTab = (typeof bottomTabs)[number];

function LabsPage() {
  const [mobileTab, setMobileTab] = useState<MobileTab>("Editor");
  const [file, setFile] = useState(activeLab.files[0]!.path);
  const [bottomTab, setBottomTab] = useState<BottomTab>("terminal");
  const [tasks, setTasks] = useState(activeLab.tasks);
  const [tests, setTests] = useState<TestCase[]>(labTests);
  const [runs, setRuns] = useState(0);
  const [elapsed, setElapsed] = useState(312);
  const [termHeight, setTermHeight] = useState(220);
  const dragState = useRef<{ startY: number; startH: number } | null>(null);

  const done = tasks.filter((t) => t.done).length;
  const passing = tests.filter((t) => t.state === "pass").length;

  function toggleTask(id: string) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  function run() {
    setRuns((r) => r + 1);
    setBottomTab("terminal");
    setElapsed((e) => e + 41);
    setTimeout(() => {
      setTests((prev) =>
        prev.map((t) => {
          if (t.id === "tc4") return { ...t, state: "pass", ms: 3820 };
          if (t.id === "tc2") return { ...t, state: "pass", ms: 9 };
          return t;
        }),
      );
      setBottomTab("tests");
    }, 420);
  }

  function reset() {
    setTests(labTests);
    setRuns(0);
    setBottomTab("terminal");
  }

  function onDragStart(e: React.MouseEvent) {
    dragState.current = { startY: e.clientY, startH: termHeight };
    const onMove = (ev: MouseEvent) => {
      if (!dragState.current) return;
      const delta = dragState.current.startY - ev.clientY;
      setTermHeight(Math.max(120, Math.min(420, dragState.current.startH + delta)));
    };
    const onUp = () => {
      dragState.current = null;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }

  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");

  return (
    <Workbench>
      {/* Toolbar */}
      <div className="flex shrink-0 flex-wrap items-center gap-3 border-b border-border bg-surface px-4 py-2.5">
        <div className="min-w-0">
          <p className="truncate type-nav text-foreground">{activeLab.title}</p>
          <p className="type-caption">{activeLab.track}</p>
        </div>
        <Difficulty level={activeLab.difficulty} />
        <span className="inline-flex items-center gap-1.5 type-cli text-muted-foreground">
          <TimerReset className="size-3.5" strokeWidth={1.75} />
          {mm}:{ss}
        </span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <button type="button" onClick={run} className={buttonPrimary}>
            <Play className="size-4" strokeWidth={2} />
            Run
          </button>
          <button type="button" onClick={run} className={buttonGhost}>
            <Send className="size-4" strokeWidth={2} />
            Submit
          </button>
          <button type="button" onClick={reset} className={buttonGhost}>
            <RotateCcw className="size-4" strokeWidth={2} />
            Reset
          </button>
          <span className="hidden items-center gap-3 pl-2 lg:flex">
            {labKeymap.map((k) => (
              <span key={k.action} className="flex items-center gap-1.5">
                <KeyHint keys={k.keys} />
                <span className="type-caption">{k.action}</span>
              </span>
            ))}
          </span>
        </div>
      </div>

      {/* Mobile segmented tabs */}
      <div className="flex shrink-0 border-b border-border bg-surface px-2 py-1.5 lg:hidden">
        {mobileTabs.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={mobileTab === t}
            onClick={() => setMobileTab(t)}
            className={cn(
              "h-8 flex-1 rounded-md px-2 type-nav transition-colors duration-150",
              mobileTab === t ? "bg-elevated text-foreground" : "text-muted-foreground",
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Body */}
      <div className="grid min-h-0 flex-1 lg:grid-cols-[300px_minmax(0,1fr)_300px] lg:divide-x lg:divide-border">
        {/* LEFT — instructions */}
        <div
          className={cn(
            "scroll-region min-h-0 px-4 py-4",
            mobileTab === "Instructions" ? "block" : "hidden lg:block",
          )}
        >
          <h2 className="type-label">Objective</h2>
          <p className="mt-2 type-body">{activeLab.objective}</p>
          <ul className="mt-3 grid gap-1.5">
            {activeLab.objectives.map((o) => (
              <li key={o} className="flex gap-2 type-body">
                <span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-border-strong" />
                {o}
              </li>
            ))}
          </ul>

          <div className="mt-6 border-t border-border pt-4">
            <div className="flex items-center justify-between">
              <h2 className="type-label">Tasks</h2>
              <span className="type-cli text-muted-foreground">
                {done}/{tasks.length}
              </span>
            </div>
            <ul className="mt-2 grid gap-0.5">
              {tasks.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => toggleTask(t.id)}
                    aria-pressed={t.done}
                    className="flex w-full items-start gap-2 rounded-control px-1.5 py-1.5 text-left transition-colors duration-150 hover:bg-elevated"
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
          </div>

          <div className="mt-6 border-t border-border pt-4">
            <h2 className="mb-1 type-label">Hints</h2>
            <Accordion type="single" collapsible>
              {activeLab.hints.map((h, i) => (
                <AccordionItem key={h.id} value={h.id} className="border-border">
                  <AccordionTrigger className="py-2.5 type-nav text-foreground hover:no-underline">
                    <span className="flex items-center gap-2">
                      <Lightbulb className="size-3.5 text-accent" strokeWidth={1.9} />
                      Hint {i + 1}: {h.title}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="type-body">{h.body}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          <div className="mt-6 border-t border-border pt-4">
            <h2 className="mb-2 type-label">Explorer</h2>
            <ul className="grid gap-0.5">
              <li className="flex items-center gap-2 px-1.5 py-1 type-cli text-muted-foreground">
                <Folder className="size-3.5 shrink-0" strokeWidth={1.75} />
                kv-sizing/
              </li>
              {activeLab.files.map((f) => (
                <li key={f.path}>
                  <button
                    type="button"
                    onClick={() => setFile(f.path)}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-md py-1 pl-6 pr-1.5 text-left type-cli transition-colors duration-150",
                      file === f.path ? "bg-elevated text-foreground" : "text-muted-foreground hover:bg-elevated/60",
                    )}
                  >
                    <FileCode2 className="size-3.5 shrink-0" strokeWidth={1.75} />
                    <span className="truncate">{f.path}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* CENTER — editor + terminal */}
        <div
          className={cn(
            "flex min-h-0 min-w-0 flex-col",
            mobileTab === "Editor" || mobileTab === "Terminal" ? "flex" : "hidden lg:flex",
          )}
        >
          {/* file tabs */}
          <div
            className={cn(
              "flex shrink-0 items-center gap-0.5 overflow-x-auto border-b border-border bg-surface px-2",
              mobileTab === "Terminal" && "hidden lg:flex",
            )}
          >
            {activeLab.files.map((f) => (
              <button
                key={f.path}
                type="button"
                onClick={() => setFile(f.path)}
                className={cn(
                  "flex h-9 shrink-0 items-center gap-1.5 border-b-2 px-3 type-cli transition-colors duration-150",
                  file === f.path
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                <FileCode2 className="size-3.5" strokeWidth={1.75} />
                {f.path}
              </button>
            ))}
          </div>

          {/* editor surface */}
          <div
            className={cn(
              "scroll-region min-h-0 flex-1 bg-terminal",
              mobileTab === "Terminal" && "hidden lg:block",
            )}
          >
            <CodePane code={activeLab.editorCode} />
          </div>

          {/* resize handle (desktop only) */}
          <button
            type="button"
            onMouseDown={onDragStart}
            aria-label="Resize terminal panel"
            className="hidden h-2 shrink-0 cursor-row-resize items-center justify-center border-y border-border bg-surface lg:flex"
          >
            <GripHorizontal className="size-3.5 text-muted-foreground/50" strokeWidth={1.75} />
          </button>

          {/* terminal / output / tests */}
          <div
            className={cn("flex min-h-0 shrink-0 flex-col border-t border-border lg:border-t-0")}
            style={{ height: undefined }}
          >
            <div
              className="flex min-h-0 flex-col lg:h-[var(--term-h)]"
              style={{ ["--term-h" as string]: `${termHeight}px` } as React.CSSProperties}
            >
              <div className="flex shrink-0 items-center gap-1 border-b border-border bg-surface px-2 py-1.5">
                <TerminalSquare className="size-3.5 text-muted-foreground" strokeWidth={1.75} />
                {bottomTabs.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setBottomTab(t)}
                    className={cn(
                      "h-7 rounded-md px-3 type-cli capitalize transition-colors duration-150",
                      bottomTab === t
                        ? "bg-elevated text-foreground"
                        : "text-muted-foreground hover:bg-elevated/60 hover:text-foreground",
                    )}
                  >
                    {t}
                    {t === "tests" && (
                      <span className="ml-1.5 text-muted-foreground">
                        {passing}/{tests.length}
                      </span>
                    )}
                  </button>
                ))}
                <span className="ml-auto type-cli text-muted-foreground">runs: {runs}</span>
              </div>
              <div className="scroll-region min-h-0 flex-1 bg-terminal px-4 py-3">
                {bottomTab === "terminal" && (
                  <div className="type-cli text-terminal-foreground/90">
                    <p>
                      <span className="text-primary">lab@oeh</span>
                      <span className="text-terminal-foreground/50"> ~/kv-sizing $ </span>
                      python serve.py --max-num-seqs 128
                    </p>
                    {activeLab.logs.map((l) => (
                      <p key={l.t + l.msg}>
                        <span className="text-terminal-foreground/40">{l.t} </span>
                        <span
                          className={cn(
                            l.level === "error" && "text-danger",
                            l.level === "warn" && "text-warning",
                            l.level === "info" && "text-terminal-foreground/70",
                          )}
                        >
                          {l.level.toUpperCase()} {l.msg}
                        </span>
                      </p>
                    ))}
                    {runs > 0 && <p className="text-info">INFO re-run #{runs} — recomputing schedule…</p>}
                    <p>
                      <span className="text-primary">lab@oeh</span>
                      <span className="text-terminal-foreground/50"> ~/kv-sizing $ </span>
                      <span aria-hidden className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse bg-primary" />
                    </p>
                  </div>
                )}
                {bottomTab === "output" && (
                  <div className="type-cli text-terminal-foreground/85">
                    {activeLab.expected.map((e) => (
                      <p key={e}>{e}</p>
                    ))}
                  </div>
                )}
                {bottomTab === "tests" && (
                  <ul className="grid gap-1">
                    {tests.map((t) => (
                      <li key={t.id} className="flex items-center gap-2 type-cli">
                        {t.state === "pass" && <Check className="size-3.5 shrink-0 text-primary" strokeWidth={2.5} />}
                        {t.state === "fail" && <X className="size-3.5 shrink-0 text-danger" strokeWidth={2.5} />}
                        {t.state === "pending" && (
                          <CircleDashed className="size-3.5 shrink-0 text-muted-foreground" strokeWidth={2} />
                        )}
                        <span
                          className={cn(
                            "min-w-0 flex-1 truncate",
                            t.state === "fail" ? "text-danger" : "text-terminal-foreground/85",
                          )}
                        >
                          {t.name}
                        </span>
                        <span className="shrink-0 text-terminal-foreground/40">{t.ms}ms</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT — validation & mentor */}
        <div
          className={cn(
            "scroll-region min-h-0 px-4 py-4",
            mobileTab === "Validation" ? "block" : "hidden lg:block",
          )}
        >
          <h2 className="type-label">Validation</h2>
          <ul className="mt-2 grid gap-1.5">
            {activeLab.validation.map((v) => (
              <li key={v.id} className="flex items-start gap-2">
                {v.state === "pass" && <Check className="mt-0.5 size-3.5 shrink-0 text-primary" strokeWidth={2.5} />}
                {v.state === "fail" && <X className="mt-0.5 size-3.5 shrink-0 text-danger" strokeWidth={2.5} />}
                {v.state === "pending" && (
                  <CircleDashed className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" strokeWidth={2} />
                )}
                <span className="type-body">{v.label}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 border-t border-border pt-4">
            <h2 className="type-label">Performance</h2>
            <ul className="mt-2 grid gap-2">
              {activeLab.perf.map((p) => (
                <li key={p.label}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="type-caption">{p.label}</span>
                    <span className="type-cli text-foreground">{p.value}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-border">
                      <div className="h-full w-2/3 rounded-full bg-warning" />
                    </div>
                    <span className="shrink-0 type-cli text-muted-foreground">{p.target}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 border-t border-border pt-4">
            <h2 className="type-label">Errors</h2>
            <div className="mt-2 grid gap-2">
              {activeLab.errors.map((e) => (
                <div key={e.id} className="rounded-control border border-danger/40 bg-danger/10 px-3 py-2">
                  <p className="flex items-center gap-2 type-nav text-danger">
                    <TriangleAlert className="size-3.5" strokeWidth={1.9} />
                    {e.title}
                  </p>
                  <p className="mt-1 type-caption">{e.body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 border-t border-border pt-4">
            <h2 className="type-label">Mentor thread</h2>
            <div className="mt-2 grid gap-2">
              {activeLab.mentor.map((m) => (
                <p key={m} className="rounded-control border border-border bg-elevated px-3 py-2 type-body">
                  {m}
                </p>
              ))}
              {runs > 0 && (
                <p className="rounded-control border border-primary/30 bg-primary/5 px-3 py-2 type-body">
                  Re-run complete — throughput test now passes. preempted_requests is still non-zero; check
                  <code className="mx-1 rounded bg-elevated px-1 type-cli">--max-model-len</code>
                  before the next submit.
                </p>
              )}
            </div>
            <label className="mt-3 flex items-center gap-2 rounded-control border border-border bg-background px-3 py-2">
              <input
                placeholder="Ask the mentor…"
                className="min-w-0 flex-1 bg-transparent type-body outline-none placeholder:text-muted-foreground"
              />
              <ChevronDown className="size-3.5 rotate-[-90deg] text-muted-foreground" strokeWidth={1.75} />
            </label>
          </div>

          <div className="mt-6 flex items-center gap-2 border-t border-border pt-4">
            <StatusChip tone="accent">{activeLab.xp} XP</StatusChip>
            <StatusChip>{activeLab.minutes} min</StatusChip>
          </div>
        </div>
      </div>
    </Workbench>
  );
}

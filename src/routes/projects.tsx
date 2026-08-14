import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Star,
  GitBranch,
  Play,
  RotateCcw,
  CheckSquare,
  Rocket,
  BarChart3,
  Share2,
  Bookmark,
  ChevronDown,
  ChevronRight,
  Circle,
  CheckCircle2,
  Bot,
  BookOpen,
  FileText,
  MessageSquare,
  Target,
  Flag,
  Clock,
  Zap,
  ExternalLink,
  ArrowRight,
  Check,
} from "lucide-react";
import { Page } from "@/components/layout/page";
import { FileBrowser } from "@/components/project/file-browser";
import { ArchitectureDiagram } from "@/components/project/architecture-diagram";
import { BenchmarkCharts } from "@/components/project/benchmark-charts";
import { PlaygroundPanel } from "@/components/project/playground-panel";
import { DeploymentChecklist } from "@/components/project/deployment-checklist";
import { activeProject, projectMeta } from "@/lib/content/projects";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: [
      { title: "oeh/latency-aware-router — Project Workspace" },
      {
        name: "description",
        content:
          "Interactive engineering project workspace: complete the latency-aware router for model replicas.",
      },
      { property: "og:title", content: "oeh/latency-aware-router — Project" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: ProjectsPage,
});

const TABS = [
  "Overview",
  "Tasks",
  "Architecture",
  "Files",
  "Playground",
  "Deployment",
  "Benchmarks",
  "Resources",
] as const;
type Tab = (typeof TABS)[number];

const milestones = [
  { id: "m1", label: "Project Setup", state: "done" as const },
  { id: "m2", label: "Core Router", state: "done" as const },
  { id: "m3", label: "Queue-aware Routing", state: "active" as const },
  { id: "m4", label: "Load Testing", state: "pending" as const },
  { id: "m5", label: "Production Deploy", state: "pending" as const },
];

const taskGroups = [
  {
    id: "m1",
    label: "Milestone 1 — Project Setup",
    done: true,
    tasks: [
      { id: "t1", label: "Initialize Rust workspace", done: true },
      { id: "t2", label: "Add Axum + Tokio deps", done: true },
      { id: "t3", label: "Docker multi-stage build", done: true },
      { id: "t4", label: "vLLM health check endpoint", done: true },
    ],
  },
  {
    id: "m2",
    label: "Milestone 2 — Core Router",
    done: true,
    tasks: [
      { id: "t5", label: "HTTP proxy to replica", done: true },
      { id: "t6", label: "SSE stream forwarding", done: true },
      { id: "t7", label: "Config file parsing (TOML)", done: true },
      { id: "t8", label: "Basic health monitoring", done: true },
    ],
  },
  {
    id: "m3",
    label: "Milestone 3 — Queue-aware Router",
    done: false,
    tasks: [
      { id: "t9", label: "Queue depth polling (250ms)", done: true },
      { id: "t10", label: "Weighted least-connection", done: true },
      { id: "t11", label: "Backpressure signaling", done: false },
      { id: "t12", label: "Failover within 1s", done: false },
      { id: "t13", label: "Prometheus metrics export", done: false },
    ],
  },
  {
    id: "m4",
    label: "Milestone 4 — Load Testing",
    done: false,
    tasks: [
      { id: "t14", label: "wrk2 benchmark script", done: false },
      { id: "t15", label: "100 req/s sustained 5min", done: false },
      { id: "t16", label: "Latency p99 < 200ms", done: false },
      { id: "t17", label: "Autoscaling validation", done: false },
    ],
  },
];

const acceptanceCriteria = [
  { id: "a1", label: "Latency p50 < 50ms", done: true },
  { id: "a2", label: "Throughput > 100 req/s", done: true },
  { id: "a3", label: "Load balancing active", done: true },
  { id: "a4", label: "Health check passing", done: true },
  { id: "a5", label: "Autoscaling configured", done: false },
  { id: "a6", label: "Monitoring & alerts", done: false },
  { id: "a7", label: "Load test 5-min sustained", done: false },
  { id: "a8", label: "Documentation complete", done: false },
  { id: "a9", label: "Production deployed", done: false },
];

type ContextPanelTab = "project" | "mentor" | "resources" | "notes" | "discussion";

function ProjectsPage() {
  const [tab, setTab] = useState<Tab>("Overview");
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set(["m3"]));
  const [contextTab, setContextTab] = useState<ContextPanelTab>("project");
  const [starCount, setStarCount] = useState(47);
  const [starred, setStarred] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const acceptanceDone = acceptanceCriteria.filter((a) => a.done).length;
  const acceptancePct = Math.round((acceptanceDone / acceptanceCriteria.length) * 100);

  return (
    <div className="flex h-full min-h-0">
      {/* LEFT MILESTONE SIDEBAR */}
      <aside className="hidden w-52 shrink-0 flex-col border-r border-border bg-sidebar lg:flex">
        <div className="border-b border-border px-3 py-2.5">
          <p className="type-label">Milestones</p>
        </div>
        <nav className="flex-1 overflow-y-auto p-2">
          <ul className="space-y-0.5">
            {milestones.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left type-nav transition-colors duration-150",
                    m.state === "active"
                      ? "bg-primary/10 text-primary"
                      : m.state === "done"
                        ? "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
                        : "text-muted-foreground/50 hover:bg-sidebar-accent hover:text-muted-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "size-2 shrink-0 rounded-full",
                      m.state === "done"
                        ? "bg-primary"
                        : m.state === "active"
                          ? "bg-primary animate-pulse"
                          : "bg-border-strong",
                    )}
                  />
                  <span className="truncate text-[12px]">{m.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        {/* Engineering metrics */}
        <div className="border-t border-border p-3 space-y-2">
          <p className="type-label">Metrics</p>
          {[
            { label: "Difficulty", value: "★★★★☆" },
            { label: "Time", value: "18h" },
            { label: "XP", value: "+1200" },
            { label: "Tests", value: "12/20" },
            { label: "Deploy", value: "Pending" },
          ].map((m) => (
            <div key={m.label} className="flex items-center justify-between">
              <span className="type-caption">{m.label}</span>
              <span className="type-cli text-foreground">{m.value}</span>
            </div>
          ))}
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        {/* HERO */}
        <div className="border-b border-border bg-surface px-6 py-4">
          <div className="flex flex-wrap items-start gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="type-cli text-muted-foreground">oeh / latency-aware-router</span>
                <span className="rounded-full border border-info/30 bg-info/10 px-2 py-0.5 type-cli text-info">
                  Intermediate
                </span>
                <span className="type-cli text-warning">★★★★★</span>
              </div>
              <h1 className="type-heading text-foreground">{activeProject.title}</h1>
              <p className="mt-1 type-body text-muted-foreground max-w-2xl">
                {projectMeta.description}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {activeProject.stack.map((s) => (
                  <span
                    key={s}
                    className="rounded-full border border-border bg-elevated px-2.5 py-0.5 type-cli text-muted-foreground"
                  >
                    {s}
                  </span>
                ))}
                <span className="type-cli text-muted-foreground">·</span>
                <span className="flex items-center gap-1 type-cli text-muted-foreground">
                  <Clock className="size-3" strokeWidth={1.75} />
                  18h
                </span>
                <span className="flex items-center gap-1 type-cli text-muted-foreground">
                  <Zap className="size-3 text-warning" strokeWidth={1.75} />
                  +1200 XP
                </span>
              </div>
            </div>
            {/* Resume CTA */}
            <button
              type="button"
              className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 type-button text-primary-foreground transition-all duration-150 hover:brightness-110 active:scale-[0.98]"
            >
              <Play className="size-4" strokeWidth={1.75} />
              Resume
              <ArrowRight className="size-4" strokeWidth={1.75} />
            </button>
          </div>

          {/* STATUS BAR */}
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-border bg-background px-4 py-2.5">
            <div className="flex items-center gap-2 min-w-[180px]">
              <div className="h-1.5 w-28 overflow-hidden rounded-full bg-border">
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-500"
                  style={{ width: "72%" }}
                />
              </div>
              <span className="type-cli text-foreground">72%</span>
            </div>
            <span className="type-caption">
              <span className="text-foreground">Milestone:</span> Implement Queue-aware Router
            </span>
            <span className="type-caption">6 tasks left</span>
            <span className="type-caption">{acceptanceDone}/9 acceptance</span>
            <span className="type-caption">12/20 tests</span>
            <span className="flex items-center gap-1 type-cli text-warning">
              <Circle className="size-2.5 fill-warning" strokeWidth={0} />
              Deploy pending
            </span>
          </div>

          {/* ACTION BAR */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {[
              { icon: Play, label: "Start", variant: "ghost" },
              { icon: RotateCcw, label: "Resume", variant: "ghost" },
              { icon: Play, label: "Run", variant: "ghost" },
              { icon: CheckSquare, label: "Validate", variant: "ghost" },
              { icon: Rocket, label: "Deploy", variant: "ghost" },
              { icon: BarChart3, label: "Benchmark", variant: "ghost" },
              { icon: Share2, label: "Share", variant: "ghost" },
            ].map((a) => (
              <button
                key={a.label}
                type="button"
                className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 type-nav text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground"
              >
                <a.icon className="size-3.5" strokeWidth={1.75} />
                {a.label}
              </button>
            ))}
            <div className="ml-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setStarred((s) => !s);
                  setStarCount((c) => (starred ? c - 1 : c + 1));
                }}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg border px-3 py-1.5 type-nav transition-colors duration-150",
                  starred
                    ? "border-warning/50 bg-warning/10 text-warning"
                    : "border-border text-muted-foreground hover:bg-elevated hover:text-foreground",
                )}
              >
                <Star className="size-3.5" strokeWidth={1.75} />
                {starCount}
              </button>
              <button
                type="button"
                onClick={() => setBookmarked((b) => !b)}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg border px-3 py-1.5 type-nav transition-colors duration-150",
                  bookmarked
                    ? "border-primary/50 bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:bg-elevated hover:text-foreground",
                )}
              >
                <Bookmark className="size-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>

        {/* TABS */}
        <nav
          aria-label="Project sections"
          className="flex gap-0.5 border-b border-border bg-surface px-6"
        >
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              aria-current={tab === t ? "page" : undefined}
              onClick={() => setTab(t)}
              className={cn(
                "border-b-2 px-3 py-2.5 type-nav transition-colors duration-150 whitespace-nowrap",
                tab === t
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {t}
            </button>
          ))}
        </nav>

        {/* TAB CONTENT */}
        <div className="flex min-w-0 flex-1">
          <div className="min-w-0 flex-1 overflow-y-auto">
            <div className="px-6 py-6">
              {/* OVERVIEW */}
              {tab === "Overview" && (
                <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
                  <div className="space-y-8 max-w-[850px]">
                    {/* Goal */}
                    <section>
                      <h2 className="type-h2 text-foreground mb-3">Project Goal</h2>
                      <p className="type-prose text-foreground">{activeProject.summary}</p>
                    </section>
                    {/* Problem Statement */}
                    <section>
                      <h2 className="type-h2 text-foreground mb-3">Problem Statement</h2>
                      <p className="type-prose text-foreground">
                        When multiple vLLM replicas serve concurrent inference requests, naive
                        round-robin routing ignores each replica's current queue depth. A replica
                        with 20 pending requests gets the same traffic as an idle one, causing
                        latency spikes and GPU underutilization. This project builds a latency-aware
                        router that continuously monitors queue depth and routes to the least-loaded
                        replica.
                      </p>
                    </section>
                    {/* Architecture overview */}
                    <section>
                      <h2 className="type-h2 text-foreground mb-3">Architecture</h2>
                      <p className="type-prose text-foreground">
                        Requests flow through {activeProject.architecture.join(" → ")}, with the
                        router polling replica queue depth every 250ms to pick the least-loaded
                        target before the connection upgrades to SSE.
                      </p>
                    </section>
                    {/* Workflow */}
                    <section>
                      <h2 className="type-h2 text-foreground mb-3">Workflow</h2>
                      <ol className="space-y-2">
                        {[
                          "Client sends POST /v1/chat/completions to the router",
                          "Router queries /metrics on each replica (queue depth, active requests)",
                          "Router selects replica with minimum queue depth (weighted)",
                          "Request forwarded; response streamed back as SSE",
                          "Metrics updated; Prometheus scrapes every 15s",
                          "Grafana dashboards show real-time latency and throughput",
                        ].map((step, i) => (
                          <li key={i} className="flex gap-3 type-body text-foreground">
                            <span className="type-cli text-primary shrink-0 w-5">{i + 1}.</span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </section>
                    {/* Deliverables */}
                    <section>
                      <h2 className="type-h2 text-foreground mb-3">Deliverables</h2>
                      <ul className="space-y-2">
                        {activeProject.deliverables.map((d) => (
                          <li key={d} className="flex items-start gap-2 type-prose text-foreground">
                            <ArrowRight
                              className="mt-1 size-3.5 shrink-0 text-primary"
                              strokeWidth={1.75}
                            />
                            {d}
                          </li>
                        ))}
                      </ul>
                    </section>
                    {/* Acceptance Criteria */}
                    <section>
                      <h2 className="type-h2 text-foreground mb-3">Acceptance Criteria</h2>
                      <div className="space-y-2">
                        {acceptanceCriteria.map((a) => (
                          <div key={a.id} className="flex items-center gap-3">
                            <span
                              className={cn(
                                "flex size-5 shrink-0 items-center justify-center rounded-md",
                                a.done ? "bg-primary/15" : "border border-border",
                              )}
                            >
                              {a.done && (
                                <Check className="size-3 text-primary" strokeWidth={2.5} />
                              )}
                            </span>
                            <span
                              className={cn(
                                "type-body",
                                a.done ? "text-foreground" : "text-muted-foreground",
                              )}
                            >
                              {a.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    </section>
                    {/* References */}
                    <section>
                      <h2 className="type-h2 text-foreground mb-3">References</h2>
                      <ul className="space-y-2">
                        {[
                          { label: "vLLM: Efficient Memory Management for LLM Serving", href: "#" },
                          {
                            label: "Axum: Ergonomic and modular web framework for Rust",
                            href: "#",
                          },
                          {
                            label: "Prometheus: From Theory to Practice — monitoring at scale",
                            href: "#",
                          },
                          { label: "Kubernetes HPA documentation", href: "#" },
                        ].map((ref) => (
                          <li key={ref.label}>
                            <a
                              href={ref.href}
                              className="flex items-center gap-1.5 type-body text-primary hover:underline"
                            >
                              <ExternalLink className="size-3.5 shrink-0" strokeWidth={1.75} />
                              {ref.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </section>
                  </div>

                  {/* Sidebar: acceptance ring + tech */}
                  <aside className="space-y-4">
                    {/* Completion ring */}
                    <div className="rounded-xl border border-border bg-surface p-4">
                      <p className="type-label mb-3">Acceptance</p>
                      <div className="flex items-center gap-4">
                        <svg viewBox="0 0 64 64" className="size-16 -rotate-90">
                          <circle
                            cx="32"
                            cy="32"
                            r="26"
                            fill="none"
                            stroke="var(--color-border)"
                            strokeWidth="6"
                          />
                          <circle
                            cx="32"
                            cy="32"
                            r="26"
                            fill="none"
                            stroke="var(--color-primary)"
                            strokeWidth="6"
                            strokeDasharray={`${2 * Math.PI * 26}`}
                            strokeDashoffset={`${2 * Math.PI * 26 * (1 - acceptancePct / 100)}`}
                            strokeLinecap="round"
                            className="transition-all duration-500"
                          />
                        </svg>
                        <div>
                          <p className="type-heading text-foreground">{acceptancePct}%</p>
                          <p className="type-caption">
                            {acceptanceDone} / {acceptanceCriteria.length}
                          </p>
                        </div>
                      </div>
                      <ul className="mt-3 space-y-1">
                        {acceptanceCriteria.map((a) => (
                          <li key={a.id} className="flex items-center gap-2 type-caption">
                            {a.done ? (
                              <CheckCircle2
                                className="size-3.5 shrink-0 text-primary"
                                strokeWidth={1.75}
                              />
                            ) : (
                              <Circle
                                className="size-3.5 shrink-0 text-border-strong"
                                strokeWidth={1.75}
                              />
                            )}
                            <span className={a.done ? "text-foreground" : "text-muted-foreground"}>
                              {a.label}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    {/* Tech stack */}
                    <div className="rounded-xl border border-border bg-surface p-4">
                      <p className="type-label mb-2">Tech Stack</p>
                      <div className="flex flex-wrap gap-1.5">
                        {activeProject.stack.map((s) => (
                          <span
                            key={s}
                            className="rounded-full border border-border bg-elevated px-2.5 py-0.5 type-cli text-muted-foreground"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    {/* Links */}
                    <div className="rounded-xl border border-border bg-surface p-4">
                      <p className="type-label mb-2">Links</p>
                      <ul className="space-y-1.5">
                        {projectMeta.links.map((l) => (
                          <li key={l.label}>
                            <a
                              href={l.href}
                              className="flex items-center gap-1.5 type-body text-primary hover:underline transition-colors duration-150"
                            >
                              <ExternalLink className="size-3.5" strokeWidth={1.75} />
                              {l.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </aside>
                </div>
              )}

              {/* TASKS */}
              {tab === "Tasks" && (
                <div className="max-w-2xl space-y-4">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="type-h2 text-foreground">Tasks</h2>
                    <span className="type-cli text-muted-foreground">
                      {taskGroups.flatMap((g) => g.tasks).filter((t) => t.done).length} /
                      {taskGroups.flatMap((g) => g.tasks).length} complete
                    </span>
                  </div>
                  {taskGroups.map((group) => (
                    <div key={group.id} className="overflow-hidden rounded-xl border border-border">
                      <button
                        type="button"
                        onClick={() => toggleGroup(group.id)}
                        className="flex w-full items-center gap-3 bg-surface px-4 py-3 text-left hover:bg-elevated transition-colors duration-150"
                      >
                        <span
                          className={cn(
                            "size-2.5 rounded-full shrink-0",
                            group.done
                              ? "bg-primary"
                              : group.id === "m3"
                                ? "bg-primary animate-pulse"
                                : "bg-border-strong",
                          )}
                        />
                        <span className="flex-1 type-nav text-foreground">{group.label}</span>
                        <span className="type-cli text-muted-foreground">
                          {group.tasks.filter((t) => t.done).length}/{group.tasks.length}
                        </span>
                        {openGroups.has(group.id) ? (
                          <ChevronDown
                            className="size-4 text-muted-foreground"
                            strokeWidth={1.75}
                          />
                        ) : (
                          <ChevronRight
                            className="size-4 text-muted-foreground"
                            strokeWidth={1.75}
                          />
                        )}
                      </button>
                      {openGroups.has(group.id) && (
                        <ul className="divide-y divide-border border-t border-border">
                          {group.tasks.map((task) => (
                            <li key={task.id} className="flex items-center gap-3 px-4 py-2.5">
                              <span
                                className={cn(
                                  "flex size-5 shrink-0 items-center justify-center rounded-md border",
                                  task.done ? "border-primary/50 bg-primary/15" : "border-border",
                                )}
                              >
                                {task.done && (
                                  <Check className="size-3 text-primary" strokeWidth={2.5} />
                                )}
                              </span>
                              <span
                                className={cn(
                                  "type-body",
                                  task.done
                                    ? "text-muted-foreground line-through"
                                    : "text-foreground",
                                )}
                              >
                                {task.label}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* ARCHITECTURE */}
              {tab === "Architecture" && (
                <div className="space-y-4">
                  <div>
                    <h2 className="type-h2 text-foreground mb-1">Architecture</h2>
                    <p className="type-body text-muted-foreground">
                      Click any node to explore component details and connections
                    </p>
                  </div>
                  <ArchitectureDiagram />
                </div>
              )}

              {/* FILES */}
              {tab === "Files" && (
                <div className="space-y-4">
                  <h2 className="type-h2 text-foreground">Files</h2>
                  <FileBrowser />
                </div>
              )}

              {/* PLAYGROUND */}
              {tab === "Playground" && (
                <div className="space-y-4">
                  <div>
                    <h2 className="type-h2 text-foreground mb-1">Playground</h2>
                    <p className="type-body text-muted-foreground">
                      Run, inspect logs and validate your implementation
                    </p>
                  </div>
                  <PlaygroundPanel />
                </div>
              )}

              {/* DEPLOYMENT */}
              {tab === "Deployment" && (
                <div className="space-y-4 max-w-2xl">
                  <div>
                    <h2 className="type-h2 text-foreground mb-1">Deployment</h2>
                    <p className="type-body text-muted-foreground">
                      Production-readiness checklist — click items to mark complete
                    </p>
                  </div>
                  <DeploymentChecklist />
                </div>
              )}

              {/* BENCHMARKS */}
              {tab === "Benchmarks" && (
                <div className="space-y-4">
                  <div>
                    <h2 className="type-h2 text-foreground mb-1">Benchmarks</h2>
                    <p className="type-body text-muted-foreground">
                      Before vs After vs Target — queue-aware routing performance
                    </p>
                  </div>
                  <BenchmarkCharts />
                </div>
              )}

              {/* RESOURCES */}
              {tab === "Resources" && (
                <div className="max-w-2xl space-y-6">
                  <h2 className="type-h2 text-foreground">Resources</h2>
                  {[
                    {
                      category: "Papers",
                      items: [
                        {
                          label:
                            "Orca: A Distributed Serving System for Transformer-Based Generative Models",
                          type: "paper",
                        },
                        {
                          label:
                            "vLLM: Efficient Memory Management for LLM Serving with PagedAttention",
                          type: "paper",
                        },
                      ],
                    },
                    {
                      category: "Documentation",
                      items: [
                        { label: "Axum — Web application framework (Rust)", type: "doc" },
                        { label: "vLLM OpenAI-compatible server docs", type: "doc" },
                        { label: "Kubernetes Horizontal Pod Autoscaler", type: "doc" },
                      ],
                    },
                    {
                      category: "Videos",
                      items: [
                        {
                          label: "How LLM inference servers work — Andrej Karpathy",
                          type: "video",
                        },
                        {
                          label: "Production ML serving at scale — Google DeepMind",
                          type: "video",
                        },
                      ],
                    },
                  ].map((cat) => (
                    <div key={cat.category}>
                      <h3 className="type-nav text-foreground mb-3 border-b border-border pb-2">
                        {cat.category}
                      </h3>
                      <ul className="space-y-2">
                        {cat.items.map((item) => (
                          <li key={item.label}>
                            <a
                              href="#"
                              className="flex items-start gap-2 rounded-lg border border-border bg-surface px-3 py-2.5 transition-colors duration-150 hover:border-border-strong hover:bg-elevated"
                            >
                              <ExternalLink
                                className="mt-0.5 size-3.5 shrink-0 text-primary"
                                strokeWidth={1.75}
                              />
                              <span className="type-body text-foreground">{item.label}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT CONTEXT PANEL */}
          <aside className="hidden w-72 shrink-0 flex-col border-l border-border bg-surface lg:flex">
            {/* Tabs */}
            <div className="flex items-center gap-0.5 overflow-x-auto border-b border-border px-2 pt-1.5">
              {(
                [
                  { id: "project", icon: Target, label: "Project" },
                  { id: "mentor", icon: Bot, label: "Mentor" },
                  { id: "resources", icon: BookOpen, label: "Resources" },
                  { id: "notes", icon: FileText, label: "Notes" },
                  { id: "discussion", icon: MessageSquare, label: "Discussion" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setContextTab(t.id)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-t-lg px-2.5 py-1.5 type-cli transition-colors duration-150",
                    contextTab === t.id
                      ? "bg-elevated text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <t.icon className="size-3.5" strokeWidth={1.75} />
                  <span className="hidden xl:inline">{t.label}</span>
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {contextTab === "project" && (
                <>
                  <div className="rounded-xl border border-border bg-elevated/40 p-3">
                    <h3 className="type-label mb-2 flex items-center gap-1.5">
                      <Flag className="size-3.5" strokeWidth={1.75} />
                      Current Milestone
                    </h3>
                    <p className="type-nav text-foreground">Queue-aware Router</p>
                    <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-border">
                      <div className="h-full rounded-full bg-primary w-1/2" />
                    </div>
                    <p className="mt-1 type-caption">3/5 tasks done</p>
                  </div>

                  <div className="rounded-xl border border-border bg-elevated/40 p-3">
                    <h3 className="type-label mb-2">Remaining Tasks</h3>
                    <ul className="space-y-1">
                      {["Backpressure signaling", "Failover within 1s", "Prometheus metrics"].map(
                        (t) => (
                          <li key={t} className="flex items-center gap-2 type-caption">
                            <Circle
                              className="size-3 shrink-0 text-border-strong"
                              strokeWidth={1.75}
                            />
                            {t}
                          </li>
                        ),
                      )}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-border bg-elevated/40 p-3">
                    <h3 className="type-label mb-2">Prerequisites</h3>
                    <ul className="space-y-1">
                      {["Rust basics", "HTTP/SSE protocol", "Docker", "Basic Prometheus"].map(
                        (p) => (
                          <li key={p} className="flex items-center gap-2 type-caption">
                            <CheckCircle2
                              className="size-3 shrink-0 text-primary"
                              strokeWidth={1.75}
                            />
                            {p}
                          </li>
                        ),
                      )}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-border bg-elevated/40 p-3">
                    <h3 className="type-label mb-2">ETA</h3>
                    <p className="type-nav text-foreground">~6h remaining</p>
                    <p className="type-caption">Based on current pace</p>
                  </div>
                </>
              )}

              {contextTab === "mentor" && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-border bg-elevated/40 p-3">
                    <h3 className="type-label mb-2 flex items-center gap-1.5">
                      <Bot className="size-3.5" strokeWidth={1.75} />
                      AI Mentor
                    </h3>
                    <p className="type-caption mb-3">
                      Ask about the current task, errors or implementation details.
                    </p>
                    <button
                      type="button"
                      className="w-full rounded-lg border border-border bg-elevated px-3 py-2 type-nav text-foreground transition-colors duration-150 hover:bg-background/50"
                    >
                      Ask mentor
                    </button>
                  </div>
                  {[
                    "Explain backpressure in load balancers",
                    "How does vLLM queue depth work?",
                    "Best practices for Rust async HTTP",
                  ].map((hint) => (
                    <button
                      key={hint}
                      type="button"
                      className="w-full rounded-lg border border-dashed border-border px-3 py-2 text-left type-caption text-muted-foreground transition-colors duration-150 hover:border-border-strong hover:text-foreground"
                    >
                      → {hint}
                    </button>
                  ))}
                </div>
              )}

              {contextTab === "resources" && (
                <div className="space-y-2">
                  {[
                    "vLLM docs",
                    "Axum guide",
                    "Prometheus metrics",
                    "Load testing with k6",
                    "Kubernetes autoscaling",
                  ].map((r) => (
                    <a
                      key={r}
                      href="#"
                      className="flex items-center gap-2 rounded-lg border border-border bg-elevated/40 px-3 py-2 type-nav text-muted-foreground transition-colors duration-150 hover:text-foreground"
                    >
                      <ExternalLink className="size-3.5 shrink-0" strokeWidth={1.75} />
                      {r}
                    </a>
                  ))}
                </div>
              )}

              {contextTab === "notes" && (
                <div className="space-y-3">
                  <textarea
                    placeholder="Write project notes here…"
                    className="w-full resize-none rounded-xl border border-border bg-elevated/40 p-3 type-body text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 transition-colors duration-150"
                    rows={6}
                  />
                  <p className="type-caption">Notes are auto-saved locally.</p>
                </div>
              )}

              {contextTab === "discussion" && (
                <div className="space-y-3">
                  <p className="type-caption">Project-specific discussions</p>
                  {[
                    {
                      user: "ankit.rs",
                      msg: "How are you handling the SSE keepalive timeout?",
                      time: "2h ago",
                    },
                    {
                      user: "priya.ml",
                      msg: "Try queue_depth / (active_requests + 1) for the weight formula",
                      time: "4h ago",
                    },
                  ].map((d) => (
                    <div
                      key={d.user}
                      className="rounded-xl border border-border bg-elevated/40 p-3"
                    >
                      <p className="type-cli text-primary">
                        {d.user} · {d.time}
                      </p>
                      <p className="mt-1 type-caption text-foreground">{d.msg}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

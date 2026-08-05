import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  Clock,
  FlaskConical,
  Hammer,
  Lock,
  Microscope,
  Play,
  TerminalSquare,
  Target,
  BookOpen,
} from "lucide-react";
import { WorkspacePage, WorkspaceHeader } from "@/components/workspace/workspace-page";
import { ModuleSurface } from "@/components/workspace/module";
import {
  Difficulty,
  ProgressBar,
  Ring,
  RailSection,
  SideRail,
  StatusChip,
  buttonPrimary,
} from "@/components/common/primitives";
import { roadmapNodes, weeklyGoal, type RoadmapNode } from "@/lib/content/roadmap";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/roadmap")({
  head: () => ({
    meta: [
      { title: "Roadmap — Engineering dependency graph" },
      {
        name: "description",
        content:
          "An interactive dependency graph from computer architecture to inference engineering, with completion, prerequisites and estimated hours per node.",
      },
      { property: "og:title", content: "Roadmap — Engineering dependency graph" },
      {
        property: "og:description",
        content: "Trace the path from architecture and Linux to Kubernetes, LLM serving and inference engineering.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RoadmapPage,
});

const statusTone = {
  completed: "primary",
  active: "accent",
  available: "info",
  locked: "neutral",
} as const;

function RoadmapPage() {
  const [selectedId, setSelectedId] = useState("networking");
  const selected = roadmapNodes.find((n) => n.id === selectedId) ?? roadmapNodes[0]!;
  const overall = Math.round(
    roadmapNodes.reduce((a, n) => a + n.completion, 0) / roadmapNodes.length,
  );

  return (
    <WorkspacePage className="max-w-7xl">
      <WorkspaceHeader
        eyebrow="Engineering paths"
        title="Roadmap"
        description="Every concept is a node. Nodes unlock when their prerequisites are built, not when they are read."
        actions={
          <Link to="/labs" className={buttonPrimary}>
            Continue path
            <ArrowRight className="size-4" strokeWidth={2} />
          </Link>
        }
      />

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,300px)_minmax(0,1fr)_minmax(0,260px)]">
        <ModuleSurface className="grid-field p-4">
          <ol className="relative flex flex-col gap-1">
            <span aria-hidden className="absolute bottom-6 left-[17px] top-6 w-px bg-border-strong/60" />
            {roadmapNodes.map((node) => (
              <li key={node.id} className="relative">
                <button
                  type="button"
                  onClick={() => setSelectedId(node.id)}
                  aria-current={node.id === selectedId}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-control border px-2 py-2 text-left transition-[transform,border-color,background-color] duration-[170ms] ease-[var(--ease-standard)] hover:-translate-y-px",
                    node.id === selectedId
                      ? "border-primary/50 bg-elevated"
                      : "border-transparent hover:border-border",
                  )}
                >
                  <span
                    className={cn(
                      "relative z-10 inline-flex size-[27px] shrink-0 items-center justify-center rounded-full border bg-background",
                      node.status === "active" && "border-accent text-accent",
                      node.status === "completed" && "border-border-strong text-primary",
                      node.status === "available" && "border-border-strong text-info",
                      node.status === "locked" && "border-border text-muted-foreground",
                    )}
                  >
                    {node.status === "completed" ? (
                      <Check className="size-3.5" strokeWidth={2} />
                    ) : node.status === "locked" ? (
                      <Lock className="size-3.5" strokeWidth={2} />
                    ) : (
                      <Play className="size-3.5" strokeWidth={2} />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate type-nav text-foreground">{node.title}</span>
                    <span className="mt-1 flex items-center gap-2">
                      <ProgressBar value={node.completion} className="max-w-24" />
                      <span className="type-cli text-muted-foreground">{node.completion}%</span>
                    </span>
                  </span>
                  <span className="shrink-0 type-cli text-muted-foreground">{node.hours}h</span>
                </button>
              </li>
            ))}
          </ol>
        </ModuleSurface>

        <NodeDetail node={selected} />

        <SideRail className="h-fit xl:sticky xl:top-6">
          <RailSection label="Path completion">
            <div className="flex items-center gap-3">
              <Ring value={overall} />
              <div className="min-w-0">
                <p className="type-cli text-foreground">{overall}% of 8 nodes</p>
                <p className="type-caption">168 h estimated remaining</p>
              </div>
            </div>
          </RailSection>

          <RailSection label="Current location">
            <div className="rounded-control border border-border bg-elevated px-3 py-2">
              <p className="type-nav text-foreground">Networking</p>
              <p className="mt-0.5 type-caption">Chapter 3 · Streaming tokens over SSE</p>
            </div>
          </RailSection>

          <RailSection label="Mini graph">
            <div aria-hidden className="grid gap-1">
              {roadmapNodes.map((n) => (
                <div key={n.id} className="flex items-center gap-2">
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      n.status === "completed" && "bg-primary",
                      n.status === "active" && "bg-accent",
                      n.status === "available" && "bg-info",
                      n.status === "locked" && "bg-border-strong",
                    )}
                  />
                  <ProgressBar value={n.completion} tone={n.status === "active" ? "accent" : "primary"} />
                </div>
              ))}
            </div>
          </RailSection>

          <RailSection label="Weekly goal">
            <p className="type-nav text-foreground">{weeklyGoal.label}</p>
            <p className="mt-1 type-caption">
              {weeklyGoal.done}/{weeklyGoal.total} tasks · {weeklyGoal.hoursLogged}h of{" "}
              {weeklyGoal.hoursTarget}h
            </p>
            <ProgressBar
              className="mt-2"
              value={(weeklyGoal.hoursLogged / weeklyGoal.hoursTarget) * 100}
            />
          </RailSection>
        </SideRail>
      </div>
    </WorkspacePage>
  );
}

function NodeDetail({ node }: { node: RoadmapNode }) {
  return (
    <ModuleSurface className="surface-sheen min-w-0 overflow-hidden">
      <div className="border-b border-border p-6">
        <div className="flex flex-wrap items-center gap-3">
          <StatusChip tone={statusTone[node.status]}>{node.status}</StatusChip>
          <Difficulty level={node.difficulty} />
          <span className="inline-flex items-center gap-1.5 type-cli text-muted-foreground">
            <Clock className="size-3.5" strokeWidth={1.75} />
            {node.hours} h
          </span>
          <span className="type-cli text-muted-foreground">
            prereq:{" "}
            {node.prerequisites.length
              ? node.prerequisites.map((p) => p.replace(/-/g, " ")).join(", ")
              : "none"}
          </span>
        </div>
        <h2 className="mt-3 type-heading text-foreground">{node.title}</h2>
        <p className="mt-2 max-w-2xl type-body">{node.summary}</p>
        <div className="mt-4 flex items-center gap-3">
          <ProgressBar value={node.completion} className="max-w-sm" />
          <span className="type-cli text-muted-foreground">{node.completion}%</span>
        </div>
      </div>

      <div className="grid gap-6 p-6 md:grid-cols-2">
        <DetailList icon={BookOpen} label="Required lessons" items={node.lessons} to="/lessons" />
        <DetailList icon={FlaskConical} label="Labs" items={node.labs} to="/labs" />
        <DetailList icon={Hammer} label="Projects" items={node.projects} to="/projects" />
        <DetailList icon={Microscope} label="Research papers" items={node.papers} to="/research" />
        <DetailList icon={TerminalSquare} label="Terminal exercises" items={node.terminal} mono />
        <DetailList icon={Target} label="Expected outcomes" items={node.outcomes} />
      </div>
    </ModuleSurface>
  );
}

function DetailList({
  icon: Icon,
  label,
  items,
  mono,
  to,
}: {
  icon: typeof BookOpen;
  label: string;
  items: string[];
  mono?: boolean;
  to?: string;
}) {
  return (
    <section className="min-w-0">
      <h3 className="mb-2 flex items-center gap-2 type-label">
        <Icon className="size-3.5" strokeWidth={1.75} />
        {label}
      </h3>
      <ul className="grid gap-1.5">
        {items.map((item) => {
          const content = (
            <span className={cn("min-w-0 flex-1", mono ? "type-cli" : "type-body")}>{item}</span>
          );
          return (
            <li
              key={item}
              className="flex items-start gap-2 rounded-control border border-border bg-background/40 px-3 py-2 transition-colors duration-150 hover:border-border-strong hover:bg-elevated"
            >
              <span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-border-strong" />
              {to ? (
                <Link to={to} className="min-w-0 flex-1">
                  {content}
                </Link>
              ) : (
                content
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

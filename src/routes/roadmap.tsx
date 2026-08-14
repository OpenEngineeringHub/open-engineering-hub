import { useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  BookOpen,
  Clock,
  FlaskConical,
  Hammer,
  Microscope,
  Target,
  TerminalSquare,
} from "lucide-react";
import { Page, PageHeader, Section, SplitLayout, Stack } from "@/components/layout/page";
import { Difficulty, ProgressBar, StatusChip } from "@/components/common/primitives";
import { GraphCanvas } from "@/components/roadmap/graph-canvas";
import { layoutGraph } from "@/components/roadmap/graph";
import { roadmapNodes, type RoadmapNode } from "@/lib/content/roadmap";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/roadmap")({
  head: () => ({
    meta: [
      { title: "Roadmap — dependency graph · Open Engineering Hub" },
      {
        name: "description",
        content:
          "An interactive dependency graph from computer architecture to inference engineering — nodes unlock as prerequisites are completed.",
      },
      { property: "og:title", content: "Roadmap — dependency graph" },
      {
        property: "og:description",
        content:
          "Trace prerequisites across architecture, Linux, networking, Kubernetes and LLM serving.",
      },
      { property: "og:type", content: "website" },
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
  const layout = useMemo(() => layoutGraph(roadmapNodes), []);
  const wrapRef = useRef<HTMLDivElement>(null);

  const overall = Math.round(
    roadmapNodes.reduce((a, n) => a + n.completion, 0) / roadmapNodes.length,
  );
  const remainingHours = roadmapNodes
    .filter((n) => n.status !== "completed")
    .reduce((a, n) => a + n.hours, 0);

  function moveSelection(dx: number, dy: number) {
    const current = layout.byId.get(selected.id);
    if (!current) return;
    const targetDepth = current.depth + dx;
    const layer = layout.layers[targetDepth];
    if (!layer || layer.length === 0) return;
    const targetIndex = Math.max(
      0,
      Math.min(layer.length - 1, current.index + (dx === 0 ? dy : 0)),
    );
    const next = layer[targetIndex];
    if (next) setSelectedId(next.node.id);
  }

  return (
    <Page measure="wide">
      <PageHeader
        eyebrow="Engineering paths"
        title="Roadmap"
        description="Every concept is a node in a dependency graph. Select a node, or use the arrow keys to move through prerequisites."
        meta={
          <>
            <span className="type-caption">
              <span className="type-cli text-foreground">{overall}%</span> overall completion
            </span>
            <span className="type-caption">
              <span className="type-cli text-foreground">{remainingHours}h</span> remaining
            </span>
            <span className="type-caption">
              <span className="type-cli text-foreground">{roadmapNodes.length}</span> nodes
            </span>
          </>
        }
      />

      <Stack gap="section" className="mt-8">
        <div
          ref={wrapRef}
          role="grid"
          aria-label="Roadmap graph, use arrow keys to navigate nodes"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              moveSelection(1, 0);
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              moveSelection(-1, 0);
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              moveSelection(0, 1);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              moveSelection(0, -1);
            }
          }}
          className="outline-none"
        >
          <GraphCanvas nodes={roadmapNodes} selectedId={selectedId} onSelect={setSelectedId} />
        </div>

        <SplitLayout asideWidth="320px" aside={<NodeRail node={selected} />}>
          <NodeDetail node={selected} />
        </SplitLayout>
      </Stack>
    </Page>
  );
}

function NodeRail({ node }: { node: RoadmapNode }) {
  return (
    <div className="lg:sticky lg:top-6">
      <Section title="Selected node">
        <div className="flex flex-wrap items-center gap-2">
          <StatusChip tone={statusTone[node.status]}>{node.status}</StatusChip>
          <Difficulty level={node.difficulty} />
        </div>
        <h3 className="mt-3 type-title text-foreground">{node.title}</h3>
        <p className="mt-2 type-body text-muted-foreground">{node.summary}</p>
        <div className="mt-4 flex items-center gap-3">
          <ProgressBar value={node.completion} className="max-w-[160px]" />
          <span className="type-cli text-muted-foreground">{node.completion}%</span>
        </div>
        <dl className="mt-4 grid gap-2 border-t border-border pt-3">
          <div className="flex items-center justify-between gap-3">
            <dt className="type-caption">Estimated hours</dt>
            <dd className="type-cli text-foreground">{node.hours}h</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="type-caption">Prerequisites</dt>
            <dd className="type-cli text-foreground">
              {node.prerequisites.length ? node.prerequisites.join(", ") : "none"}
            </dd>
          </div>
        </dl>
      </Section>
    </div>
  );
}

function NodeDetail({ node }: { node: RoadmapNode }) {
  return (
    <Stack gap="block">
      <div className="flex flex-wrap items-center gap-3 border-b border-border pb-3">
        <StatusChip tone={statusTone[node.status]}>{node.status}</StatusChip>
        <Difficulty level={node.difficulty} />
        <span className="inline-flex items-center gap-1.5 type-cli text-muted-foreground">
          <Clock className="size-3.5" strokeWidth={1.75} />
          {node.hours} h
        </span>
      </div>

      <div className="grid gap-8 sm:grid-cols-2">
        <DetailList icon={BookOpen} label="Lessons" items={node.lessons} />
        <DetailList icon={FlaskConical} label="Labs" items={node.labs} />
        <DetailList icon={Hammer} label="Projects" items={node.projects} />
        <DetailList icon={Microscope} label="Research papers" items={node.papers} />
        <DetailList icon={TerminalSquare} label="Terminal exercises" items={node.terminal} mono />
        <DetailList icon={Target} label="Outcomes" items={node.outcomes} />
      </div>
    </Stack>
  );
}

function DetailList({
  icon: Icon,
  label,
  items,
  mono,
}: {
  icon: typeof BookOpen;
  label: string;
  items: string[];
  mono?: boolean | undefined;
}) {
  return (
    <section className="min-w-0">
      <h3 className="mb-2 flex items-center gap-2 type-label">
        <Icon className="size-3.5" strokeWidth={1.75} />
        {label}
      </h3>
      <ul>
        {items.map((item) => (
          <li
            key={item}
            className={cn(
              "border-b border-border py-2 first:pt-0 last:border-b-0",
              mono ? "type-cli text-muted-foreground" : "type-body",
            )}
          >
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

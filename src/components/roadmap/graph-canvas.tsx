import { useMemo, useState } from "react";
import { Check, Lock, Play, Unlock } from "lucide-react";
import type { RoadmapNode } from "@/lib/content/roadmap";
import { cn } from "@/lib/utils";
import { layoutGraph, upstreamOf, downstreamOf, NODE_W, NODE_H } from "@/components/roadmap/graph";

const statusIcon = {
  completed: Check,
  active: Play,
  available: Unlock,
  locked: Lock,
} as const;

const statusRing: Record<RoadmapNode["status"], string> = {
  completed: "stroke-primary",
  active: "stroke-accent",
  available: "stroke-info",
  locked: "stroke-border-strong",
};

const statusText: Record<RoadmapNode["status"], string> = {
  completed: "text-primary",
  active: "text-accent",
  available: "text-info",
  locked: "text-muted-foreground",
};

export function GraphCanvas({
  nodes,
  selectedId,
  onSelect,
}: {
  nodes: RoadmapNode[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const layout = useMemo(() => layoutGraph(nodes), [nodes]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const activeId = hoveredId ?? selectedId;
  const upstream = useMemo(() => upstreamOf(activeId, nodes), [activeId, nodes]);
  const downstream = useMemo(() => downstreamOf(activeId, nodes), [activeId, nodes]);
  const relatedIds = useMemo(
    () => new Set([activeId, ...upstream, ...downstream]),
    [activeId, upstream, downstream],
  );

  return (
    <div className="scroll-region w-full overflow-x-auto overflow-y-hidden rounded-card border border-border bg-surface">
      <svg
        role="img"
        aria-label="Roadmap dependency graph"
        width={layout.width}
        height={layout.height}
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        className="block min-w-full"
        style={{ minWidth: layout.width }}
      >
        <g aria-hidden>
          {layout.nodes.flatMap((ln) =>
            ln.node.prerequisites.map((preId) => {
              const src = layout.byId.get(preId);
              if (!src) return null;
              const isRelated =
                relatedIds.has(ln.node.id) &&
                relatedIds.has(src.node.id) &&
                (upstream.has(preId) ||
                  downstream.has(preId) ||
                  preId === activeId ||
                  ln.node.id === activeId);
              const x1 = src.x + NODE_W;
              const y1 = src.y + NODE_H / 2;
              const x2 = ln.x;
              const y2 = ln.y + NODE_H / 2;
              const midX = (x1 + x2) / 2;
              return (
                <path
                  key={`${preId}-${ln.node.id}`}
                  d={`M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`}
                  fill="none"
                  strokeWidth={isRelated ? 1.75 : 1.25}
                  className={cn(
                    "transition-[stroke,opacity] duration-200",
                    isRelated ? "stroke-primary/70" : "stroke-border",
                  )}
                  opacity={isRelated || (!hoveredId && selectedId === activeId) ? 1 : 0.5}
                />
              );
            }),
          )}
        </g>

        {layout.nodes.map((ln) => {
          const n = ln.node;
          const Icon = statusIcon[n.status];
          const isSelected = n.id === selectedId;
          const isRelated = relatedIds.has(n.id);
          const dimmed = activeId !== n.id && !isRelated;
          const r = 15;
          const c = 2 * Math.PI * r;
          return (
            <foreignObject key={n.id} x={ln.x} y={ln.y} width={NODE_W} height={NODE_H}>
              <button
                type="button"
                tabIndex={-1}
                data-node-id={n.id}
                onMouseEnter={() => setHoveredId(n.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(n.id)}
                onBlur={() => setHoveredId(null)}
                onClick={() => onSelect(n.id)}
                aria-current={isSelected}
                aria-label={`${n.title}, ${n.status}, ${n.completion}% complete, ${n.hours} hours`}
                className={cn(
                  "flex h-full w-full flex-col justify-between gap-1.5 rounded-control border bg-background px-3 py-2.5 text-left transition-[transform,border-color,opacity] duration-200 ease-[var(--ease-standard)]",
                  isSelected
                    ? "border-primary/60 bg-elevated"
                    : "border-border hover:border-border-strong hover:-translate-y-px",
                  dimmed && "opacity-40",
                )}
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate type-nav text-foreground">{n.title}</span>
                    <span className="mt-0.5 flex items-center gap-1.5 type-cli text-muted-foreground">
                      <Icon className={cn("size-3", statusText[n.status])} strokeWidth={1.9} />
                      {n.hours}h · {"★".repeat(n.difficulty)}
                      {"☆".repeat(5 - n.difficulty)}
                    </span>
                  </span>
                  <svg width={30} height={30} viewBox="0 0 30 30" className="shrink-0">
                    <circle
                      cx={15}
                      cy={15}
                      r={r}
                      fill="none"
                      strokeWidth={2.5}
                      className="stroke-border"
                    />
                    <circle
                      cx={15}
                      cy={15}
                      r={r}
                      fill="none"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      className={statusRing[n.status]}
                      strokeDasharray={`${(c * n.completion) / 100} ${c}`}
                      transform="rotate(-90 15 15)"
                    />
                    <text
                      x="50%"
                      y="52%"
                      dominantBaseline="central"
                      textAnchor="middle"
                      className="fill-foreground"
                      style={{ fontSize: 8, fontFamily: "var(--font-family-mono)" }}
                    >
                      {n.completion}
                    </text>
                  </svg>
                </span>
                <span className="type-cli text-muted-foreground">
                  {n.prerequisites.length ? `needs ${n.prerequisites.length}` : "no prereqs"}
                </span>
              </button>
            </foreignObject>
          );
        })}
      </svg>
    </div>
  );
}

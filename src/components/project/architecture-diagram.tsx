import { useState } from "react";
import { cn } from "@/lib/utils";

type Node = {
  id: string;
  label: string;
  sublabel?: string;
  x: number;
  y: number;
  color: string;
};

type Edge = { from: string; to: string };

const nodes: Node[] = [
  {
    id: "client",
    label: "Client",
    sublabel: "HTTP/SSE",
    x: 200,
    y: 40,
    color: "var(--color-info)",
  },
  {
    id: "router",
    label: "Router",
    sublabel: "Rust · Axum",
    x: 200,
    y: 130,
    color: "var(--color-primary)",
  },
  {
    id: "replica1",
    label: "Replica A",
    sublabel: "vLLM · GPU-0",
    x: 90,
    y: 230,
    color: "var(--color-accent)",
  },
  {
    id: "replica2",
    label: "Replica B",
    sublabel: "vLLM · GPU-1",
    x: 310,
    y: 230,
    color: "var(--color-accent)",
  },
  {
    id: "metrics",
    label: "Metrics",
    sublabel: "Prometheus",
    x: 90,
    y: 330,
    color: "var(--color-warning)",
  },
  {
    id: "gpu",
    label: "GPU",
    sublabel: "CUDA · NVML",
    x: 310,
    y: 330,
    color: "var(--color-research)",
  },
  {
    id: "grafana",
    label: "Grafana",
    sublabel: "Dashboard",
    x: 200,
    y: 420,
    color: "var(--color-warning)",
  },
];

const edges: Edge[] = [
  { from: "client", to: "router" },
  { from: "router", to: "replica1" },
  { from: "router", to: "replica2" },
  { from: "replica1", to: "metrics" },
  { from: "replica2", to: "gpu" },
  { from: "metrics", to: "grafana" },
  { from: "gpu", to: "grafana" },
];

const descriptions: Record<string, string> = {
  client:
    "HTTP clients connect via SSE. The router accepts streaming connections and maintains session state.",
  router:
    "The core Rust + Axum router polls replica queue depth every 250ms, selecting the least-loaded target.",
  replica1:
    "vLLM replica bound to GPU-0. Exposes /health and /metrics endpoints for queue-depth polling.",
  replica2:
    "vLLM replica bound to GPU-1. Hot standby with automatic failover if queue exceeds threshold.",
  metrics: "Prometheus scrapes latency, TTFT, TPOT and queue depth from all replicas every 15s.",
  gpu: "NVML-based GPU metrics: utilization, memory, temperature fed into the scheduling signal.",
  grafana: "Real-time Grafana dashboard with latency heatmaps, throughput charts and alert rules.",
};

function getCenter(node: Node) {
  return { cx: node.x, cy: node.y };
}

export function ArchitectureDiagram() {
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  const selectedNode = nodes.find((n) => n.id === selected);

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:gap-6">
      {/* SVG diagram */}
      <div className="overflow-auto rounded-xl border border-border bg-terminal/30 p-4">
        <svg
          viewBox="0 0 400 480"
          className="mx-auto w-full max-w-xs lg:max-w-none"
          style={{ minWidth: 300, height: "auto" }}
          aria-label="Architecture diagram"
        >
          {/* Edges */}
          {edges.map((e) => {
            const from = nodes.find((n) => n.id === e.from)!;
            const to = nodes.find((n) => n.id === e.to)!;
            const isHighlighted =
              selected === e.from || selected === e.to || hovered === e.from || hovered === e.to;
            return (
              <line
                key={`${e.from}-${e.to}`}
                x1={getCenter(from).cx}
                y1={getCenter(from).cy}
                x2={getCenter(to).cx}
                y2={getCenter(to).cy}
                stroke={isHighlighted ? "var(--color-primary)" : "var(--color-border-strong)"}
                strokeWidth={isHighlighted ? 2 : 1}
                strokeDasharray={isHighlighted ? "none" : "4 3"}
                className="transition-all duration-200"
              />
            );
          })}

          {/* Nodes */}
          {nodes.map((node) => {
            const isSelected = selected === node.id;
            const isHovered = hovered === node.id;
            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => setSelected(isSelected ? null : node.id)}
                onMouseEnter={() => setHovered(node.id)}
                onMouseLeave={() => setHovered(null)}
                className="cursor-pointer"
              >
                {/* Glow ring */}
                {(isSelected || isHovered) && (
                  <circle r={28} fill="none" stroke={node.color} strokeWidth={1.5} opacity={0.4} />
                )}
                {/* Node circle */}
                <circle
                  r={22}
                  fill={isSelected ? node.color : "var(--color-elevated)"}
                  stroke={isSelected || isHovered ? node.color : "var(--color-border)"}
                  strokeWidth={isSelected ? 2 : 1.5}
                  className="transition-all duration-200"
                />
                {/* Label */}
                <text
                  textAnchor="middle"
                  dy={-3}
                  fill={isSelected ? "var(--color-background)" : "var(--color-foreground)"}
                  fontSize={9}
                  fontFamily="var(--font-mono)"
                  fontWeight={600}
                  className="select-none transition-colors duration-200"
                >
                  {node.label}
                </text>
                {node.sublabel && (
                  <text
                    textAnchor="middle"
                    dy={8}
                    fill={isSelected ? "var(--color-background)" : "var(--color-muted-foreground)"}
                    fontSize={7}
                    fontFamily="var(--font-mono)"
                    className="select-none transition-colors duration-200"
                  >
                    {node.sublabel}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Info panel */}
      <div className="flex-1">
        {selectedNode ? (
          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="mb-2 flex items-center gap-2">
              <span
                className="inline-block size-2.5 rounded-full"
                style={{ background: selectedNode.color }}
              />
              <h3 className="type-nav text-foreground">{selectedNode.label}</h3>
              {selectedNode.sublabel && (
                <span className="rounded-full border border-border px-2 py-0.5 type-cli text-muted-foreground">
                  {selectedNode.sublabel}
                </span>
              )}
            </div>
            <p className="type-body text-foreground">{descriptions[selectedNode.id]}</p>
            <div className="mt-3 border-t border-border pt-3">
              <p className="type-label mb-1.5">Connected to:</p>
              <div className="flex flex-wrap gap-1.5">
                {edges
                  .filter((e) => e.from === selectedNode.id || e.to === selectedNode.id)
                  .map((e) => {
                    const other = nodes.find(
                      (n) => n.id === (e.from === selectedNode.id ? e.to : e.from),
                    )!;
                    return (
                      <button
                        key={other.id}
                        type="button"
                        onClick={() => setSelected(other.id)}
                        className="rounded-full border border-border bg-elevated px-2.5 py-0.5 type-cli text-muted-foreground transition-colors duration-150 hover:border-primary/50 hover:text-primary"
                      >
                        {other.label}
                      </button>
                    );
                  })}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex h-full min-h-32 items-center justify-center rounded-xl border border-dashed border-border text-center">
            <div>
              <p className="type-nav text-muted-foreground">Click a node to explore</p>
              <p className="mt-1 type-caption">
                {nodes.length} components · {edges.length} connections
              </p>
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5">
          {[
            { color: "var(--color-info)", label: "Client" },
            { color: "var(--color-primary)", label: "Router" },
            { color: "var(--color-accent)", label: "Replica" },
            { color: "var(--color-research)", label: "GPU" },
            { color: "var(--color-warning)", label: "Observability" },
          ].map((l) => (
            <span key={l.label} className="flex items-center gap-1.5 type-caption">
              <span className="size-2 rounded-full" style={{ background: l.color }} />
              {l.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

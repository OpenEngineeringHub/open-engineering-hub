import { cn } from "@/lib/utils";

/**
 * Engineering visual language — a calm, hand-drawn-in-code system diagram.
 * Vector only, token colors, no stock illustration.
 */
export function SystemDiagram({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 480 200"
      fill="none"
      role="img"
      aria-label="Diagram: source flows through build, run and observe stages"
      className={cn("w-full text-border", className)}
    >
      <defs>
        <marker
          id="oeh-arrow"
          markerWidth="6"
          markerHeight="6"
          refX="5"
          refY="3"
          orient="auto"
        >
          <path d="M0 0.5 5 3 0 5.5Z" fill="currentColor" />
        </marker>
      </defs>

      {[
        { x: 16, label: "source", accent: "var(--color-muted-foreground)" },
        { x: 136, label: "build", accent: "var(--color-primary)" },
        { x: 256, label: "run", accent: "var(--color-accent)" },
        { x: 376, label: "observe", accent: "var(--color-research)" },
      ].map((node) => (
        <g key={node.label}>
          <rect
            x={node.x}
            y={70}
            width={88}
            height={60}
            rx={12}
            stroke="currentColor"
            strokeWidth="1"
            fill="var(--color-surface)"
          />
          <circle cx={node.x + 16} cy={90} r={3} fill={node.accent} />
          <text
            x={node.x + 16}
            y={116}
            fill="var(--color-muted-foreground)"
            fontSize="11"
            fontFamily="var(--font-family-mono)"
          >
            {node.label}
          </text>
        </g>
      ))}

      {[104, 224, 344].map((x) => (
        <line
          key={x}
          x1={x}
          y1={100}
          x2={x + 28}
          y2={100}
          stroke="currentColor"
          strokeWidth="1"
          markerEnd="url(#oeh-arrow)"
        />
      ))}

      <path
        d="M420 130v28H60v-28"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="3 4"
        markerEnd="url(#oeh-arrow)"
      />
    </svg>
  );
}

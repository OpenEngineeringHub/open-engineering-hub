import { useState } from "react";
import { Info, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { lessonQuestions } from "@/lib/content/lessons";

export function Callout({
  kind,
  title,
  children,
}: {
  kind: "info" | "warning";
  title: string;
  children: React.ReactNode;
}) {
  const Icon = kind === "info" ? Info : TriangleAlert;
  const tone = kind === "info" ? "border-l-info text-info" : "border-l-warning text-warning";
  return (
    <div className={cn("border-l-2 py-1 pl-4", tone)}>
      <p className="flex items-center gap-1.5 type-label">
        <Icon className="size-3.5 shrink-0" strokeWidth={1.9} />
        {title}
      </p>
      <p className="mt-1.5 type-prose text-foreground/90">{children}</p>
    </div>
  );
}

export function ArchDiagram({ stages }: { stages: string[] }) {
  const boxW = 132;
  const gap = 40;
  const boxH = 44;
  const width = stages.length * boxW + (stages.length - 1) * gap;
  return (
    <div className="overflow-x-auto py-2">
      <svg
        role="img"
        aria-label={`Request path: ${stages.join(" to ")}`}
        width={width}
        height={boxH + 8}
        viewBox={`0 0 ${width} ${boxH + 8}`}
        className="min-w-[560px]"
      >
        {stages.map((stage, i) => {
          const x = i * (boxW + gap);
          return (
            <g key={stage}>
              <rect
                x={x}
                y={0}
                width={boxW}
                height={boxH}
                rx={8}
                className="fill-surface stroke-border"
                strokeWidth={1}
              />
              <text
                x={x + boxW / 2}
                y={boxH / 2}
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-foreground"
                style={{ fontSize: 11, fontFamily: "var(--font-family-mono)" }}
              >
                {stage}
              </text>
              {i < stages.length - 1 && (
                <line
                  x1={x + boxW}
                  y1={boxH / 2}
                  x2={x + boxW + gap}
                  y2={boxH / 2}
                  className="stroke-border-strong"
                  strokeWidth={1.5}
                  markerEnd="url(#arrow)"
                />
              )}
            </g>
          );
        })}
        <defs>
          <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 z" className="fill-border-strong" />
          </marker>
        </defs>
      </svg>
    </div>
  );
}

export function CheckpointQuiz() {
  return (
    <div className="grid gap-6">
      {lessonQuestions.map((q) => (
        <Question key={q.id} q={q} />
      ))}
    </div>
  );
}

function Question({ q }: { q: (typeof lessonQuestions)[number] }) {
  const [picked, setPicked] = useState<number | null>(null);

  return (
    <div>
      <p className="type-prose text-foreground">{q.prompt}</p>
      <div className="mt-3 grid gap-1.5">
        {q.options.map((o, i) => {
          const state =
            picked === null ? "idle" : i === q.answer ? "correct" : picked === i ? "wrong" : "idle";
          return (
            <button
              key={o}
              type="button"
              onClick={() => setPicked(i)}
              aria-pressed={picked === i}
              className={cn(
                "flex items-center gap-2 rounded-control border px-3 py-2 text-left type-nav transition-colors duration-150",
                state === "idle" && "border-border hover:border-border-strong hover:bg-elevated",
                state === "correct" && "border-primary/50 bg-primary/10 text-primary",
                state === "wrong" && "border-danger/50 bg-danger/10 text-danger",
              )}
            >
              <span className="type-cli text-muted-foreground">{String.fromCharCode(65 + i)}</span>
              {o}
            </button>
          );
        })}
      </div>
      {picked !== null ? (
        <p className="mt-3 type-caption">{q.explanation}</p>
      ) : (
        <p className="mt-3 type-caption">Select an answer to reveal feedback.</p>
      )}
    </div>
  );
}

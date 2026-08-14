/** Inline SVG figure illustrating a block-based memory layout, used across paper reading views. */
export function PaperFigure({ caption }: { caption: string }) {
  const blocks = Array.from({ length: 12 });
  return (
    <figure className="min-w-0 rounded-card border border-border bg-surface p-4">
      <svg viewBox="0 0 480 120" className="h-auto w-full" role="img" aria-label={caption}>
        <rect x="1" y="1" width="478" height="118" rx="8" className="fill-none stroke-border" />
        {blocks.map((_, i) => {
          const cols = 6;
          const col = i % cols;
          const row = Math.floor(i / cols);
          const x = 16 + col * 76;
          const y = 16 + row * 48;
          const filled = i % 3 !== 2;
          return (
            <rect
              key={i}
              x={x}
              y={y}
              width="64"
              height="34"
              rx="4"
              className={
                filled
                  ? "fill-research/25 stroke-research/60"
                  : "fill-transparent stroke-border-strong"
              }
              strokeDasharray={filled ? undefined : "3 2"}
            />
          );
        })}
      </svg>
      <figcaption className="mt-3 border-t border-border pt-2 type-caption">{caption}</figcaption>
    </figure>
  );
}

import { learningStats } from "@/lib/workspace-state";

export function LearningStats() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
      {learningStats.map((s) => (
        <div
          key={s.id}
          className="rounded-card border border-border bg-surface px-5 py-4 transition-[transform,border-color] duration-[170ms] ease-[var(--ease-standard)] hover:-translate-y-0.5 hover:border-border-strong"
        >
          <p className="type-cli text-foreground text-[18px] leading-6">{s.value}</p>
          <p className="mt-1 type-caption">{s.label}</p>
        </div>
      ))}
    </div>
  );
}

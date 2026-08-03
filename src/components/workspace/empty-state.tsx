import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The single empty-state pattern for the whole product.
 * No fake data, no marketing copy — a diagram, a sentence, an action.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-panel border border-dashed border-border bg-surface/40 px-8 py-16 text-center",
        className,
      )}
    >
      <div className="mb-4 flex size-12 items-center justify-center rounded-xl border border-border bg-elevated">
        <Icon className="size-5 text-muted-foreground" strokeWidth={1.5} />
      </div>
      <h2 className="type-title">{title}</h2>
      <p className="mt-2 max-w-sm type-caption">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

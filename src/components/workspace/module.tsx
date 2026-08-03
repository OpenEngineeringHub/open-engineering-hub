import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A workspace module: the repeating unit of the engineering OS surface.
 * Label rail on top, content below, one optional action.
 */
export function Module({
  label,
  action,
  children,
  className,
}: {
  label: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("min-w-0", className)}>
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 className="type-label">{label}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function ModuleSurface({
  children,
  className,
  interactive = false,
}: {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-card border border-border bg-surface elevation-raised",
        interactive &&
          "transition-colors duration-150 ease-[var(--ease-standard)] hover:border-border-strong hover:bg-elevated",
        className,
      )}
    >
      {children}
    </div>
  );
}

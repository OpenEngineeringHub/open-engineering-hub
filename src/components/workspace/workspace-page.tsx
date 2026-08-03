import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Standard workspace page frame: consistent gutters, max measure, rhythm. */
export function WorkspacePage({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-6xl px-6 py-10 md:px-10 md:py-14", className)}>
      {children}
    </div>
  );
}

export function WorkspaceHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-6 sm:flex sm:items-center sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="mb-2 type-label">{eyebrow}</p>}
        <h1 className="type-heading text-foreground">{title}</h1>
        {description && <p className="mt-2 max-w-2xl type-subtitle">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
}

/** Neutral surface used by every future page section. */
export function Panel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-card border border-border bg-surface p-6 transition-colors duration-200",
        className,
      )}
    >
      {children}
    </section>
  );
}

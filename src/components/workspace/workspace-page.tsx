import type { ReactNode } from "react";
import { Page, PageHeader, type Measure } from "@/components/layout/page";
import { cn } from "@/lib/utils";

/**
 * Back-compat wrapper over the layout engine.
 * New pages should use <Page> / <PageHeader> / <Section> directly.
 */
export function WorkspacePage({
  children,
  className,
  measure = "dashboard",
}: {
  children: ReactNode;
  className?: string;
  measure?: Measure;
}) {
  return (
    <Page measure={measure} className={className}>
      {children}
    </Page>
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
    <PageHeader
      eyebrow={eyebrow}
      title={title}
      description={description}
      actions={actions}
    />
  );
}

/** Neutral surface used by page sections that genuinely group content. */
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

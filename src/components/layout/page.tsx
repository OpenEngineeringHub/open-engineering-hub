import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Layout engine.
 *
 * Content decides the layout — not the other way round. Every page picks one
 * measure and one flow; nothing else in the app sets a page width.
 *
 *   form        680   settings, single-column forms
 *   doc         860   long-form reading (lessons)
 *   research   1080   reading + apparatus (papers, notebook)
 *   dashboard  1400   dense multi-column surfaces (workspace, progress)
 *   wide       1680   graphs and boards
 *   fluid       —     editors and workbenches that own the viewport
 */
export type Measure = "form" | "doc" | "research" | "dashboard" | "wide" | "fluid";

const measureClass: Record<Measure, string> = {
  form: "measure-form",
  doc: "measure-doc",
  research: "measure-research",
  dashboard: "measure-dashboard",
  wide: "measure-wide",
  fluid: "max-w-none",
};

/** Scrolling page. Centered on ultrawide, never stretched. */
export function Page({
  measure = "dashboard",
  children,
  className,
}: {
  measure?: Measure;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto w-full page-gutter pb-24 pt-8 sm:pt-10",
        measureClass[measure],
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * Workbench frame for pages that own the viewport (labs, editors).
 * No page scroll — each pane scrolls independently.
 */
export function Workbench({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex h-full min-h-0 w-full flex-col", className)}>{children}</div>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1 type-caption">
      {items.map((item, i) => (
        <span key={item.label} className="flex min-w-0 items-center gap-1">
          {i > 0 && (
            <ChevronRight
              aria-hidden
              className="size-3 shrink-0 text-muted-foreground/60"
              strokeWidth={1.75}
            />
          )}
          {item.to ? (
            <Link
              to={item.to}
              className="truncate transition-colors duration-150 hover:text-foreground"
            >
              {item.label}
            </Link>
          ) : (
            <span className="truncate text-foreground">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

/**
 * The one page header in the product: breadcrumb, title, description, actions.
 * Pages never open with a card.
 */
export function PageHeader({
  breadcrumb,
  eyebrow,
  title,
  description,
  actions,
  meta,
  className,
  size = "default",
}: {
  breadcrumb?: { label: string; to?: string }[];
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  meta?: ReactNode;
  className?: string;
  size?: "default" | "compact";
}) {
  return (
    <header className={cn("min-w-0", className)}>
      {breadcrumb && <Breadcrumbs items={breadcrumb} />}
      <div
        className={cn(
          "grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end",
          breadcrumb && "mt-3",
        )}
      >
        <div className="min-w-0">
          {eyebrow && <p className="mb-2 type-label">{eyebrow}</p>}
          <h1
            className={cn(
              "text-foreground",
              size === "compact" ? "type-heading" : "type-display",
            )}
          >
            {title}
          </h1>
          {description && (
            <p className="mt-3 max-w-[68ch] type-subtitle">{description}</p>
          )}
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-2 sm:justify-end">{actions}</div>
        )}
      </div>
      {meta && (
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">{meta}</div>
      )}
    </header>
  );
}

/**
 * A section is a heading plus content — not a container.
 * Cards only appear when the content inside genuinely groups.
 */
export function Section({
  title,
  description,
  action,
  children,
  className,
  as: As = "section",
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  as?: "section" | "div";
}) {
  return (
    <As className={cn("min-w-0", className)}>
      {title && (
        <div className="mb-4 flex min-w-0 items-baseline justify-between gap-4 border-b border-border pb-2">
          <div className="min-w-0">
            <h2 className="truncate type-label">{title}</h2>
            {description && <p className="mt-1 type-caption">{description}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </As>
  );
}

/** Vertical rhythm containers — the only way sections are spaced. */
export function Stack({
  gap = "section",
  children,
  className,
}: {
  gap?: "section" | "block" | "stack";
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        gap === "section" && "section-stack",
        gap === "block" && "block-stack",
        gap === "stack" && "flex flex-col gap-6",
        "min-w-0",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * Content + aside. Reflows to one column below `lg` — the aside is never
 * squeezed, it moves.
 */
export function SplitLayout({
  children,
  aside,
  asideWidth = "280px",
  asideFirst = false,
  className,
}: {
  children: ReactNode;
  aside: ReactNode;
  asideWidth?: string;
  asideFirst?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn("grid min-w-0 gap-8 lg:gap-10", className)}
      style={{
        gridTemplateColumns: undefined,
      }}
    >
      <div
        className="grid min-w-0 gap-8 lg:gap-10"
        style={
          {
            gridTemplateColumns: `minmax(0,1fr)`,
          } as React.CSSProperties
        }
      >
        <div
          className={cn(
            "grid min-w-0 gap-8 lg:gap-10",
            asideFirst
              ? "lg:grid-cols-[var(--aside)_minmax(0,1fr)]"
              : "lg:grid-cols-[minmax(0,1fr)_var(--aside)]",
          )}
          style={{ ["--aside" as string]: asideWidth }}
        >
          {asideFirst ? (
            <>
              <aside className="order-last min-w-0 lg:order-first">{aside}</aside>
              <div className="min-w-0">{children}</div>
            </>
          ) : (
            <>
              <div className="min-w-0">{children}</div>
              <aside className="min-w-0">{aside}</aside>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

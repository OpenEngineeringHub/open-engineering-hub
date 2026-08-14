import { useState, type ReactNode } from "react";
import { Check, Copy, Search, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Status chips & badges                                               */
/* ------------------------------------------------------------------ */

export type Tone = "neutral" | "primary" | "accent" | "warning" | "danger" | "research" | "info";

const toneClass: Record<Tone, string> = {
  neutral: "border-border bg-elevated text-muted-foreground",
  primary: "border-primary/40 bg-primary/10 text-primary",
  accent: "border-accent/40 bg-accent/10 text-accent",
  warning: "border-warning/40 bg-warning/10 text-warning",
  danger: "border-danger/40 bg-danger/10 text-danger",
  research: "border-research/40 bg-research/10 text-research",
  info: "border-info/40 bg-info/10 text-info",
};

export function StatusChip({
  tone = "neutral",
  icon: Icon,
  children,
  className,
}: {
  tone?: Tone;
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 type-cli",
        toneClass[tone],
        className,
      )}
    >
      {Icon && <Icon className="size-3.5" strokeWidth={1.9} />}
      {children}
    </span>
  );
}

export function MetaBadge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border border-border px-1.5 py-0.5 type-caption",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Difficulty({ level }: { level: number }) {
  return (
    <span className="type-cli text-muted-foreground" title={`Difficulty ${level}/5`}>
      {"★".repeat(level) + "☆".repeat(Math.max(0, 5 - level))}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Progress                                                            */
/* ------------------------------------------------------------------ */

export function ProgressBar({
  value,
  className,
  tone = "primary",
}: {
  value: number;
  className?: string;
  tone?: "primary" | "accent" | "muted";
}) {
  return (
    <div className={cn("h-1 w-full overflow-hidden rounded-full bg-border", className)}>
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-500 ease-[var(--ease-standard)]",
          tone === "primary" && "bg-primary",
          tone === "accent" && "bg-accent",
          tone === "muted" && "bg-border-strong",
        )}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}

export function Ring({ value, size = 44 }: { value: number; size?: number }) {
  const r = (size - 6) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        strokeWidth={3}
        className="stroke-border"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        strokeWidth={3}
        strokeLinecap="round"
        className="stroke-primary"
        strokeDasharray={`${(c * value) / 100} ${c}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text
        x="50%"
        y="50%"
        dominantBaseline="central"
        textAnchor="middle"
        className="fill-foreground"
        style={{ fontSize: 10, fontFamily: "var(--font-family-mono)" }}
      >
        {value}
      </text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Layout helpers                                                      */
/* ------------------------------------------------------------------ */

export function Toolbar({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2 rounded-control border border-border bg-surface px-2 py-2",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function SearchField({
  placeholder,
  value,
  onChange,
  shortcut,
  className,
}: {
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  shortcut?: string;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "flex h-9 min-w-0 flex-1 items-center gap-2 rounded-control border border-border bg-background px-3 transition-colors duration-150 focus-within:border-border-strong",
        className,
      )}
    >
      <Search className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent type-nav text-foreground outline-none placeholder:text-muted-foreground"
      />
      {shortcut && (
        <kbd className="hidden rounded border border-border bg-elevated px-1.5 py-0.5 type-cli text-muted-foreground sm:inline">
          {shortcut}
        </kbd>
      )}
    </label>
  );
}

export function FilterPills<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onChange(o)}
          className={cn(
            "h-8 rounded-control border px-3 type-nav transition-colors duration-150",
            value === o
              ? "border-primary/50 bg-primary/10 text-primary"
              : "border-transparent text-muted-foreground hover:bg-elevated hover:text-foreground",
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

export function SideRail({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <aside
      className={cn(
        "flex min-w-0 flex-col gap-4 rounded-card border border-border bg-surface p-4 elevation-raised",
        className,
      )}
    >
      {children}
    </aside>
  );
}

export function RailSection({
  label,
  action,
  children,
}: {
  label: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="type-label">{label}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

export function KeyHint({ keys }: { keys: string[] }) {
  return (
    <span className="inline-flex items-center gap-1">
      {keys.map((k) => (
        <kbd
          key={k}
          className="rounded border border-border bg-elevated px-1.5 py-0.5 type-cli text-muted-foreground"
        >
          {k}
        </kbd>
      ))}
    </span>
  );
}

export function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="min-w-0 rounded-card border border-border bg-surface px-4 py-3">
      <p className="type-cli text-[16px] leading-6 text-foreground">{value}</p>
      <p className="mt-0.5 type-caption">{label}</p>
      {hint && <p className="mt-1 type-cli text-muted-foreground">{hint}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Code block with copy                                                */
/* ------------------------------------------------------------------ */

export function CodeBlock({
  code,
  language = "bash",
  filename,
  className,
}: {
  code: string;
  language?: string;
  filename?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <figure
      className={cn("overflow-hidden rounded-card border border-border bg-terminal", className)}
    >
      <figcaption className="flex items-center gap-2 border-b border-border/60 px-3 py-1.5">
        <span className="type-cli text-terminal-foreground/50">{filename ?? language}</span>
        <button
          type="button"
          onClick={copy}
          className="ml-auto inline-flex h-6 items-center gap-1.5 rounded-md border border-border/60 px-2 type-cli text-terminal-foreground/70 transition-colors duration-150 hover:bg-elevated/30 hover:text-terminal-foreground"
        >
          {copied ? (
            <Check className="size-3" strokeWidth={2} />
          ) : (
            <Copy className="size-3" strokeWidth={2} />
          )}
          {copied ? "copied" : "copy"}
        </button>
      </figcaption>
      <pre className="overflow-x-auto px-3 py-3">
        <code className="type-cli whitespace-pre text-terminal-foreground/90">{code}</code>
      </pre>
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* Empty / seeded state                                                */
/* ------------------------------------------------------------------ */

export function SeededEmptyState({
  icon: Icon,
  title,
  description,
  primary,
  secondary,
  sample,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  primary?: ReactNode;
  secondary?: ReactNode;
  sample?: ReactNode;
}) {
  return (
    <div className="grid-field rounded-card border border-border bg-surface/60 px-8 py-12 text-center">
      <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl border border-border bg-elevated">
        <Icon className="size-5 text-muted-foreground" strokeWidth={1.5} />
      </div>
      <h3 className="type-title text-foreground">{title}</h3>
      <p className="mx-auto mt-2 max-w-md type-caption">{description}</p>
      {(primary || secondary) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {primary}
          {secondary}
        </div>
      )}
      {sample && <div className="mt-8 text-left">{sample}</div>}
    </div>
  );
}

export const buttonPrimary =
  "inline-flex h-9 items-center gap-2 rounded-control bg-primary px-4 type-button text-primary-foreground transition-transform duration-150 ease-[var(--ease-standard)] hover:opacity-95 active:scale-[0.98]";

export const buttonGhost =
  "inline-flex h-9 items-center gap-2 rounded-control border border-border bg-surface px-4 type-button text-foreground transition-colors duration-150 hover:border-border-strong hover:bg-elevated";

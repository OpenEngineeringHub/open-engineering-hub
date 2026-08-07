import { useState, type ReactNode } from "react";
import { ChevronRight, CircleAlert, Copy, FlaskConical, Play, Quote, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";
import { useFocusable } from "./lesson-focus";

/* ------------------------------------------------------------------ */
/* Reading rhythm                                                      */
/* ------------------------------------------------------------------ */

/** A lesson section: heading + flowing content, never a card. */
export function DocSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  const focusable = useFocusable({ kind: "section", id, label: title });
  return (
    <section id={id} data-doc-section className="scroll-mt-16 pt-14 first:pt-0" {...focusable}>
      <h2 className="type-doc-h2 text-foreground">{title}</h2>
      <div className="mt-6 grid gap-6">{children}</div>
    </section>
  );
}

export function SubHeading({ children }: { children: ReactNode }) {
  return <h3 className="mt-2 type-doc-h3 text-foreground">{children}</h3>;
}

export function Prose({ children }: { children: ReactNode }) {
  return <p className="type-doc-body">{children}</p>;
}

export function InlineCode({ children }: { children: ReactNode }) {
  return (
    <code className="rounded border border-border/70 bg-elevated/60 px-1 py-px type-code text-[0.92em] text-foreground/90">
      {children}
    </code>
  );
}

/* ------------------------------------------------------------------ */
/* Formula                                                             */
/* ------------------------------------------------------------------ */

export function Formula({
  title,
  lhs,
  terms,
  note,
}: {
  title: string;
  lhs: string;
  terms: string[];
  note?: string;
}) {
  return (
    <figure className="border-y border-border py-6">
      <figcaption className="mb-4 type-label">{title}</figcaption>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 type-code text-[15px] text-foreground">
        <span className="text-primary">{lhs}</span>
        <span className="text-muted-foreground">=</span>
        {terms.map((t, i) => (
          <span key={t} className="flex items-center gap-3">
            {i > 0 && <span className="text-muted-foreground">+</span>}
            <span>{t}</span>
          </span>
        ))}
      </div>
      {note && <p className="mt-4 type-caption">{note}</p>}
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* Diagram frame                                                       */
/* ------------------------------------------------------------------ */

export function DiagramFrame({
  id,
  caption,
  children,
}: {
  id: string;
  caption: string;
  children: ReactNode;
}) {
  const focusable = useFocusable({ kind: "diagram", id, label: caption });
  return (
    <figure
      tabIndex={0}
      className="rounded-card border border-border bg-surface/50 px-4 py-6 outline-none transition-colors duration-150 hover:border-border-strong focus-visible:border-primary"
      {...focusable}
    >
      {children}
      <figcaption className="mt-4 type-caption">{caption}</figcaption>
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* Code sample                                                         */
/* ------------------------------------------------------------------ */

export function CodeSample({
  id,
  filename,
  language,
  code,
  collapsible = false,
  onRun,
}: {
  id: string;
  filename: string;
  language: string;
  code: string;
  collapsible?: boolean;
  onRun?: () => void;
}) {
  const [open, setOpen] = useState(true);
  const [copied, setCopied] = useState(false);
  const focusable = useFocusable({
    kind: "code",
    id,
    label: filename,
    meta: { language, lines: String(code.split("\n").length) },
  });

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
      className="overflow-hidden rounded-card border border-border bg-terminal"
      {...focusable}
    >
      <figcaption className="flex items-center gap-2 border-b border-border/50 px-2.5 py-1.5">
        {collapsible && (
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label={open ? "Collapse code" : "Expand code"}
            className="rounded p-0.5 text-terminal-foreground/50 transition-colors duration-150 hover:text-terminal-foreground"
          >
            <ChevronRight
              className={cn("size-3.5 transition-transform duration-150", open && "rotate-90")}
              strokeWidth={2}
            />
          </button>
        )}
        <span className="min-w-0 truncate type-cli text-terminal-foreground/70">{filename}</span>
        <span className="shrink-0 type-cli text-terminal-foreground/35">{language}</span>
        <div className="ml-auto flex shrink-0 items-center gap-1">
          {onRun && (
            <DockAction icon={Play} onClick={onRun}>
              run
            </DockAction>
          )}
          <DockAction icon={FlaskConical}>lab</DockAction>
          <DockAction icon={Copy} onClick={copy}>
            {copied ? "copied" : "copy"}
          </DockAction>
        </div>
      </figcaption>
      {open && (
        <pre className="overflow-x-auto px-3 py-3">
          <code className="type-cli whitespace-pre text-terminal-foreground/90">{code}</code>
        </pre>
      )}
    </figure>
  );
}

function DockAction({
  icon: Icon,
  children,
  onClick,
}: {
  icon: typeof Play;
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-6 items-center gap-1 rounded-md px-1.5 type-cli text-terminal-foreground/55 transition-colors duration-150 hover:bg-elevated/25 hover:text-terminal-foreground"
    >
      <Icon className="size-3" strokeWidth={2} />
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Engineering insight                                                 */
/* ------------------------------------------------------------------ */

export function Insight({ org, title, body }: { org: string; title: string; body: string }) {
  return (
    <aside className="border-l-2 border-l-accent pl-4">
      <p className="flex items-center gap-2 type-label text-accent">
        <Quote className="size-3" strokeWidth={2.2} />
        {org} · in production
      </p>
      <p className="mt-2 type-doc-body text-foreground">{title}</p>
      <p className="mt-2 type-doc-body">{body}</p>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* Mistakes accordion                                                  */
/* ------------------------------------------------------------------ */

export function MistakeList({ items }: { items: { id: string; title: string; body: string }[] }) {
  return (
    <div className="border-t border-border">
      {items.map((m) => (
        <details key={m.id} className="group border-b border-border">
          <summary className="flex cursor-pointer list-none items-center gap-2.5 py-3 type-doc-body text-foreground marker:hidden">
            <CircleAlert className="size-3.5 shrink-0 text-danger" strokeWidth={1.9} />
            <span className="min-w-0 flex-1">{m.title}</span>
            <ChevronRight
              className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-90"
              strokeWidth={2}
            />
          </summary>
          <p className="pb-4 pl-6 type-doc-body">{m.body}</p>
        </details>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Try yourself                                                        */
/* ------------------------------------------------------------------ */

export function TryYourself({
  goal,
  steps,
  command,
  onRun,
}: {
  goal: string;
  steps: string[];
  command: string;
  onRun?: () => void;
}) {
  return (
    <div className="border-l-2 border-l-primary pl-4">
      <p className="flex items-center gap-2 type-label text-primary">
        <Terminal className="size-3" strokeWidth={2.2} />
        Try yourself
      </p>
      <p className="mt-2 type-doc-body text-foreground">{goal}</p>
      <ol className="mt-3 grid gap-2">
        {steps.map((s, i) => (
          <li key={s} className="flex gap-3 type-doc-body">
            <span className="type-cli text-muted-foreground">{i + 1}</span>
            <span>{s}</span>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded-control border border-border bg-terminal px-2.5 py-1.5 type-cli text-terminal-foreground/85">
          {command}
        </code>
        <button
          type="button"
          onClick={onRun}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-control bg-primary px-3 type-button text-primary-foreground transition-transform duration-150 active:scale-[0.98]"
        >
          <Play className="size-3.5" strokeWidth={2.2} />
          Run
        </button>
      </div>
    </div>
  );
}

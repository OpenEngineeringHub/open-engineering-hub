import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Bookmark,
  Check,
  ChevronRight,
  Circle,
  Clock,
  Gauge,
  Lightbulb,
  ListTree,
  Play,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { WorkspacePage } from "@/components/workspace/workspace-page";
import { ModuleSurface } from "@/components/workspace/module";
import {
  CodeBlock,
  KeyHint,
  ProgressBar,
  RailSection,
  SideRail,
  StatusChip,
  buttonGhost,
} from "@/components/common/primitives";
import {
  activeLesson,
  lessonCallouts,
  lessonMath,
  lessonPerformance,
  lessonQuestions,
  lessonServerCode,
  lessonTree,
} from "@/lib/content/lessons";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/lessons")({
  head: () => ({
    meta: [
      { title: "Lessons — Streaming tokens over SSE" },
      {
        name: "description",
        content:
          "Engineering documentation with architecture diagrams, runnable code, interactive checks, performance notes and common mistakes.",
      },
      { property: "og:title", content: "Lessons — Streaming tokens over SSE" },
      {
        property: "og:description",
        content: "Documentation-grade lessons: objectives, diagrams, code, checks and performance notes.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LessonsPage,
});

function LessonsPage() {
  const [bookmarked, setBookmarked] = useState(false);

  return (
    <WorkspacePage className="max-w-7xl">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,250px)_minmax(0,1fr)_minmax(0,230px)]">
        <LessonTree />

        <article className="min-w-0">
          <header>
            <div className="flex flex-wrap items-center gap-3">
              <p className="type-cli text-primary">{activeLesson.track}</p>
              <span aria-hidden className="h-3 w-px bg-border-strong" />
              <span className="type-caption">{activeLesson.chapter}</span>
              <span className="inline-flex items-center gap-1.5 type-caption">
                <Clock className="size-3.5" strokeWidth={1.75} />
                {activeLesson.readMinutes} min read
              </span>
              <button
                type="button"
                onClick={() => setBookmarked((b) => !b)}
                aria-pressed={bookmarked}
                className={cn(
                  "ml-auto inline-flex h-8 items-center gap-1.5 rounded-control border px-3 type-button transition-colors duration-150",
                  bookmarked
                    ? "border-primary/50 bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:bg-elevated hover:text-foreground",
                )}
              >
                <Bookmark className="size-3.5" strokeWidth={1.9} />
                {bookmarked ? "Bookmarked" : "Bookmark"}
              </button>
            </div>
            <h1 className="mt-3 type-heading text-foreground">{activeLesson.title}</h1>
            <div className="mt-4 flex items-center gap-3">
              <ProgressBar value={activeLesson.progress} className="max-w-xs" />
              <span className="type-cli text-muted-foreground">{activeLesson.progress}% complete</span>
            </div>
          </header>

          <ModuleSurface className="mt-6 border-l-2 border-l-primary p-5">
            <h2 className="type-label">Learning objective</h2>
            <p className="mt-2 type-body">{activeLesson.objective}</p>
          </ModuleSurface>

          <Section id="why" title="Why streaming changes the transport">
            <p className="type-body">
              A unary completion is a single response: the server generates 400 tokens, then writes
              them. Perceived latency is the full generation time — three to eight seconds. Streaming
              splits that into two independent budgets: time to first token (TTFT) and time per output
              token (TPOT). The user judges the first, your GPU bill is set by the second.
            </p>
            <p className="mt-3 type-body">
              The catch is that every layer between the decoder and the browser was built to buffer.
              Compression middleware wants a full block. nginx wants a full proxy buffer. Frameworks
              want a Content-Length. Streaming is mostly the work of switching all of that off.
            </p>
            <div className="mt-4 rounded-card border border-border bg-elevated/60 px-4 py-3">
              <p className="type-cli text-muted-foreground">latency model</p>
              <pre className="mt-1 type-cli whitespace-pre text-foreground">{lessonMath}</pre>
            </div>
          </Section>

          <Section id="architecture" title="Request path architecture">
            <div className="grid-field flex flex-wrap items-center gap-2 rounded-card border border-border bg-background/40 p-5">
              {activeLesson.pipeline.map((stage, i) => (
                <div key={stage} className="flex items-center gap-2">
                  <span className="rounded-md border border-border bg-surface px-3 py-1.5 type-cli text-muted-foreground">
                    {stage}
                  </span>
                  {i < activeLesson.pipeline.length - 1 && (
                    <ChevronRight className="size-3.5 text-border-strong" strokeWidth={2} />
                  )}
                </div>
              ))}
            </div>
            <p className="mt-3 type-body">
              Each hop can hold your tokens. Prove where they stop by curling the origin with{" "}
              <code className="rounded border border-border bg-elevated px-1 py-0.5 type-cli">-N</code>{" "}
              and then walking outward one hop at a time.
            </p>
          </Section>

          <Section id="implementation" title="Server implementation">
            <CodeBlock code={lessonServerCode} language="python" filename="app/stream.py" />
            <div className="mt-4 grid gap-2">
              {lessonCallouts.map((c) => (
                <Callout key={c.id} kind={c.kind} title={c.title} body={c.body} />
              ))}
            </div>
          </Section>

          <Section id="check" title="Check your understanding">
            <div className="grid gap-3">
              {lessonQuestions.map((q) => (
                <Question key={q.id} q={q} />
              ))}
            </div>
          </Section>

          <Section id="pitfalls" title="Common mistakes">
            <ul className="grid gap-2">
              {[
                "Adding a response-level gzip middleware globally and forgetting event-stream routes.",
                "Computing token counts by draining the generator before returning it.",
                "Relying on the client to detect a dead stream instead of sending heartbeats.",
                "Load-testing with a client that reads the whole body — it hides all buffering bugs.",
              ].map((m) => (
                <li key={m} className="flex gap-2 rounded-control border border-border bg-surface px-3 py-2">
                  <TriangleAlert className="mt-0.5 size-3.5 shrink-0 text-warning" strokeWidth={1.9} />
                  <span className="type-body">{m}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="performance" title="Performance notes">
            <div className="grid gap-3 sm:grid-cols-2">
              {lessonPerformance.map((p) => (
                <div key={p.label} className="rounded-card border border-border bg-surface px-4 py-3">
                  <p className="type-caption">{p.label}</p>
                  <p className="mt-0.5 type-cli text-[15px] text-foreground">{p.value}</p>
                  <p className="mt-1 type-caption">{p.note}</p>
                </div>
              ))}
            </div>
          </Section>
        </article>

        <SideRail className="h-fit xl:sticky xl:top-6">
          <RailSection label="On this page">
            <nav className="grid gap-0.5">
              {activeLesson.toc.map((t) => (
                <a
                  key={t.id}
                  href={`#${t.id}`}
                  className="truncate rounded-md px-2 py-1 type-caption transition-colors duration-150 hover:bg-elevated hover:text-foreground"
                >
                  {t.label}
                </a>
              ))}
            </nav>
          </RailSection>

          <RailSection label="Engineering tips">
            <div className="rounded-control border border-border bg-elevated px-3 py-2">
              <p className="type-body">
                Measure TTFT from the client, not the server. Server-side timers miss the proxy that
                is holding your first byte.
              </p>
            </div>
          </RailSection>

          <RailSection label="Keyboard">
            <ul className="grid gap-1.5">
              {[
                ["Next lesson", ["J"]],
                ["Previous lesson", ["K"]],
                ["Bookmark", ["B"]],
                ["Command palette", ["⌘", "K"]],
                ["Toggle terminal", ["⌘", "`"]],
              ].map(([label, keys]) => (
                <li key={label as string} className="flex items-center justify-between gap-2">
                  <span className="type-caption">{label as string}</span>
                  <KeyHint keys={keys as string[]} />
                </li>
              ))}
            </ul>
          </RailSection>

          <RailSection label="Next up">
            <button type="button" className={cn(buttonGhost, "w-full justify-between")}>
              Load balancing replicas
              <ChevronRight className="size-4" strokeWidth={2} />
            </button>
          </RailSection>
        </SideRail>
      </div>
    </WorkspacePage>
  );
}

function LessonTree() {
  return (
    <ModuleSurface className="h-fit p-3 xl:sticky xl:top-6">
      <h2 className="mb-2 flex items-center gap-2 px-2 type-label">
        <ListTree className="size-3.5" strokeWidth={1.75} />
        Lessons
      </h2>
      <nav className="grid gap-3">
        {lessonTree.map((section) => (
          <div key={section.id}>
            <p className="px-2 type-caption">{section.title}</p>
            <ul className="mt-1 grid gap-0.5">
              {section.lessons.map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    className={cn(
                      "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors duration-150",
                      l.status === "active"
                        ? "bg-elevated text-foreground"
                        : "text-muted-foreground hover:bg-elevated hover:text-foreground",
                    )}
                  >
                    {l.status === "done" ? (
                      <Check className="size-3.5 shrink-0 text-primary" strokeWidth={2} />
                    ) : l.status === "active" ? (
                      <Play className="size-3.5 shrink-0 text-accent" strokeWidth={2} />
                    ) : (
                      <Circle className="size-3.5 shrink-0 text-border-strong" strokeWidth={2} />
                    )}
                    <span className="min-w-0 flex-1 truncate type-nav">{l.title}</span>
                    <span className="shrink-0 type-cli text-muted-foreground">{l.minutes}m</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </ModuleSurface>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-10 scroll-mt-20">
      <h2 className="type-title text-foreground">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Callout({
  kind,
  title,
  body,
}: {
  kind: "best-practice" | "mistake" | "tip";
  title: string;
  body: string;
}) {
  const [open, setOpen] = useState(kind === "best-practice");
  const meta = {
    "best-practice": { icon: ShieldCheck, tone: "text-primary", label: "Best practice" },
    mistake: { icon: TriangleAlert, tone: "text-warning", label: "Common mistake" },
    tip: { icon: Lightbulb, tone: "text-accent", label: "Engineering tip" },
  }[kind];
  const Icon = meta.icon;

  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-4 py-2.5 text-left transition-colors duration-150 hover:bg-elevated"
      >
        <Icon className={cn("size-4 shrink-0", meta.tone)} strokeWidth={1.9} />
        <span className="min-w-0 flex-1">
          <span className="block type-caption">{meta.label}</span>
          <span className="block type-nav text-foreground">{title}</span>
        </span>
        <ChevronRight
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform duration-150",
            open && "rotate-90",
          )}
          strokeWidth={2}
        />
      </button>
      {open && <p className="border-t border-border px-4 py-3 type-body">{body}</p>}
    </div>
  );
}

function Question({ q }: { q: (typeof lessonQuestions)[number] }) {
  const [picked, setPicked] = useState<number | null>(null);

  return (
    <div className="rounded-card border border-border bg-surface p-4">
      <p className="type-body text-foreground">{q.prompt}</p>
      <div className="mt-3 grid gap-1.5">
        {q.options.map((o, i) => {
          const state = picked === null ? "idle" : i === q.answer ? "correct" : picked === i ? "wrong" : "idle";
          return (
            <button
              key={o}
              type="button"
              onClick={() => setPicked(i)}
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
      {picked !== null && (
        <p className="mt-3 flex gap-2 type-caption">
          <Gauge className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.75} />
          {q.explanation}
        </p>
      )}
      {picked === null && (
        <p className="mt-3">
          <StatusChip>select an answer</StatusChip>
        </p>
      )}
    </div>
  );
}

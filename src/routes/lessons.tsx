import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Clock, ListTree } from "lucide-react";
import { Page, PageHeader, Stack } from "@/components/layout/page";
import { CodeBlock, ProgressBar } from "@/components/common/primitives";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { LessonNav } from "@/components/lesson/lesson-nav";
import { LessonToc } from "@/components/lesson/lesson-toc";
import { ArchDiagram, Callout, CheckpointQuiz } from "@/components/lesson/lesson-doc";
import {
  activeLesson,
  lessonCallouts,
  lessonMath,
  lessonPerformance,
  lessonServerCode,
} from "@/lib/content/lessons";

export const Route = createFileRoute("/lessons")({
  head: () => ({
    meta: [
      { title: "Lessons — Streaming tokens over SSE" },
      {
        name: "description",
        content:
          "A documentation-style walkthrough of server-sent event streaming: transport architecture, a working FastAPI implementation, and a checkpoint quiz.",
      },
      { property: "og:title", content: "Lessons — Streaming tokens over SSE" },
      {
        property: "og:description",
        content: "Read the lesson on delivering the first token in under 200ms and keeping the stream unbuffered end to end.",
      },
      { property: "og:type", content: "article" },
    ],
  }),
  component: LessonsPage,
});

function LessonsPage() {
  return (
    <Page measure="wide">
      <div className="grid gap-10 xl:grid-cols-[220px_minmax(0,1fr)_200px]">
        <NavColumn />

        <article className="min-w-0">
          <MobileToc />
          <Doc />
        </article>

        <aside className="hidden min-w-0 xl:block">
          <div className="scroll-region sticky top-6 max-h-[calc(100vh-3rem)]">
            <p className="mb-3 type-label">On this page</p>
            <LessonToc items={activeLesson.toc} />
          </div>
        </aside>
      </div>
    </Page>
  );
}

function NavColumn() {
  return (
    <aside className="hidden min-w-0 xl:block">
      <div className="scroll-region sticky top-6 max-h-[calc(100vh-3rem)] pr-2">
        <p className="mb-3 flex items-center gap-1.5 type-label">
          <ListTree className="size-3.5" strokeWidth={1.75} />
          Lessons
        </p>
        <LessonNav activeId={activeLesson.id} />
      </div>
    </aside>
  );
}

function MobileToc() {
  return (
    <div className="mb-8 flex items-center gap-2 xl:hidden">
      <Sheet>
        <SheetTrigger asChild>
          <button
            type="button"
            className="inline-flex h-9 items-center gap-2 rounded-control border border-border bg-surface px-3 type-button text-foreground transition-colors duration-150 hover:border-border-strong hover:bg-elevated"
          >
            <ListTree className="size-4" strokeWidth={1.75} />
            Lessons
          </button>
        </SheetTrigger>
        <SheetContent side="left" className="scroll-region overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Lessons</SheetTitle>
          </SheetHeader>
          <div className="mt-4">
            <LessonNav activeId={activeLesson.id} />
          </div>
        </SheetContent>
      </Sheet>

      <details className="ml-auto min-w-0 flex-1 rounded-control border border-border bg-surface px-3 py-2">
        <summary className="cursor-pointer type-nav text-foreground">On this page</summary>
        <div className="mt-3">
          <LessonToc items={activeLesson.toc} />
        </div>
      </details>
    </div>
  );
}

function Doc() {
  return (
    <div className="prose-measure">
      <p className="type-cli text-primary">{activeLesson.track}</p>
      <h1 className="mt-2 type-display text-foreground">{activeLesson.title}</h1>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="type-caption">{activeLesson.chapter}</span>
        <span aria-hidden className="h-3 w-px bg-border-strong" />
        <span className="inline-flex items-center gap-1.5 type-caption">
          <Clock className="size-3.5" strokeWidth={1.75} />
          {activeLesson.readMinutes} min read
        </span>
      </div>
      <div className="mt-5 flex items-center gap-3">
        <ProgressBar value={activeLesson.progress} className="max-w-xs" />
        <span className="type-cli text-muted-foreground">{activeLesson.progress}%</span>
      </div>

      <p className="mt-8 type-prose text-foreground">{activeLesson.objective}</p>

      <Heading id="why">Why streaming changes the transport</Heading>
      <p className="mt-4 type-prose">
        A unary completion is a single response: the server generates 400 tokens, then writes them.
        Perceived latency is the full generation time — three to eight seconds. Streaming splits that
        into two independent budgets: time to first token (<code className="type-code">TTFT</code>) and
        time per output token (<code className="type-code">TPOT</code>). The user judges the first, your
        GPU bill is set by the second.
      </p>
      <p className="mt-4 type-prose">
        The catch is that every layer between the decoder and the browser was built to buffer.
        Compression middleware wants a full block. nginx wants a full proxy buffer. Frameworks want a{" "}
        <code className="type-code">Content-Length</code>. Streaming is mostly the work of switching all
        of that off.
      </p>

      <SubHeading>Latency model</SubHeading>
      <pre className="mt-3 overflow-x-auto type-code text-muted-foreground">{lessonMath}</pre>

      <Heading id="architecture">Request path architecture</Heading>
      <p className="mt-4 type-prose">
        Each hop can hold your tokens. Prove where they stop by curling the origin with{" "}
        <code className="type-code">-N</code> and then walking outward one hop at a time.
      </p>
      <ArchDiagram stages={activeLesson.pipeline} />

      <Heading id="implementation">Server implementation</Heading>
      <p className="mt-4 type-prose">
        The handler below opens the stream immediately with a comment frame so proxies commit headers
        before the first token is ready, then disables every buffering layer explicitly.
      </p>
      <div className="mt-5">
        <CodeBlock code={lessonServerCode} language="python" filename="app/stream.py" />
      </div>

      <div className="mt-6 grid gap-5">
        {lessonCallouts.map((c) => (
          <Callout key={c.id} kind={c.kind === "mistake" ? "warning" : "info"} title={c.title}>
            {c.body}
          </Callout>
        ))}
      </div>

      <Heading id="check">Check your understanding</Heading>
      <div className="mt-5">
        <CheckpointQuiz />
      </div>

      <Heading id="pitfalls">Common mistakes</Heading>
      <ol className="mt-4 grid gap-3">
        {[
          "Adding a response-level gzip middleware globally and forgetting event-stream routes.",
          "Computing token counts by draining the generator before returning it.",
          "Relying on the client to detect a dead stream instead of sending heartbeats.",
          "Load-testing with a client that reads the whole body — it hides all buffering bugs.",
        ].map((m, i) => (
          <li key={m} className="flex gap-3 type-prose">
            <span className="type-cli text-muted-foreground">{i + 1}</span>
            <span>{m}</span>
          </li>
        ))}
      </ol>

      <Heading id="performance">Performance notes</Heading>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        {lessonPerformance.map((p) => (
          <div key={p.label} className="border-b border-border pb-3">
            <dt className="type-caption">{p.label}</dt>
            <dd className="mt-0.5 type-cli text-[15px] text-foreground">{p.value}</dd>
            <dd className="mt-1 type-caption">{p.note}</dd>
          </div>
        ))}
      </dl>

      <Heading id="summary">Summary</Heading>
      <p className="mt-4 type-prose">
        Streaming is a transport problem, not a model problem: open the connection early, disable
        every intermediate buffer, and measure TTFT from the client. Everything else — batching,
        speculative decoding, KV layout — only changes TPOT.
      </p>

      <PrevNextFooter />
    </div>
  );
}

function Heading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="mt-12 scroll-mt-20 type-h2 text-foreground">
      {children}
    </h2>
  );
}

function SubHeading({ children }: { children: React.ReactNode }) {
  return <h3 className="mt-6 type-h3 text-foreground">{children}</h3>;
}

function PrevNextFooter() {
  return (
    <nav className="mt-16 grid grid-cols-2 gap-4 border-t border-border pt-6">
      <button
        type="button"
        className="flex min-w-0 flex-col items-start gap-1 rounded-control px-3 py-2 text-left transition-colors duration-150 hover:bg-elevated"
      >
        <span className="inline-flex items-center gap-1.5 type-caption">
          <ArrowLeft className="size-3.5" strokeWidth={1.9} />
          Previous
        </span>
        <span className="truncate type-nav text-foreground">HTTP/2 vs gRPC streaming</span>
      </button>
      <button
        type="button"
        className="flex min-w-0 flex-col items-end gap-1 rounded-control px-3 py-2 text-right transition-colors duration-150 hover:bg-elevated"
      >
        <span className="inline-flex items-center gap-1.5 type-caption">
          Next
          <ArrowRight className="size-3.5" strokeWidth={1.9} />
        </span>
        <span className="truncate type-nav text-foreground">Load balancing model replicas</span>
      </button>
    </nav>
  );
}

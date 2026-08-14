import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BookOpen, Bookmark, FlaskConical, ScrollText } from "lucide-react";
import { LessonWorkspace, requestMentor } from "@/components/lesson/workspace/lesson-workspace";
import { LessonExplorer } from "@/components/lesson/workspace/lesson-explorer";
import { LessonInspector } from "@/components/lesson/workspace/lesson-inspector";
import { Quiz } from "@/components/lesson/workspace/lesson-quiz";
import {
  CodeSample,
  DiagramFrame,
  DocSection,
  Formula,
  InlineCode,
  Insight,
  MistakeList,
  Prose,
  SubHeading,
  TryYourself,
} from "@/components/lesson/workspace/doc-blocks";
import { ArchDiagram } from "@/components/lesson/lesson-doc";
import {
  activeLesson,
  lessonClientCode,
  lessonFormula,
  lessonInsights,
  lessonMistakes,
  lessonPerformance,
  lessonServerCode,
  lessonSummary,
  lessonTry,
} from "@/lib/content/lessons";

export const Route = createFileRoute("/lessons")({
  head: () => ({
    meta: [
      { title: "Streaming tokens over SSE — Lesson workspace" },
      {
        name: "description",
        content:
          "An engineering workspace for SSE token streaming: transport architecture, production FastAPI code, engineering insights, a runnable experiment and a checkpoint quiz.",
      },
      { property: "og:title", content: "Streaming tokens over SSE — Lesson workspace" },
      {
        property: "og:description",
        content:
          "Read the concept, run the experiment, inspect the logs. A workspace for delivering the first token in under 200 ms.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LessonRoute,
});

function LessonRoute() {
  return (
    <LessonWorkspace
      explorer={<LessonExplorer activeId={activeLesson.id} />}
      inspector={<LessonInspector onOpenMentor={requestMentor} />}
      toolbar={<Toolbar />}
    >
      <LessonDoc />
    </LessonWorkspace>
  );
}

function Toolbar() {
  return (
    <div className="flex min-w-0 items-center gap-2 type-cli text-muted-foreground">
      <span className="truncate">{activeLesson.track}</span>
      <span aria-hidden>/</span>
      <span className="truncate text-foreground">{activeLesson.title}</span>
    </div>
  );
}

function LessonDoc() {
  return (
    <article>
      <Hero />

      <DocSection id="why" title="Why streaming changes the transport">
        <Prose>
          A unary completion is a single response: the server generates 400 tokens, then writes
          them. Perceived latency is the full generation time — three to eight seconds. Streaming
          splits that into two independent budgets: time to first token (
          <InlineCode>TTFT</InlineCode>) and time per output token (<InlineCode>TPOT</InlineCode>).
          The user judges the first, your GPU bill is set by the second.
        </Prose>
        <Prose>
          The catch is that every layer between the decoder and the browser was built to buffer.
          Compression middleware wants a full block. nginx wants a full proxy buffer. Frameworks
          want a <InlineCode>Content-Length</InlineCode>. Streaming is mostly the work of switching
          all of that off.
        </Prose>
        <Formula {...lessonFormula} />
      </DocSection>

      <DocSection id="architecture" title="Request path architecture">
        <Prose>
          Each hop can hold your tokens. Prove where they stop by curling the origin with{" "}
          <InlineCode>-N</InlineCode> and then walking outward one hop at a time.
        </Prose>
        <DiagramFrame
          id="pipeline"
          caption="Every hop between the GPU and the browser can buffer a token stream."
        >
          <ArchDiagram stages={activeLesson.pipeline} />
        </DiagramFrame>
        <CodeSample
          id="curl"
          filename="verify.sh"
          language="bash"
          code={lessonClientCode}
          collapsible
        />
      </DocSection>

      <DocSection id="implementation" title="Server implementation">
        <Prose>
          The handler below opens the stream immediately with a comment frame so proxies commit
          headers before the first token is ready, then disables every buffering layer explicitly.
        </Prose>
        <CodeSample
          id="server"
          filename="app/stream.py"
          language="python"
          code={lessonServerCode}
        />
        <SubHeading>What each header buys you</SubHeading>
        <Prose>
          <InlineCode>no-transform</InlineCode> stops CDNs re-encoding the body,{" "}
          <InlineCode>X-Accel-Buffering: no</InlineCode> disarms nginx&apos;s proxy buffer, and the
          absence of <InlineCode>Content-Length</InlineCode> keeps the transfer chunked.
        </Prose>
      </DocSection>

      <DocSection id="insight" title="Production insight">
        {lessonInsights.map((i) => (
          <Insight key={i.id} org={i.org} title={i.title} body={i.body} />
        ))}
      </DocSection>

      <DocSection id="try" title="Try yourself">
        <TryYourself
          goal={lessonTry.goal}
          steps={lessonTry.steps}
          command={lessonTry.command}
          onRun={() => window.dispatchEvent(new Event("lesson:open-mentor"))}
        />
      </DocSection>

      <DocSection id="check" title="Check your understanding">
        <Quiz />
      </DocSection>

      <DocSection id="pitfalls" title="Common mistakes">
        <MistakeList items={lessonMistakes} />
      </DocSection>

      <DocSection id="performance" title="Performance notes">
        <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {lessonPerformance.map((p) => (
            <div key={p.label} className="border-t border-border pt-3">
              <dt className="type-label">{p.label}</dt>
              <dd className="mt-1 type-code text-[15px] text-foreground">{p.value}</dd>
              <dd className="mt-1 type-caption">{p.note}</dd>
            </div>
          ))}
        </dl>
      </DocSection>

      <DocSection id="summary" title="Summary">
        <ol className="grid gap-2.5">
          {lessonSummary.takeaways.map((t, i) => (
            <li key={t} className="flex gap-3 type-doc-body">
              <span className="type-cli text-muted-foreground">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span>{t}</span>
            </li>
          ))}
        </ol>

        <div className="mt-4 grid gap-1">
          <NextStep icon={FlaskConical} kind="Required lab" title={lessonSummary.lab.title} />
          <NextStep icon={ScrollText} kind="Paper" title={lessonSummary.paper.title} />
          <NextStep icon={Bookmark} kind="Bookmark" title="Save this lesson to your notebook" />
        </div>
      </DocSection>

      <PrevNext />
    </article>
  );
}

function Hero() {
  return (
    <header>
      <p className="flex items-center gap-2 type-cli text-primary">
        <BookOpen className="size-3.5" strokeWidth={1.9} />
        {activeLesson.track} · {activeLesson.chapter}
      </p>
      <h1 className="mt-3 type-doc-title text-foreground">{activeLesson.title}</h1>

      <dl className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-border py-3">
        <Meta label="Time" value={`${activeLesson.readMinutes} min`} />
        <Meta label="Difficulty" value={activeLesson.difficulty} />
        <Meta label="Prerequisites" value={activeLesson.prerequisites.join(" · ")} />
        <Meta label="Completed" value={`${activeLesson.progress}%`} />
      </dl>

      <p className="mt-6 type-doc-body text-foreground">{activeLesson.objective}</p>

      <p className="mt-8 type-label">Learning objectives</p>
      <ul className="mt-2 grid gap-2">
        {activeLesson.objectives.map((o) => (
          <li key={o} className="flex gap-3 type-doc-body">
            <span aria-hidden className="mt-3 size-1 shrink-0 rounded-full bg-border-strong" />
            <span>{o}</span>
          </li>
        ))}
      </ul>
    </header>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="type-label">{label}</dt>
      <dd className="mt-0.5 truncate type-caption text-foreground/85">{value}</dd>
    </div>
  );
}

function NextStep({
  icon: Icon,
  kind,
  title,
}: {
  icon: typeof FlaskConical;
  kind: string;
  title: string;
}) {
  return (
    <button
      type="button"
      className="flex items-center gap-3 rounded-control px-2 py-2 text-left transition-colors duration-150 hover:bg-elevated"
    >
      <Icon className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.8} />
      <span className="min-w-0 flex-1">
        <span className="block truncate type-nav text-foreground">{title}</span>
        <span className="block type-caption">{kind}</span>
      </span>
      <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" strokeWidth={1.9} />
    </button>
  );
}

function PrevNext() {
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
        <span className="w-full truncate type-nav text-foreground">
          {lessonSummary.prevLesson.title}
        </span>
      </button>
      <button
        type="button"
        className="flex min-w-0 flex-col items-end gap-1 rounded-control px-3 py-2 text-right transition-colors duration-150 hover:bg-elevated"
      >
        <span className="inline-flex items-center gap-1.5 type-caption">
          Next
          <ArrowRight className="size-3.5" strokeWidth={1.9} />
        </span>
        <span className="w-full truncate type-nav text-foreground">
          {lessonSummary.nextLesson.title}
        </span>
      </button>
    </nav>
  );
}

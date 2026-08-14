import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Bookmark,
  BookmarkCheck,
  Highlighter,
  Search,
  ChevronRight,
  ChevronDown,
  Bot,
  FileText,
  Clock,
  ExternalLink,
  ArrowRight,
  Lightbulb,
  Code2,
  BookOpen,
  Link2,
  History,
  Flame,
  RotateCcw,
  BookMarked,
} from "lucide-react";
import { Page, Stack } from "@/components/layout/page";
import { CodeBlock, ProgressBar } from "@/components/common/primitives";
import { PaperFigure } from "@/components/research/paper-figure";
import { collections, papers, type Paper } from "@/lib/content/research";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/research")({
  head: () => ({
    meta: [
      { title: "Research — Open Engineering Hub" },
      {
        name: "description",
        content:
          "Engineering research workspace: read papers, extract key ideas, and connect directly to lessons, labs, and projects.",
      },
      { property: "og:title", content: "Research — Open Engineering Hub" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: ResearchPage,
});

type RightPanelTab = "paper" | "notes" | "mentor" | "related" | "history";

const explorerSections = [
  { id: "recent", label: "Recently Opened" },
  { id: "saved", label: "Saved" },
  { id: "recommended", label: "Recommended" },
  { id: "course", label: "Course Papers" },
  { id: "all", label: "All Papers" },
] as const;

function ResearchPage() {
  const [collection, setCollection] = useState<string>("All papers");
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState(papers[0]!.id);
  const [saved, setSaved] = useState<Record<string, boolean>>(
    Object.fromEntries(papers.map((p) => [p.id, p.saved])),
  );
  const [highlighted, setHighlighted] = useState<Record<string, boolean>>({});
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [explorerSection, setExplorerSection] = useState<string>("all");
  const [rightTab, setRightTab] = useState<RightPanelTab>("paper");
  const [explorerOpen, setExplorerOpen] = useState(true);

  const filtered = useMemo(() => {
    return papers.filter((p) => {
      if (collection !== "All papers" && p.collection !== collection) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.authors.toLowerCase().includes(q)
      );
    });
  }, [collection, query]);

  const active = papers.find((p) => p.id === activeId) ?? filtered[0] ?? papers[0]!;
  const activeProgress = progress[active.id] ?? 12;
  const completedCount = Object.values(progress).filter((v) => v >= 90).length;

  return (
    <div className="flex h-full min-h-0">
      {/* LEFT EXPLORER */}
      <aside className="hidden w-72 shrink-0 flex-col border-r border-border bg-sidebar lg:flex">
        {/* Hero mini */}
        <div className="border-b border-border p-4">
          <div className="flex items-center justify-between mb-1">
            <h1 className="type-heading text-foreground">Research</h1>
            <span className="type-cli text-muted-foreground">{papers.length} papers</span>
          </div>
          <p className="type-caption mb-3">Engineering papers → practical skills</p>
          {/* Continue reading */}
          <button
            type="button"
            onClick={() => setActiveId(active.id)}
            className="flex w-full items-center justify-between rounded-lg border border-primary/30 bg-primary/8 px-3 py-2 transition-colors duration-150 hover:bg-primary/15"
          >
            <div className="min-w-0">
              <p className="type-cli text-primary truncate">Continue Reading</p>
              <p className="type-caption truncate max-w-[160px]">{active.title.split(":")[0]}</p>
            </div>
            <ArrowRight className="size-3.5 shrink-0 text-primary" strokeWidth={1.75} />
          </button>
          {/* Stats row */}
          <div className="mt-3 flex items-center gap-4 type-cli text-muted-foreground">
            <span className="flex items-center gap-1">
              <Flame className="size-3.5 text-warning" strokeWidth={1.75} />
              142 read
            </span>
            <span>{completedCount} completed</span>
          </div>
        </div>

        {/* Search */}
        <div className="border-b border-border p-3">
          <label className="flex h-8 items-center gap-2 rounded-lg border border-border bg-background px-2.5">
            <Search className="size-3.5 shrink-0 text-muted-foreground" strokeWidth={1.75} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter papers, authors, tags"
              className="min-w-0 flex-1 bg-transparent type-caption text-foreground outline-none placeholder:text-muted-foreground"
            />
          </label>
        </div>

        {/* Collection chips */}
        <div className="flex flex-wrap gap-1 border-b border-border p-3">
          {collections.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCollection(c)}
              aria-pressed={collection === c}
              className={cn(
                "rounded-full border px-2 py-0.5 type-cli transition-colors duration-150",
                collection === c
                  ? "border-primary/50 bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:bg-elevated hover:text-foreground",
              )}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Explorer sections */}
        <div className="border-b border-border">
          {explorerSections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => setExplorerSection(sec.id)}
              className={cn(
                "flex w-full items-center gap-2 px-4 py-2 text-left type-caption transition-colors duration-150",
                explorerSection === sec.id
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
              )}
            >
              {sec.label}
            </button>
          ))}
        </div>

        {/* Paper list */}
        <ul className="flex-1 divide-y divide-border overflow-y-auto">
          {filtered.map((p) => {
            const pct = progress[p.id] ?? (p.saved ? 45 : 0);
            return (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => setActiveId(p.id)}
                  aria-current={p.id === active.id}
                  className={cn(
                    "w-full px-4 py-3 text-left transition-colors duration-150 hover:bg-sidebar-accent",
                    p.id === active.id && "bg-sidebar-accent",
                  )}
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="min-w-0">
                      <span className="block truncate type-nav text-foreground">{p.title}</span>
                      <span className="mt-0.5 block type-cli text-muted-foreground">
                        {p.venue} {p.year}
                      </span>
                      <span className="mt-0.5 flex items-center gap-2 type-cli text-muted-foreground/60">
                        <Clock className="size-3" strokeWidth={1.75} />
                        {p.minutes} min
                      </span>
                    </span>
                    {saved[p.id] ? (
                      <BookmarkCheck
                        className="mt-0.5 size-3.5 shrink-0 text-primary"
                        strokeWidth={1.75}
                      />
                    ) : (
                      <ChevronRight
                        className="mt-0.5 size-3.5 shrink-0 text-muted-foreground/40"
                        strokeWidth={1.75}
                      />
                    )}
                  </span>
                  {pct > 0 && (
                    <div className="mt-1.5 h-0.5 w-full overflow-hidden rounded-full bg-border">
                      <div
                        className="h-full rounded-full bg-primary/60 transition-[width] duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  )}
                </button>
              </li>
            );
          })}
          {filtered.length === 0 && (
            <li className="px-4 py-8 text-center type-caption">No papers match this filter.</li>
          )}
        </ul>
      </aside>

      {/* MAIN PAPER VIEWER */}
      <article
        className="scroll-region min-w-0 flex-1 overflow-y-auto"
        onScroll={() =>
          setProgress((s) => ({ ...s, [active.id]: Math.min(100, (s[active.id] ?? 12) + 2) }))
        }
      >
        <div className="mx-auto max-w-[850px] px-6 py-6">
          {/* Paper header */}
          <header className="border-b border-border pb-5 mb-6">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="rounded-full border border-border bg-elevated px-2.5 py-0.5 type-cli text-muted-foreground">
                {active.collection}
              </span>
              <span className="rounded-full border border-border bg-elevated px-2.5 py-0.5 type-cli text-muted-foreground">
                {active.venue} {active.year}
              </span>
              <span className="rounded-full border border-border bg-elevated px-2.5 py-0.5 type-cli text-muted-foreground">
                <Clock className="inline size-3 mr-1" strokeWidth={1.75} />
                {active.minutes} min read
              </span>
            </div>
            <h2 className="type-h2 text-foreground">{active.title}</h2>
            <p className="mt-1.5 type-body text-muted-foreground">{active.authors}</p>

            {/* Action bar */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSaved((s) => ({ ...s, [active.id]: !s[active.id] }))}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 type-nav transition-colors duration-150",
                  saved[active.id]
                    ? "border-primary/50 bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:bg-elevated hover:text-foreground",
                )}
              >
                {saved[active.id] ? (
                  <BookmarkCheck className="size-3.5" strokeWidth={1.75} />
                ) : (
                  <Bookmark className="size-3.5" strokeWidth={1.75} />
                )}
                {saved[active.id] ? "Saved" : "Save"}
              </button>
              <button
                type="button"
                onClick={() => setHighlighted((s) => ({ ...s, [active.id]: !s[active.id] }))}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 type-nav transition-colors duration-150",
                  highlighted[active.id]
                    ? "border-warning/50 bg-warning/10 text-warning"
                    : "border-border text-muted-foreground hover:bg-elevated hover:text-foreground",
                )}
              >
                <Highlighter className="size-3.5" strokeWidth={1.75} />
                {highlighted[active.id] ? "Highlighting on" : "Highlight"}
              </button>
              <a
                href="#"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 type-nav text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground"
              >
                <ExternalLink className="size-3.5" strokeWidth={1.75} />
                PDF
              </a>
              <div className="ml-auto flex items-center gap-2">
                <span className="type-caption">Progress</span>
                <div className="h-1 w-20 overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-primary transition-[width] duration-300"
                    style={{ width: `${activeProgress}%` }}
                  />
                </div>
                <span className="type-cli text-muted-foreground">{activeProgress}%</span>
              </div>
            </div>
          </header>

          {/* Abstract */}
          <section className="mb-8">
            <h3 className="type-h3 text-foreground mb-3">Abstract</h3>
            <p className="type-prose text-foreground leading-relaxed">{active.abstract}</p>
          </section>

          {/* Problem Statement */}
          <section className="mb-8">
            <h3 className="type-h3 text-foreground mb-3 flex items-center gap-2">
              <span className="size-5 flex items-center justify-center rounded-md bg-danger/15 text-danger">
                <span className="type-cli text-[10px] font-bold">?</span>
              </span>
              Problem Statement
            </h3>
            <div className="rounded-xl border border-border bg-surface p-4 space-y-2">
              <p className="type-body text-foreground">
                <strong>Why was this paper written?</strong>
              </p>
              <p className="type-prose text-muted-foreground">
                Existing LLM serving systems allocated GPU memory statically, leading to massive
                internal fragmentation and limiting batch size. As request lengths vary wildly,
                static allocation caused 60-80% memory waste in practice.
              </p>
              <p className="type-body text-foreground mt-3">
                <strong>Previous approaches & limitations:</strong>
              </p>
              <ul className="space-y-1 pl-2">
                {[
                  "Static KV cache allocation — huge memory waste",
                  "Page-level allocation — fixed block sizes still fragment",
                  "SwapAttention — slow CPU↔GPU transfers at high load",
                ].map((l) => (
                  <li key={l} className="flex items-start gap-2 type-caption text-muted-foreground">
                    <span className="mt-1.5 size-1 shrink-0 rounded-full bg-danger" />
                    {l}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Visual Explanation */}
          <section className="mb-8">
            <h3 className="type-h3 text-foreground mb-3">Visual Explanation</h3>
            <PaperFigure
              caption={`Fig. 1 — conceptual layout referenced in ${active.title.split(":")[0]}.`}
            />
          </section>

          {/* Key Ideas */}
          <section className="mb-8">
            <h3 className="type-h3 text-foreground mb-3 flex items-center gap-2">
              <Lightbulb className="size-5 text-warning" strokeWidth={1.75} />
              Key Ideas
            </h3>
            <div className="space-y-2">
              {active.keyIdeas.map((idea, i) => (
                <KeyIdeaCard key={idea} index={i} idea={idea} />
              ))}
            </div>
          </section>

          {/* Derivation */}
          <section className="mb-8">
            <h3 className="type-h3 text-foreground mb-3">Mathematical Foundation</h3>
            <pre className="overflow-x-auto rounded-xl border border-border bg-terminal px-4 py-3 type-cli text-terminal-foreground/90 text-sm">
              {active.math}
            </pre>
          </section>

          {/* Implementation */}
          <section className="mb-8">
            <h3 className="type-h3 text-foreground mb-3 flex items-center gap-2">
              <Code2 className="size-5 text-primary" strokeWidth={1.75} />
              Implementation Notes
            </h3>
            <ul className="space-y-2 mb-4">
              {active.implementation.map((line) => (
                <li key={line} className="flex gap-2 type-body text-foreground">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-primary" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <CodeBlock language="text" filename="notes.md" code={active.notes} />

            {/* Production examples */}
            <div className="mt-4 rounded-xl border border-border bg-surface p-4">
              <p className="type-nav text-foreground mb-2">Production Implementations</p>
              <div className="flex flex-wrap gap-2">
                {["vLLM", "TensorRT-LLM", "SGLang", "llama.cpp"].map((impl) => (
                  <span
                    key={impl}
                    className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 type-cli text-primary"
                  >
                    {impl}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Course Connection — best feature */}
          <section className="mb-8">
            <h3 className="type-h3 text-foreground mb-3 flex items-center gap-2">
              <Link2 className="size-5 text-accent" strokeWidth={1.75} />
              Course Connections
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { type: "Lesson", label: "Streaming Tokens", to: "/lessons", color: "primary" },
                { type: "Lab", label: "KV Cache Lab", to: "/labs", color: "accent" },
                { type: "Project", label: "Inference Router", to: "/projects", color: "research" },
              ].map((c) => (
                <a
                  key={c.label}
                  href={c.to}
                  className={cn(
                    "flex items-center justify-between rounded-xl border p-3 transition-colors duration-150",
                    c.color === "primary"
                      ? "border-primary/30 bg-primary/8 hover:bg-primary/15"
                      : c.color === "accent"
                        ? "border-accent/30 bg-accent/8 hover:bg-accent/15"
                        : "border-research/30 bg-research/8 hover:bg-research/15",
                  )}
                >
                  <div>
                    <p
                      className={cn(
                        "type-cli",
                        c.color === "primary"
                          ? "text-primary"
                          : c.color === "accent"
                            ? "text-accent"
                            : "text-research",
                      )}
                    >
                      {c.type}
                    </p>
                    <p className="type-nav text-foreground">{c.label}</p>
                  </div>
                  <ArrowRight
                    className={cn(
                      "size-4",
                      c.color === "primary"
                        ? "text-primary"
                        : c.color === "accent"
                          ? "text-accent"
                          : "text-research",
                    )}
                    strokeWidth={1.75}
                  />
                </a>
              ))}
            </div>
          </section>

          {/* Highlights */}
          <section className="mb-8">
            <h3 className="type-h3 text-foreground mb-3">Key Quotes</h3>
            <div className="space-y-3">
              {active.highlights.map((h) => (
                <blockquote
                  key={h}
                  className="border-l-2 border-research bg-research/5 py-2 pl-4 pr-3 type-prose text-foreground"
                >
                  {h}
                </blockquote>
              ))}
            </div>
          </section>

          {/* Implications */}
          <section className="mb-8">
            <h3 className="type-h3 text-foreground mb-3">Implications for Engineering</h3>
            <ul className="space-y-2">
              {active.implications.map((line) => (
                <li key={line} className="flex gap-2 type-body text-foreground">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-accent" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* References */}
          <section className="mb-8">
            <h3 className="type-h3 text-foreground mb-3">References</h3>
            <ol className="space-y-1.5">
              {active.references.map((ref, i) => (
                <li key={ref} className="flex gap-2 type-caption">
                  <span className="shrink-0 type-cli text-muted-foreground">[{i + 1}]</span>
                  <span className="text-foreground">{ref}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Related papers */}
          {papers.filter((p) => p.id !== active.id).slice(0, 3).length > 0 && (
            <section>
              <h3 className="type-h3 text-foreground mb-3">Related Papers</h3>
              <ul className="divide-y divide-border border-t border-border">
                {papers
                  .filter((p) => p.id !== active.id)
                  .slice(0, 3)
                  .map((p) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => setActiveId(p.id)}
                        className="flex w-full items-center justify-between gap-3 py-2.5 text-left transition-colors duration-150 hover:bg-elevated px-1 rounded-lg"
                      >
                        <span className="min-w-0 truncate type-nav text-foreground">{p.title}</span>
                        <ChevronRight
                          className="size-3.5 shrink-0 text-muted-foreground"
                          strokeWidth={1.75}
                        />
                      </button>
                    </li>
                  ))}
              </ul>
            </section>
          )}
        </div>
      </article>

      {/* RIGHT PANEL */}
      <aside className="hidden w-72 shrink-0 flex-col border-l border-border bg-surface lg:flex">
        <div className="flex items-center gap-0.5 overflow-x-auto border-b border-border px-2 pt-1.5">
          {(
            [
              { id: "paper", icon: BookOpen, label: "Paper" },
              { id: "notes", icon: FileText, label: "Notes" },
              { id: "mentor", icon: Bot, label: "Mentor" },
              { id: "related", icon: Link2, label: "Related" },
              { id: "history", icon: History, label: "History" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setRightTab(t.id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-t-lg px-2.5 py-1.5 type-cli transition-colors duration-150",
                rightTab === t.id
                  ? "bg-elevated text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <t.icon className="size-3.5" strokeWidth={1.75} />
              <span className="hidden xl:inline">{t.label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {rightTab === "paper" && (
            <>
              <div className="rounded-xl border border-border bg-elevated/40 p-3 space-y-2">
                {[
                  { label: "Conference", value: active.venue },
                  { label: "Year", value: String(active.year) },
                  { label: "Reading Time", value: `${active.minutes} min` },
                  { label: "Progress", value: `${activeProgress}%` },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between">
                    <span className="type-caption">{row.label}</span>
                    <span className="type-cli text-foreground">{row.value}</span>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-border bg-elevated/40 p-3">
                <p className="type-label mb-2">Tags</p>
                <div className="flex flex-wrap gap-1.5">
                  {active.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-border px-2 py-0.5 type-cli text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}

          {rightTab === "notes" && (
            <div className="space-y-3">
              <p className="type-label">Highlights & Notes</p>
              <textarea
                placeholder="Take notes on this paper…"
                className="w-full resize-none rounded-xl border border-border bg-elevated/40 p-3 type-body text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 transition-colors duration-150"
                rows={8}
              />
              <p className="type-caption">Notes auto-saved</p>
            </div>
          )}

          {rightTab === "mentor" && (
            <div className="space-y-3">
              <div className="rounded-xl border border-border bg-elevated/40 p-3">
                <h3 className="type-label mb-2 flex items-center gap-1.5">
                  <Bot className="size-3.5" strokeWidth={1.75} />
                  AI Mentor
                </h3>
                <button
                  type="button"
                  className="w-full rounded-lg border border-border bg-elevated px-3 py-2 type-nav text-foreground transition-colors duration-150 hover:border-primary/50"
                >
                  Explain current section
                </button>
              </div>
              {[
                "Explain this simply",
                "Explain deeply",
                "Compare with FlashAttention",
                "Quiz me on key ideas",
              ].map((p) => (
                <button
                  key={p}
                  type="button"
                  className="w-full rounded-lg border border-dashed border-border px-3 py-2 text-left type-caption text-muted-foreground transition-colors duration-150 hover:border-border-strong hover:text-foreground"
                >
                  → {p}
                </button>
              ))}
            </div>
          )}

          {rightTab === "related" && (
            <div className="space-y-2">
              <p className="type-label">Related</p>
              {[
                { type: "Lesson", label: "Streaming Tokens" },
                { type: "Lab", label: "KV Cache Lab" },
                { type: "Paper", label: "FlashAttention" },
                { type: "Project", label: "Inference Router" },
              ].map((r) => (
                <div
                  key={r.label}
                  className="flex items-center gap-2 rounded-lg border border-border bg-elevated/40 px-3 py-2"
                >
                  <span className="rounded-sm bg-primary/15 px-1.5 py-0.5 type-cli text-primary">
                    {r.type}
                  </span>
                  <span className="flex-1 type-nav text-foreground">{r.label}</span>
                  <ChevronRight className="size-3.5 text-muted-foreground" strokeWidth={1.75} />
                </div>
              ))}
            </div>
          )}

          {rightTab === "history" && (
            <div className="space-y-2">
              <p className="type-label">Reading History</p>
              {papers.slice(0, 5).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActiveId(p.id)}
                  className="flex w-full items-start gap-2 rounded-lg border border-border bg-elevated/40 px-3 py-2 text-left transition-colors duration-150 hover:bg-elevated"
                >
                  <RotateCcw
                    className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
                    strokeWidth={1.75}
                  />
                  <span className="min-w-0">
                    <span className="block truncate type-nav text-foreground">
                      {p.title.split(":")[0]}
                    </span>
                    <span className="type-cli text-muted-foreground">
                      {p.venue} {p.year}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

function KeyIdeaCard({ idea, index }: { idea: string; index: number }) {
  const [open, setOpen] = useState(index < 2);
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 bg-surface px-4 py-3 text-left hover:bg-elevated transition-colors duration-150"
      >
        <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-research/15 type-cli text-research">
          {index + 1}
        </span>
        <span className="flex-1 type-nav text-foreground">
          {idea.split("—")[0]?.trim() ?? idea}
        </span>
        {open ? (
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
        ) : (
          <ChevronRight className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
        )}
      </button>
      {open && (
        <div className="border-t border-border px-4 py-3">
          <p className="type-body text-muted-foreground">{idea}</p>
        </div>
      )}
    </div>
  );
}

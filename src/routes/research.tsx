import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Bookmark,
  BookmarkCheck,
  Highlighter,
  Search,
  ChevronRight,
} from "lucide-react";
import { Page, PageHeader, Section, Stack, SplitLayout } from "@/components/layout/page";
import {
  MetaBadge,
  CodeBlock,
  ProgressBar,
  FilterPills,
} from "@/components/common/primitives";
import { PaperFigure } from "@/components/research/paper-figure";
import { collections, papers, type Paper } from "@/lib/content/research";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/research")({
  head: () => ({
    meta: [
      { title: "Research — Open Engineering Hub" },
      {
        name: "description",
        content: "Read primary-source systems papers with derivations, implementation notes and highlights.",
      },
      { property: "og:title", content: "Research — Open Engineering Hub" },
      {
        property: "og:description",
        content: "Read primary-source systems papers with derivations, implementation notes and highlights.",
      },
    ],
  }),
  component: ResearchPage,
});

function ResearchPage() {
  const [collection, setCollection] = useState<string>(collections[0]!);
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState(papers[0]!.id);
  const [saved, setSaved] = useState<Record<string, boolean>>(
    Object.fromEntries(papers.map((p) => [p.id, p.saved])),
  );
  const [highlighted, setHighlighted] = useState<Record<string, boolean>>({});
  const [progress, setProgress] = useState<Record<string, number>>({});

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

  const index = (
    <div className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-4">
      <label className="flex h-9 items-center gap-2 rounded-control border border-border bg-background px-3">
        <Search className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter papers, authors, tags"
          className="min-w-0 flex-1 bg-transparent type-nav text-foreground outline-none placeholder:text-muted-foreground"
        />
      </label>
      <div className="scroll-region -mx-1 flex gap-1 overflow-x-auto px-1 pb-1 lg:flex-wrap lg:overflow-visible">
        {collections.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCollection(c)}
            aria-pressed={collection === c}
            className={cn(
              "shrink-0 rounded-control border px-2.5 py-1 type-caption transition-colors duration-150",
              collection === c
                ? "border-primary/50 bg-primary/10 text-primary"
                : "border-border text-muted-foreground hover:bg-elevated hover:text-foreground",
            )}
          >
            {c}
          </button>
        ))}
      </div>
      <ul className="scroll-region max-h-none divide-y divide-border overflow-y-auto rounded-card border border-border lg:max-h-[calc(100vh-15rem)]">
        {filtered.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => setActiveId(p.id)}
              aria-current={p.id === active.id}
              className={cn(
                "grid w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-2 px-3 py-2.5 text-left transition-colors duration-150 hover:bg-elevated",
                p.id === active.id && "bg-elevated",
              )}
            >
              <span className="min-w-0">
                <span className="block truncate type-nav text-foreground">{p.title}</span>
                <span className="mt-0.5 block truncate type-caption">
                  {p.venue} {p.year} · {p.minutes} min
                </span>
              </span>
              {saved[p.id] ? (
                <BookmarkCheck className="mt-0.5 size-3.5 shrink-0 text-primary" strokeWidth={1.75} />
              ) : (
                <ChevronRight className="mt-0.5 size-3.5 shrink-0 text-muted-foreground/50" strokeWidth={1.75} />
              )}
            </button>
          </li>
        ))}
        {filtered.length === 0 && (
          <li className="px-3 py-6 text-center type-caption">No papers match this filter.</li>
        )}
      </ul>
    </div>
  );

  return (
    <Page measure="research">
      <Stack gap="section">
        <PageHeader
          eyebrow="Reading room"
          title="Research"
          description="Primary-source systems papers, annotated for direct application to the labs."
          meta={
            <MetaBadge>{papers.length} papers indexed</MetaBadge>
          }
        />

        <div className="grid min-w-0 gap-8 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-10">
          {index}
          <PaperReader
            paper={active}
            progress={activeProgress}
            onProgress={(v) => setProgress((s) => ({ ...s, [active.id]: v }))}
            saved={!!saved[active.id]}
            onToggleSaved={() => setSaved((s) => ({ ...s, [active.id]: !s[active.id] }))}
            highlighted={!!highlighted[active.id]}
            onToggleHighlight={() => setHighlighted((s) => ({ ...s, [active.id]: !s[active.id] }))}
            onOpenPaper={setActiveId}
          />
        </div>
      </Stack>
    </Page>
  );
}

function PaperReader({
  paper,
  progress,
  onProgress,
  saved,
  onToggleSaved,
  highlighted,
  onToggleHighlight,
  onOpenPaper,
}: {
  paper: Paper;
  progress: number;
  onProgress: (v: number) => void;
  saved: boolean;
  onToggleSaved: () => void;
  highlighted: boolean;
  onToggleHighlight: () => void;
  onOpenPaper: (id: string) => void;
}) {
  const related = papers.filter((p) => paper.relatedProjects.length && p.id !== paper.id).slice(0, 3);

  return (
    <article className="min-w-0" onScroll={() => onProgress(Math.min(100, progress + 4))}>
      <Stack gap="section">
        <header className="min-w-0 border-b border-border pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <MetaBadge>{paper.collection}</MetaBadge>
            <MetaBadge>{paper.venue} {paper.year}</MetaBadge>
            <MetaBadge>{paper.minutes} min read</MetaBadge>
          </div>
          <h2 className="mt-3 type-h2 text-foreground">{paper.title}</h2>
          <p className="mt-1.5 type-body text-muted-foreground">{paper.authors}</p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleSaved}
              aria-pressed={saved}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-control border px-3 type-nav transition-colors duration-150",
                saved
                  ? "border-primary/50 bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:bg-elevated hover:text-foreground",
              )}
            >
              {saved ? <BookmarkCheck className="size-3.5" strokeWidth={1.75} /> : <Bookmark className="size-3.5" strokeWidth={1.75} />}
              {saved ? "Saved" : "Save"}
            </button>
            <button
              type="button"
              onClick={onToggleHighlight}
              aria-pressed={highlighted}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-control border px-3 type-nav transition-colors duration-150",
                highlighted
                  ? "border-warning/50 bg-warning/10 text-warning"
                  : "border-border text-muted-foreground hover:bg-elevated hover:text-foreground",
              )}
            >
              <Highlighter className="size-3.5" strokeWidth={1.75} />
              {highlighted ? "Highlighting on" : "Highlight mode"}
            </button>
            <div className="ml-auto flex min-w-[10rem] items-center gap-2">
              <span className="type-caption">Progress</span>
              <ProgressBar value={progress} className="w-24" />
              <span className="type-caption">{progress}%</span>
            </div>
          </div>
        </header>

        <Section title="Abstract">
          <p className="prose-measure type-prose text-foreground">{paper.abstract}</p>
        </Section>

        <Section title="Key ideas">
          <ul className="prose-measure space-y-2">
            {paper.keyIdeas.map((idea) => (
              <li key={idea} className="flex gap-2 type-body text-foreground">
                <span className="mt-2 size-1 shrink-0 rounded-full bg-research" />
                <span>{idea}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Figure">
          <PaperFigure caption={`Fig. 1 — conceptual layout referenced in ${paper.title.split(":")[0]}.`} />
        </Section>

        <Section title="Derivation">
          <pre className="overflow-x-auto rounded-card border border-border bg-terminal px-4 py-3 type-cli text-terminal-foreground/90">
            {paper.math}
          </pre>
        </Section>

        <Section title="Implementation notes">
          <div className="space-y-3">
            <ul className="prose-measure space-y-2">
              {paper.implementation.map((line) => (
                <li key={line} className="flex gap-2 type-body text-foreground">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-primary" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <CodeBlock
              language="text"
              filename="notes.md"
              code={paper.notes}
            />
          </div>
        </Section>

        <Section title="Highlights">
          <div className="space-y-3">
            {paper.highlights.map((h) => (
              <blockquote
                key={h}
                className="border-l-2 border-research bg-research/5 py-2 pl-4 pr-3 type-prose text-foreground"
              >
                {h}
              </blockquote>
            ))}
          </div>
        </Section>

        <Section title="Implications">
          <ul className="prose-measure space-y-2">
            {paper.implications.map((line) => (
              <li key={line} className="flex gap-2 type-body text-foreground">
                <span className="mt-2 size-1 shrink-0 rounded-full bg-accent" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="References">
          <ol className="space-y-1.5">
            {paper.references.map((ref, i) => (
              <li key={ref} className="flex gap-2 type-caption">
                <span className="shrink-0 type-cli text-muted-foreground">[{i + 1}]</span>
                <span className="text-foreground">{ref}</span>
              </li>
            ))}
          </ol>
        </Section>

        {related.length > 0 && (
          <Section title="Related papers">
            <ul className="divide-y divide-border border-t border-border">
              {related.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => onOpenPaper(p.id)}
                    className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5 text-left transition-colors duration-150 hover:bg-elevated"
                  >
                    <span className="min-w-0 truncate type-nav text-foreground">{p.title}</span>
                    <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                  </button>
                </li>
              ))}
            </ul>
          </Section>
        )}
      </Stack>
    </article>
  );
}

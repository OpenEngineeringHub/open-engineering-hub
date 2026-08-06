import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, MessageSquare, Plus, Star, Users } from "lucide-react";
import { Page, PageHeader, Section, Stack } from "@/components/layout/page";
import { MetaBadge, SearchField, FilterPills, buttonPrimary } from "@/components/common/primitives";
import {
  discussionCategories,
  discussions,
  showcases,
  contributors,
  weeklyChallenge,
  studyGroups,
  openSourceProjects,
} from "@/lib/content/community";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: "Community — Open Engineering Hub" },
      {
        name: "description",
        content: "Discussions, study groups, weekly challenges and open-source projects from the community.",
      },
      { property: "og:title", content: "Community — Open Engineering Hub" },
      {
        property: "og:description",
        content: "Discussions, study groups, weekly challenges and open-source projects from the community.",
      },
    ],
  }),
  component: CommunityPage,
});

type Sort = "Newest" | "Top" | "Unanswered";
const sorts: readonly Sort[] = ["Newest", "Top", "Unanswered"];

function initials(name: string) {
  return name
    .split(/[.\s]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

function CommunityPage() {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("Newest");

  const filtered = useMemo(() => {
    let list = discussions.filter((d) => {
      if (category !== "all" && d.category.toLowerCase() !== category) return false;
      if (query.trim() && !d.title.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
    if (sort === "Top") list = [...list].sort((a, b) => b.votes - a.votes);
    if (sort === "Unanswered") list = list.filter((d) => !d.answered);
    return list;
  }, [category, query, sort]);

  const categoryRail = (
    <nav aria-label="Discussion categories" className="min-w-0">
      <ul className="flex gap-1 overflow-x-auto lg:flex-col lg:gap-0.5 lg:overflow-visible">
        {discussionCategories.map((c) => (
          <li key={c.id} className="shrink-0 lg:shrink">
            <button
              type="button"
              onClick={() => setCategory(c.id)}
              aria-current={category === c.id}
              className={cn(
                "flex w-full items-center justify-between gap-3 rounded-control px-3 py-2 text-left type-nav transition-colors duration-150",
                category === c.id
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-elevated hover:text-foreground",
              )}
            >
              <span className="truncate">{c.label}</span>
              <span className="type-caption">{c.count}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );

  const rightRail = (
    <Stack gap="block">
      <Section title="Weekly challenge">
        <div className="rounded-card border border-border bg-surface p-4">
          <p className="type-title text-foreground">{weeklyChallenge.title}</p>
          <p className="mt-1.5 type-caption">{weeklyChallenge.brief}</p>
          <div className="mt-3 flex items-center justify-between type-caption">
            <span>{weeklyChallenge.entries} entries</span>
            <span className="text-warning">{weeklyChallenge.closes}</span>
          </div>
        </div>
      </Section>

      <Section title="Study groups">
        <ul className="divide-y divide-border border-t border-border">
          {studyGroups.map((g) => (
            <li key={g.id} className="flex items-center justify-between gap-3 py-2.5">
              <span className="min-w-0">
                <span className="block truncate type-nav text-foreground">{g.name}</span>
                <span className="block type-caption">{g.cadence}</span>
              </span>
              <span className="flex shrink-0 items-center gap-1 type-caption">
                <Users className="size-3.5" strokeWidth={1.75} /> {g.members}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Top contributors">
        <ul className="divide-y divide-border border-t border-border">
          {contributors.map((c, i) => (
            <li key={c.id} className="flex items-center justify-between gap-3 py-2.5">
              <span className="flex min-w-0 items-center gap-2">
                <span className="type-cli text-muted-foreground">{i + 1}</span>
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-elevated type-caption text-foreground">
                  {initials(c.name)}
                </span>
                <span className="min-w-0 truncate type-nav text-foreground">{c.name}</span>
              </span>
              <span className="shrink-0 type-caption">{c.answers} answers</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Open-source projects">
        <ul className="divide-y divide-border border-t border-border">
          {openSourceProjects.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
              <span className="min-w-0 truncate type-nav text-foreground">{p.name}</span>
              <span className="shrink-0 type-caption">{p.issues} issues · {p.language}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Showcase">
        <ul className="divide-y divide-border border-t border-border">
          {showcases.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 py-2.5">
              <span className="min-w-0 truncate type-nav text-foreground">{s.title}</span>
              <span className="flex shrink-0 items-center gap-1 type-caption">
                <Star className="size-3.5" strokeWidth={1.75} /> {s.stars}
              </span>
            </li>
          ))}
        </ul>
      </Section>
    </Stack>
  );

  return (
    <Page measure="dashboard">
      <Stack gap="section">
        <PageHeader
          eyebrow="GitHub Discussions"
          title="Community"
          description="Ask questions, ship work, and compare notes with people building the same systems."
          meta={<MetaBadge>{discussions.length} open discussions shown</MetaBadge>}
          actions={
            <button type="button" className={buttonPrimary}>
              <Plus className="size-4" strokeWidth={1.75} />
              New discussion
            </button>
          }
        />

        <div className="grid min-w-0 gap-8 lg:grid-cols-[200px_minmax(0,1fr)_300px] lg:gap-10">
          <div className="lg:sticky lg:top-4 lg:self-start">{categoryRail}</div>

          <Section title="Discussions">
            <Stack gap="block">
              <div className="flex flex-wrap items-center gap-2">
                <SearchField placeholder="Search discussions" value={query} onChange={setQuery} className="sm:max-w-xs" />
                <FilterPills options={sorts} value={sort} onChange={setSort} />
              </div>

              <ul className="divide-y divide-border border-t border-border">
                {filtered.map((d) => (
                  <li key={d.id}>
                    <button
                      type="button"
                      className="grid w-full grid-cols-[auto_minmax(0,1fr)] items-start gap-3 py-3 text-left transition-colors duration-150 hover:bg-elevated sm:px-1"
                    >
                      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-elevated type-caption text-foreground">
                        {initials(d.author)}
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5">
                          <span className="truncate type-nav text-foreground">{d.title}</span>
                          {d.answered && (
                            <CheckCircle2 className="size-3.5 shrink-0 text-primary" strokeWidth={1.75} />
                          )}
                        </span>
                        <span className="mt-0.5 block truncate type-caption">{d.excerpt}</span>
                        <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 type-caption">
                          <MetaBadge>{d.tag}</MetaBadge>
                          <span>{d.author} · {d.time}</span>
                          <span className="flex items-center gap-1">
                            <MessageSquare className="size-3.5" strokeWidth={1.75} /> {d.replies}
                          </span>
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
                {filtered.length === 0 && (
                  <li className="py-8 text-center type-caption">No discussions match this filter.</li>
                )}
              </ul>
            </Stack>
          </Section>

          <div className="lg:sticky lg:top-4 lg:self-start">{rightRail}</div>
        </div>
      </Stack>
    </Page>
  );
}

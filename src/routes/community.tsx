import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  CheckCircle2,
  MessageSquare,
  Plus,
  Star,
  Users,
  Search,
  Bookmark,
  Bell,
  Tag,
  TrendingUp,
  Trophy,
  Bot,
  BookOpen,
  Link2,
  ChevronRight,
  Flame,
  Code2,
  Terminal,
  ThumbsUp,
  Award,
  Globe,
} from "lucide-react";
import { Stack } from "@/components/layout/page";
import { buttonPrimary } from "@/components/common/primitives";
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
        content: "Engineering collaboration: ask questions, share projects, and build together.",
      },
      { property: "og:title", content: "Community — Open Engineering Hub" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: CommunityPage,
});

type Sort = "Newest" | "Trending" | "Most Helpful" | "Unanswered";
const sorts: readonly Sort[] = ["Newest", "Trending", "Most Helpful", "Unanswered"];

type FeedFilter = "all" | "questions" | "labs" | "projects" | "research" | "showcase" | "solved";
const feedFilters: { id: FeedFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "questions", label: "Questions" },
  { id: "labs", label: "Labs" },
  { id: "projects", label: "Projects" },
  { id: "research", label: "Research" },
  { id: "showcase", label: "Showcase" },
  { id: "solved", label: "Solved" },
];

const popularTags = [
  "KV Cache",
  "CUDA",
  "TensorRT",
  "FlashAttention",
  "vLLM",
  "Kubernetes",
  "Rust",
  "Triton",
];

const explorerSections = [
  { id: "feed", label: "My Feed", icon: Globe },
  { id: "bookmarks", label: "Bookmarks", icon: Bookmark },
  { id: "my", label: "My Discussions", icon: MessageSquare },
  { id: "following", label: "Following", icon: Users },
  { id: "notifications", label: "Notifications", icon: Bell },
];

const courseCategories = [
  "Inference Engineering",
  "Systems",
  "CUDA",
  "Networking",
  "Compiler",
  "LLM Serving",
  "Distributed Systems",
];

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
  const [feedFilter, setFeedFilter] = useState<FeedFilter>("all");
  const [explorerSection, setExplorerSection] = useState("feed");
  const [rightTab, setRightTab] = useState<"context" | "mentor" | "research" | "related">(
    "context",
  );
  const [courseOpen, setCourseOpen] = useState(true);

  const filtered = useMemo(() => {
    let list = discussions.filter((d) => {
      if (category !== "all" && d.category.toLowerCase() !== category.toLowerCase()) return false;
      if (feedFilter === "solved" && !d.answered) return false;
      if (feedFilter === "labs" && d.category.toLowerCase() !== "labs") return false;
      if (feedFilter === "projects" && d.category.toLowerCase() !== "projects") return false;
      if (query.trim() && !d.title.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
    if (sort === "Trending") list = [...list].sort((a, b) => b.votes - a.votes);
    if (sort === "Most Helpful") list = [...list].sort((a, b) => b.replies - a.replies);
    if (sort === "Unanswered") list = list.filter((d) => !d.answered);
    return list;
  }, [category, query, sort, feedFilter]);

  return (
    <div className="flex h-full min-h-0">
      {/* LEFT EXPLORER */}
      <aside className="hidden w-56 shrink-0 flex-col border-r border-border bg-sidebar lg:flex">
        {/* Hero */}
        <div className="border-b border-border p-4">
          <h1 className="type-heading text-foreground mb-1">Community</h1>
          <p className="type-caption mb-3">Learn · Build · Ship together</p>
          <div className="grid grid-cols-3 gap-1 text-center">
            {[
              { value: "18k", label: "Engineers" },
              { value: "3.9k", label: "Discussions" },
              { value: "684", label: "Active" },
            ].map((s) => (
              <div key={s.label} className="rounded-lg border border-border bg-elevated/40 py-1.5">
                <p className="type-cli text-foreground">{s.value}</p>
                <p className="type-cli text-muted-foreground/60">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Explorer nav */}
        <nav className="border-b border-border py-2">
          {explorerSections.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setExplorerSection(s.id)}
              className={cn(
                "flex w-full items-center gap-2.5 px-4 py-2 text-left type-nav transition-colors duration-150",
                explorerSection === s.id
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
              )}
            >
              <s.icon className="size-4 shrink-0" strokeWidth={1.75} />
              <span className="truncate">{s.label}</span>
            </button>
          ))}
        </nav>

        {/* Course categories */}
        <div className="border-b border-border">
          <button
            type="button"
            onClick={() => setCourseOpen((o) => !o)}
            className="flex w-full items-center justify-between px-4 py-2.5 type-label"
          >
            Course Categories
            <ChevronRight
              className={cn(
                "size-3.5 text-muted-foreground transition-transform duration-200",
                courseOpen && "rotate-90",
              )}
              strokeWidth={1.75}
            />
          </button>
          {courseOpen && (
            <ul className="pb-1">
              {courseCategories.map((c) => (
                <li key={c}>
                  <button
                    type="button"
                    onClick={() => setCategory(c.toLowerCase().split(" ")[0]!)}
                    className="w-full px-6 py-1.5 text-left type-caption text-muted-foreground transition-colors duration-150 hover:text-foreground"
                  >
                    {c}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Popular tags */}
        <div className="p-3">
          <p className="type-label mb-2 px-1">Popular Tags</p>
          <div className="flex flex-wrap gap-1">
            {popularTags.map((tag) => (
              <button
                key={tag}
                type="button"
                className="rounded-full border border-border bg-elevated px-2 py-0.5 type-cli text-muted-foreground transition-colors duration-150 hover:border-primary/50 hover:text-primary"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* MAIN FEED */}
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        {/* Top bar */}
        <div className="border-b border-border bg-surface px-6 py-4">
          <div className="flex flex-wrap items-center gap-3">
            {/* Search */}
            <label className="flex h-9 flex-1 items-center gap-2 rounded-xl border border-border bg-background px-3">
              <Search className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search discussions, lessons, projects, errors…"
                className="min-w-0 flex-1 bg-transparent type-nav text-foreground outline-none placeholder:text-muted-foreground"
              />
            </label>
            <button type="button" className={buttonPrimary}>
              <Plus className="size-4" strokeWidth={1.75} />
              New Discussion
            </button>
          </div>

          {/* Filter bar row 1 */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {feedFilters.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFeedFilter(f.id)}
                className={cn(
                  "rounded-full border px-3 py-1 type-nav transition-colors duration-150",
                  feedFilter === f.id
                    ? "border-primary/50 bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:bg-elevated hover:text-foreground",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Sort row 2 */}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {sorts.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSort(s)}
                className={cn(
                  "rounded-full border px-2.5 py-0.5 type-caption transition-colors duration-150",
                  sort === s
                    ? "border-accent/50 bg-accent/10 text-accent"
                    : "border-border text-muted-foreground hover:bg-elevated hover:text-foreground",
                )}
              >
                {s}
              </button>
            ))}
            <span className="ml-auto type-caption text-muted-foreground self-center">
              {filtered.length} discussions
            </span>
          </div>
        </div>

        {/* Discussion feed */}
        <div className="flex-1 px-6 py-4">
          <ul className="divide-y divide-border border-t border-border">
            {filtered.map((d) => (
              <li key={d.id}>
                <button
                  type="button"
                  className="grid w-full grid-cols-[auto_minmax(0,1fr)] items-start gap-3 py-4 text-left transition-colors duration-150 hover:bg-elevated/50 rounded-lg px-2"
                >
                  {/* Avatar */}
                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-elevated type-nav text-foreground">
                    {initials(d.author)}
                  </span>
                  <span className="min-w-0">
                    {/* Title */}
                    <span className="flex items-center gap-2">
                      <span className="truncate type-nav text-foreground">{d.title}</span>
                      {d.answered && (
                        <CheckCircle2 className="size-4 shrink-0 text-primary" strokeWidth={1.75} />
                      )}
                    </span>
                    {/* Excerpt */}
                    <span className="mt-0.5 block truncate type-caption text-muted-foreground">
                      {d.excerpt}
                    </span>

                    {/* Meta row */}
                    <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 type-caption">
                      <span className="rounded-full border border-border bg-elevated px-2 py-0.5 type-cli text-muted-foreground">
                        {d.tag}
                      </span>
                      <span className="text-muted-foreground">
                        {d.author} · {d.time}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="size-3.5" strokeWidth={1.75} /> {d.replies}
                      </span>
                      <span className="flex items-center gap-1">
                        <ThumbsUp className="size-3.5" strokeWidth={1.75} /> {d.votes}
                      </span>
                    </span>

                    {/* Quick links */}
                    <span className="mt-2 flex flex-wrap items-center gap-2">
                      {d.category === "lab" && (
                        <span className="flex items-center gap-1 rounded-md border border-primary/30 bg-primary/8 px-2 py-0.5 type-cli text-primary">
                          <BookOpen className="size-3" strokeWidth={1.75} />
                          Open Lab →
                        </span>
                      )}
                      {d.category === "project" && (
                        <span className="flex items-center gap-1 rounded-md border border-accent/30 bg-accent/8 px-2 py-0.5 type-cli text-accent">
                          <Code2 className="size-3" strokeWidth={1.75} />
                          Open Project →
                        </span>
                      )}
                      {/* Contribution badges */}
                      {d.answered && (
                        <span className="flex items-center gap-1 rounded-md border border-primary/20 bg-primary/5 px-2 py-0.5 type-cli text-primary">
                          <Award className="size-3" strokeWidth={1.75} />
                          Solved
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="py-12 text-center type-caption">No discussions match this filter.</li>
            )}
          </ul>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <aside className="hidden w-72 shrink-0 flex-col border-l border-border bg-surface lg:flex overflow-y-auto">
        {/* Tabs */}
        <div className="flex items-center gap-0.5 border-b border-border px-2 pt-1.5 shrink-0">
          {(
            [
              { id: "context", icon: TrendingUp, label: "Context" },
              { id: "mentor", icon: Bot, label: "Mentor" },
              { id: "research", icon: BookOpen, label: "Research" },
              { id: "related", icon: Link2, label: "Related" },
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

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {rightTab === "context" && (
            <>
              {/* Weekly Challenge */}
              <div className="rounded-xl border border-warning/30 bg-warning/8 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Trophy className="size-4 text-warning" strokeWidth={1.75} />
                  <p className="type-nav text-foreground">Weekly Challenge</p>
                </div>
                <p className="type-body text-foreground">{weeklyChallenge.title}</p>
                <p className="mt-1 type-caption">{weeklyChallenge.brief}</p>
                <div className="mt-3 flex items-center justify-between type-caption">
                  <span>{weeklyChallenge.entries} entries</span>
                  <span className="text-warning">{weeklyChallenge.closes}</span>
                </div>
                <button
                  type="button"
                  className="mt-3 w-full rounded-lg border border-warning/30 bg-warning/15 py-1.5 type-nav text-warning transition-colors duration-150 hover:bg-warning/25"
                >
                  Join Challenge
                </button>
              </div>

              {/* Study Groups */}
              <div>
                <p className="type-label mb-2">Study Groups</p>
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
              </div>

              {/* Top contributors */}
              <div>
                <p className="type-label mb-2">Top Contributors</p>
                <ul className="divide-y divide-border border-t border-border">
                  {contributors.map((c, i) => (
                    <li key={c.id} className="flex items-center justify-between gap-3 py-2">
                      <span className="flex items-center gap-2">
                        <span className="type-cli text-muted-foreground w-4 text-right">
                          {i + 1}
                        </span>
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-elevated type-caption text-foreground">
                          {initials(c.name)}
                        </span>
                        <span className="min-w-0 truncate type-nav text-foreground">{c.name}</span>
                      </span>
                      <span className="shrink-0 type-caption">{c.answers} ans</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Contribution system */}
              <div>
                <p className="type-label mb-2">Contribution Types</p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: "Solved", color: "text-primary border-primary/30 bg-primary/8" },
                    { label: "Insightful", color: "text-accent border-accent/30 bg-accent/8" },
                    {
                      label: "Research-backed",
                      color: "text-research border-research/30 bg-research/8",
                    },
                    {
                      label: "Production Tested",
                      color: "text-warning border-warning/30 bg-warning/8",
                    },
                  ].map((c) => (
                    <span
                      key={c.label}
                      className={cn("rounded-full border px-2 py-0.5 type-cli", c.color)}
                    >
                      {c.label}
                    </span>
                  ))}
                </div>
              </div>

              {/* Open source */}
              <div>
                <p className="type-label mb-2">Open Source</p>
                <ul className="divide-y divide-border border-t border-border">
                  {openSourceProjects.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 py-2">
                      <span className="min-w-0 truncate type-nav text-foreground">{p.name}</span>
                      <span className="shrink-0 type-caption">{p.issues} issues</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Showcase */}
              <div>
                <p className="type-label mb-2">Showcase</p>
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
              </div>
            </>
          )}

          {rightTab === "mentor" && (
            <div className="space-y-3">
              <div className="rounded-xl border border-border bg-elevated/40 p-3">
                <p className="type-label mb-2 flex items-center gap-1.5">
                  <Bot className="size-3.5" strokeWidth={1.75} />
                  AI Mentor
                </p>
                <p className="type-caption mb-3">
                  Ask about the current discussion, error or concept.
                </p>
                <button
                  type="button"
                  className="w-full rounded-lg border border-border bg-elevated px-3 py-2 type-nav text-foreground"
                >
                  Ask mentor
                </button>
              </div>
            </div>
          )}

          {rightTab === "research" && (
            <div className="space-y-2">
              <p className="type-label">Related Papers</p>
              {[
                "PagedAttention: vLLM memory",
                "Continuous Batching for LLMs",
                "FlashAttention-2",
              ].map((p) => (
                <div
                  key={p}
                  className="flex items-center gap-2 rounded-lg border border-border bg-elevated/40 px-3 py-2 type-caption text-muted-foreground hover:text-foreground transition-colors duration-150 cursor-pointer"
                >
                  <BookOpen className="size-3.5 shrink-0" strokeWidth={1.75} />
                  {p}
                </div>
              ))}
            </div>
          )}

          {rightTab === "related" && (
            <div className="space-y-2">
              <p className="type-label">Related Discussions</p>
              {filtered.slice(0, 4).map((d) => (
                <div
                  key={d.id}
                  className="rounded-lg border border-border bg-elevated/40 px-3 py-2 type-caption text-foreground hover:bg-elevated transition-colors duration-150 cursor-pointer"
                >
                  {d.title}
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

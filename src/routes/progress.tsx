import { createFileRoute } from "@tanstack/react-router";
import { Award, Flame, GitCommitHorizontal, Terminal } from "lucide-react";
import { Page, PageHeader, Section, Stack } from "@/components/layout/page";
import { ProgressBar } from "@/components/common/primitives";
import { ContributionHeatmap } from "@/components/progress/heatmap";
import {
  achievements,
  certificates,
  commandUsage,
  heatmap,
  profile,
  skills,
  timeline,
} from "@/lib/content/progress";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "Progress — activity & capabilities · Open Engineering Hub" },
      {
        name: "description",
        content:
          "Contribution heatmap, capability levels, terminal command usage, activity timeline and earned certificates.",
      },
      { property: "og:title", content: "Progress — activity & capabilities" },
      {
        property: "og:description",
        content: "A GitHub-style record of engineering work: contributions, skills, commands and certificates.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: ProgressPage,
});

const skillState: Record<string, string> = {
  mastered: "text-primary",
  "in-progress": "text-accent",
  locked: "text-muted-foreground",
};

function ProgressPage() {
  const maxCount = Math.max(...commandUsage.map((c) => c.count));

  return (
    <Page measure="dashboard">
      <PageHeader eyebrow="Profile" title="Progress" size="compact" />

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-border py-3">
        <span className="type-cli text-foreground">{profile.handle}</span>
        <span className="type-caption">{profile.title}</span>
        <span className="inline-flex items-center gap-1.5 type-caption">
          <Flame className="size-3.5 text-warning" strokeWidth={1.75} />
          {profile.streak}-day streak
          <span className="text-muted-foreground/60">(best {profile.bestStreak})</span>
        </span>
        <span className="type-caption">{profile.since}</span>
        <span className="type-caption">
          <span className="type-cli text-foreground">{profile.hoursTotal}h</span> logged
        </span>
        <span className="type-caption ml-auto">
          <span className="type-cli text-foreground">{profile.xp.toLocaleString()}</span> /{" "}
          {profile.nextLevelXp.toLocaleString()} xp
        </span>
      </div>

      <Stack gap="section" className="mt-8">
        <Section
          title="Contribution activity"
          description="Last 26 weeks · lessons, labs, projects and terminal sessions"
        >
          <ContributionHeatmap data={heatmap} />
        </Section>

        <Section title="Capabilities">
          <ul>
            {skills.map((s) => (
              <li
                key={s.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-b border-border py-2.5 sm:grid-cols-[160px_minmax(0,1fr)_auto]"
              >
                <span className="min-w-0 truncate type-nav text-foreground">{s.label}</span>
                <ProgressBar
                  value={s.level}
                  className="order-3 col-span-2 mt-1 sm:order-none sm:col-span-1 sm:mt-0"
                  tone={s.state === "mastered" ? "primary" : s.state === "locked" ? "muted" : "accent"}
                />
                <span className={cn("shrink-0 type-cli text-right", skillState[s.state])}>
                  {s.level}% · {s.state}
                </span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Terminal command usage" description="Ranked by frequency, last 90 days">
          <table className="w-full border-collapse">
            <thead className="sticky top-0 bg-background">
              <tr className="border-b border-border-strong text-left">
                <th className="w-10 py-1.5 type-label font-normal">#</th>
                <th className="py-1.5 type-label font-normal">Command</th>
                <th className="py-1.5 type-label font-normal">Uses</th>
                <th className="py-1.5 type-label font-normal">Share</th>
              </tr>
            </thead>
            <tbody>
              {commandUsage.map((c, i) => (
                <tr key={c.cmd} className="border-b border-border">
                  <td className="py-2 type-cli text-muted-foreground">{i + 1}</td>
                  <td className="py-2">
                    <span className="inline-flex items-center gap-1.5 type-cli text-foreground">
                      <Terminal className="size-3.5 text-muted-foreground" strokeWidth={1.75} />
                      {c.cmd}
                    </span>
                  </td>
                  <td className="py-2 type-cli text-foreground">{c.count.toLocaleString()}</td>
                  <td className="py-2">
                    <div className="flex items-center gap-2">
                      <ProgressBar value={(c.count / maxCount) * 100} className="max-w-[120px]" tone="muted" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        <Section title="Activity timeline">
          <ol className="relative flex flex-col">
            <span aria-hidden className="absolute bottom-2 left-[3px] top-2 w-px bg-border" />
            {timeline.map((ev) => (
              <li key={ev.label} className="relative flex gap-4 py-2.5">
                <span aria-hidden className="relative z-10 mt-1.5 size-[7px] shrink-0 rounded-full bg-primary" />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <span className="type-cli text-muted-foreground">{ev.t}</span>
                    <span className="type-body text-foreground">{ev.label}</span>
                  </span>
                </span>
                <span className="shrink-0 type-caption uppercase">{ev.kind}</span>
              </li>
            ))}
          </ol>
        </Section>

        <div className="grid gap-8 sm:grid-cols-2">
          <Section title="Certificates">
            <ul>
              {certificates.map((c) => (
                <li key={c.id} className="flex items-center gap-3 border-b border-border py-2.5 last:border-b-0">
                  <Award className="size-4 shrink-0 text-primary" strokeWidth={1.75} />
                  <span className="min-w-0 flex-1 truncate type-body text-foreground">{c.label}</span>
                  <span className="shrink-0 type-cli text-muted-foreground">{c.issued}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Achievements">
            <ul>
              {achievements.map((a) => (
                <li
                  key={a.id}
                  className={cn(
                    "flex items-center gap-3 border-b border-border py-2.5 last:border-b-0",
                    !a.earned && "opacity-45",
                  )}
                >
                  <GitCommitHorizontal
                    className={cn("size-4 shrink-0", a.earned ? "text-accent" : "text-muted-foreground")}
                    strokeWidth={1.75}
                  />
                  <span className="min-w-0 flex-1 truncate type-body text-foreground">{a.label}</span>
                  <span className="shrink-0 type-cli text-muted-foreground">{a.date}</span>
                </li>
              ))}
            </ul>
          </Section>
        </div>
      </Stack>
    </Page>
  );
}

import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Check,
  ExternalLink,
  GitBranch,
  GitCommitHorizontal,
  Star,
  Wrench,
} from "lucide-react";
import { Page, PageHeader, Section, SplitLayout, Stack } from "@/components/layout/page";
import { RailSection, SideRail, StatusChip, buttonGhost } from "@/components/common/primitives";
import { KanbanBoard } from "@/components/project/kanban-board";
import { FileBrowser } from "@/components/project/file-browser";
import { DeploymentsList } from "@/components/project/deployments-list";
import { activeProject, projectMeta } from "@/lib/content/projects";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: [
      { title: "oeh/latency-aware-router — Project" },
      {
        name: "description",
        content:
          "Repository-style project workspace: overview README, kanban tasks, file browser, milestones and deployments for the latency-aware router.",
      },
      { property: "og:title", content: "oeh/latency-aware-router — Project" },
      {
        property: "og:description",
        content: "Track tasks, files, milestones and deployments for a real distributed-systems build.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProjectsPage,
});

const tabs = ["Overview", "Tasks", "Files", "Milestones", "Deployments"] as const;
type Tab = (typeof tabs)[number];

function ProjectsPage() {
  const [tab, setTab] = useState<Tab>("Overview");

  return (
    <Page measure="dashboard">
      <Stack gap="section">
        <PageHeader
          breadcrumb={[{ label: "Projects", to: "/projects" }, { label: projectMeta.repo }]}
          eyebrow={`${projectMeta.owner} / ${projectMeta.repo}`}
          title={activeProject.title}
          description={projectMeta.description}
          size="compact"
          actions={
            <>
              <button type="button" className={buttonGhost}>
                <Star className="size-4" strokeWidth={1.9} />
                Star
              </button>
              <button type="button" className={buttonGhost}>
                <GitBranch className="size-4" strokeWidth={1.9} />
                {activeProject.branch}
              </button>
            </>
          }
        />

        <div className="flex flex-wrap gap-1.5">
          {projectMeta.topics.map((t) => (
            <span
              key={t}
              className="rounded-full border border-info/30 bg-info/10 px-2.5 py-0.5 type-cli text-info"
            >
              {t}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-border py-3">
          <span className="flex items-center gap-1.5 type-caption">
            <Star className="size-3.5" strokeWidth={1.75} />
            {projectMeta.stats.stars} stars
          </span>
          <span className="flex items-center gap-1.5 type-caption">
            <GitCommitHorizontal className="size-3.5" strokeWidth={1.75} />
            {projectMeta.stats.commits} commits
          </span>
          <span className="flex items-center gap-1.5 type-caption">
            <GitBranch className="size-3.5" strokeWidth={1.75} />
            {activeProject.branches.length} branches
          </span>
          <StatusChip tone={projectMeta.stats.build === "passing" ? "primary" : "danger"}>
            <Wrench className="size-3" strokeWidth={1.9} />
            build {projectMeta.stats.build}
          </StatusChip>
          <span className="type-caption">{projectMeta.stats.openIssues} open issues</span>
          <span className="type-caption">{projectMeta.stats.contributors} contributors</span>
          <span className="type-caption">{projectMeta.license}</span>
        </div>

        {/* GitHub-style tab bar */}
        <nav aria-label="Project sections" className="-mb-2 flex gap-1 border-b border-border">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              aria-current={tab === t ? "page" : undefined}
              onClick={() => setTab(t)}
              className={cn(
                "border-b-2 px-3 py-2 type-nav transition-colors duration-150",
                tab === t
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {t}
            </button>
          ))}
        </nav>

        {tab === "Overview" && (
          <SplitLayout
            aside={
              <SideRail>
                <RailSection label="About">
                  <p className="type-body">{projectMeta.description}</p>
                </RailSection>
                <RailSection label="Tech stack">
                  <div className="flex flex-wrap gap-1.5">
                    {activeProject.stack.map((s) => (
                      <StatusChip key={s}>{s}</StatusChip>
                    ))}
                  </div>
                </RailSection>
                <RailSection label="Links">
                  <ul className="grid gap-1.5">
                    {projectMeta.links.map((l) => (
                      <li key={l.label}>
                        <a
                          href={l.href}
                          className="flex items-center gap-1.5 type-body text-primary transition-colors duration-150 hover:underline"
                        >
                          <ExternalLink className="size-3.5" strokeWidth={1.75} />
                          {l.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </RailSection>
              </SideRail>
            }
          >
            <div className="prose-measure">
              <h2 className="type-h2 text-foreground">README.md</h2>
              <p className="mt-3 type-prose">{activeProject.summary}</p>
              <h3 className="mt-6 type-h3 text-foreground">Architecture</h3>
              <p className="mt-2 type-prose">
                Requests flow through {activeProject.architecture.join(" → ")}, with the router polling replica
                queue depth every 250 ms to pick the least-loaded target before the connection upgrades to SSE.
              </p>
              <h3 className="mt-6 type-h3 text-foreground">Deliverables</h3>
              <ul className="mt-2 grid gap-1.5">
                {activeProject.deliverables.map((d) => (
                  <li key={d} className="type-prose">
                    · {d}
                  </li>
                ))}
              </ul>
              <h3 className="mt-6 type-h3 text-foreground">Acceptance criteria</h3>
              <ul className="mt-2 grid gap-1.5">
                {activeProject.acceptance.map((a) => (
                  <li key={a.id} className="flex items-start gap-2 type-prose">
                    <Check
                      className={cn("mt-1 size-3.5 shrink-0", a.done ? "text-primary" : "text-muted-foreground/40")}
                      strokeWidth={2}
                    />
                    <span className={a.done ? "" : "text-muted-foreground"}>{a.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </SplitLayout>
        )}

        {tab === "Tasks" && (
          <Section title="Board" description="Backlog through done, grouped by area">
            <KanbanBoard />
          </Section>
        )}

        {tab === "Files" && (
          <Section title="Files" description={`Browsing ${activeProject.branch}`}>
            <FileBrowser />
          </Section>
        )}

        {tab === "Milestones" && (
          <Section title="Milestones">
            <ul className="grid gap-4">
              {activeProject.milestones.map((m) => (
                <li key={m.id} className="border-b border-border pb-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="min-w-0 truncate type-nav text-foreground">{m.label}</span>
                    <StatusChip
                      tone={m.state === "done" ? "primary" : m.state === "active" ? "accent" : "neutral"}
                    >
                      {m.state}
                    </StatusChip>
                    <span className="ml-auto shrink-0 type-caption">Due {m.due}</span>
                  </div>
                  <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-border">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        m.state === "done" ? "bg-primary w-full" : m.state === "active" ? "bg-accent w-1/2" : "bg-border-strong w-0",
                      )}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {tab === "Deployments" && (
          <Section title="Environments" description="Latest deploy per environment">
            <DeploymentsList />
          </Section>
        )}
      </Stack>
    </Page>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { WorkspacePage } from "@/components/workspace/workspace-page";
import { Module } from "@/components/workspace/module";
import { CurrentMission } from "@/components/workspace/current-mission";
import { QuickActions } from "@/components/workspace/quick-actions";
import { RecentLabs } from "@/components/workspace/recent-labs";
import { EngineeringGraph } from "@/components/workspace/engineering-graph";
import { ResearchFeed } from "@/components/workspace/research-feed";
import { TerminalChallenge } from "@/components/workspace/terminal-challenge";
import { ContinueProjects } from "@/components/workspace/continue-projects";
import { LearningStats } from "@/components/workspace/learning-stats";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Workspace — Open Engineering Hub" },
      {
        name: "description",
        content:
          "Your engineering operating system: current mission, labs, engineering graph, research feed and today's terminal challenge.",
      },
      { property: "og:title", content: "Workspace — Open Engineering Hub" },
      {
        property: "og:description",
        content:
          "Learn engineering by building: CLI, interactive labs, simulations, projects, debugging and research.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Workspace,
});

function Workspace() {
  return (
    <WorkspacePage>
      <header className="mb-10">
        <p className="type-label">Continue building</p>
        <h1 className="mt-2 type-display text-foreground">Inference Engineering</h1>
      </header>

      <div className="space-y-10">
        <Module label="Current mission">
          <CurrentMission />
        </Module>

        <Module label="Quick actions">
          <QuickActions />
        </Module>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
          <Module label="Recent labs" action={<ModuleLink to="/labs">All labs</ModuleLink>}>
            <RecentLabs />
          </Module>

          <Module
            label="Engineering path"
            action={<ModuleLink to="/roadmap">Roadmap</ModuleLink>}
          >
            <EngineeringGraph />
          </Module>
        </div>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
          <Module
            label="Research feed"
            action={<ModuleLink to="/research">Open research</ModuleLink>}
          >
            <ResearchFeed />
          </Module>

          <Module label="Today's terminal challenge" className="flex flex-col">
            <TerminalChallenge />
          </Module>
        </div>

        <Module
          label="Continue projects"
          action={<ModuleLink to="/projects">All projects</ModuleLink>}
        >
          <ContinueProjects />
        </Module>

        <Module label="Learning stats" action={<ModuleLink to="/progress">Progress</ModuleLink>}>
          <LearningStats />
        </Module>
      </div>
    </WorkspacePage>
  );
}

function ModuleLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      className="type-caption transition-colors duration-150 hover:text-foreground"
    >
      {children}
    </Link>
  );
}

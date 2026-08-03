import { createFileRoute } from "@tanstack/react-router";
import { Microscope } from "lucide-react";
import { WorkspacePage, WorkspaceHeader } from "@/components/workspace/workspace-page";
import { EmptyState } from "@/components/workspace/empty-state";

export const Route = createFileRoute("/research")({
  head: () => ({
    meta: [
      { title: "Research — Open Engineering Hub" },
      { name: "description", content: "Research pages combine papers, diagrams and reproducible experiments." },
      { property: "og:title", content: "Research — Open Engineering Hub" },
      { property: "og:description", content: "Research pages combine papers, diagrams and reproducible experiments." },
    ],
  }),
  component: ResearchPage,
});

function ResearchPage() {
  return (
    <WorkspacePage>
      <WorkspaceHeader eyebrow="Deep dives" title="Research" />
      <EmptyState
        className="mt-10"
        icon={Microscope}
        title="Nothing loaded yet"
        description="Research pages combine papers, diagrams and reproducible experiments."
      />
    </WorkspacePage>
  );
}

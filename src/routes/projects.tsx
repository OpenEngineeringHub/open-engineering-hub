import { createFileRoute } from "@tanstack/react-router";
import { Boxes } from "lucide-react";
import { WorkspacePage, WorkspaceHeader } from "@/components/workspace/workspace-page";
import { EmptyState } from "@/components/workspace/empty-state";

export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: [
      { title: "Projects — Open Engineering Hub" },
      { name: "description", content: "Projects are multi-stage builds with their own workspace layout." },
      { property: "og:title", content: "Projects — Open Engineering Hub" },
      { property: "og:description", content: "Projects are multi-stage builds with their own workspace layout." },
    ],
  }),
  component: ProjectsPage,
});

function ProjectsPage() {
  return (
    <WorkspacePage>
      <WorkspaceHeader eyebrow="Real systems" title="Projects" />
      <EmptyState
        className="mt-10"
        icon={Boxes}
        title="Nothing loaded yet"
        description="Projects are multi-stage builds with their own workspace layout."
      />
    </WorkspacePage>
  );
}

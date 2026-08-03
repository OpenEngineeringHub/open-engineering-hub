import { createFileRoute } from "@tanstack/react-router";
import { Route as RouteIcon } from "lucide-react";
import { WorkspacePage, WorkspaceHeader } from "@/components/workspace/workspace-page";
import { EmptyState } from "@/components/workspace/empty-state";

export const Route = createFileRoute("/roadmap")({
  head: () => ({
    meta: [
      { title: "Roadmap — Open Engineering Hub" },
      { name: "description", content: "Paths are authored as graphs of systems to build. None are loaded in this phase." },
      { property: "og:title", content: "Roadmap — Open Engineering Hub" },
      { property: "og:description", content: "Paths are authored as graphs of systems to build. None are loaded in this phase." },
    ],
  }),
  component: RoadmapPage,
});

function RoadmapPage() {
  return (
    <WorkspacePage>
      <WorkspaceHeader eyebrow="Engineering paths" title="Roadmap" />
      <EmptyState
        className="mt-10"
        icon={RouteIcon}
        title="Nothing loaded yet"
        description="Paths are authored as graphs of systems to build. None are loaded in this phase."
      />
    </WorkspacePage>
  );
}

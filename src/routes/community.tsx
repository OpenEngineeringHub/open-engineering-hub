import { createFileRoute } from "@tanstack/react-router";
import { Users } from "lucide-react";
import { WorkspacePage, WorkspaceHeader } from "@/components/workspace/workspace-page";
import { EmptyState } from "@/components/workspace/empty-state";

export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: "Community — Open Engineering Hub" },
      { name: "description", content: "Contribution surfaces and discussions land here." },
      { property: "og:title", content: "Community — Open Engineering Hub" },
      { property: "og:description", content: "Contribution surfaces and discussions land here." },
    ],
  }),
  component: CommunityPage,
});

function CommunityPage() {
  return (
    <WorkspacePage>
      <WorkspaceHeader eyebrow="Open source peers" title="Community" />
      <EmptyState
        className="mt-10"
        icon={Users}
        title="Nothing loaded yet"
        description="Contribution surfaces and discussions land here."
      />
    </WorkspacePage>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { Activity } from "lucide-react";
import { WorkspacePage, WorkspaceHeader } from "@/components/workspace/workspace-page";
import { EmptyState } from "@/components/workspace/empty-state";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "Progress — Open Engineering Hub" },
      { name: "description", content: "Progress is derived from work you complete — nothing is simulated." },
      { property: "og:title", content: "Progress — Open Engineering Hub" },
      { property: "og:description", content: "Progress is derived from work you complete — nothing is simulated." },
    ],
  }),
  component: ProgressPage,
});

function ProgressPage() {
  return (
    <WorkspacePage>
      <WorkspaceHeader eyebrow="Skill state" title="Progress" />
      <EmptyState
        className="mt-10"
        icon={Activity}
        title="Nothing loaded yet"
        description="Progress is derived from work you complete — nothing is simulated."
      />
    </WorkspacePage>
  );
}

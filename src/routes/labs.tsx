import { createFileRoute } from "@tanstack/react-router";
import { FlaskConical } from "lucide-react";
import { WorkspacePage, WorkspaceHeader } from "@/components/workspace/workspace-page";
import { EmptyState } from "@/components/workspace/empty-state";

export const Route = createFileRoute("/labs")({
  head: () => ({
    meta: [
      { title: "Labs — Open Engineering Hub" },
      { name: "description", content: "Labs pair a live terminal with a runnable environment. Runtime attaches later." },
      { property: "og:title", content: "Labs — Open Engineering Hub" },
      { property: "og:description", content: "Labs pair a live terminal with a runnable environment. Runtime attaches later." },
    ],
  }),
  component: LabsPage,
});

function LabsPage() {
  return (
    <WorkspacePage>
      <WorkspaceHeader eyebrow="Interactive labs" title="Labs" />
      <EmptyState
        className="mt-10"
        icon={FlaskConical}
        title="Nothing loaded yet"
        description="Labs pair a live terminal with a runnable environment. Runtime attaches later."
      />
    </WorkspacePage>
  );
}

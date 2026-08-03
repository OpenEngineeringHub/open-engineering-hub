import { createFileRoute } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";
import { WorkspacePage, WorkspaceHeader } from "@/components/workspace/workspace-page";
import { EmptyState } from "@/components/workspace/empty-state";

export const Route = createFileRoute("/lessons")({
  head: () => ({
    meta: [
      { title: "Lessons — Open Engineering Hub" },
      { name: "description", content: "Lessons render inside the workspace with the context panel attached." },
      { property: "og:title", content: "Lessons — Open Engineering Hub" },
      { property: "og:description", content: "Lessons render inside the workspace with the context panel attached." },
    ],
  }),
  component: LessonsPage,
});

function LessonsPage() {
  return (
    <WorkspacePage>
      <WorkspaceHeader eyebrow="Guided units" title="Lessons" />
      <EmptyState
        className="mt-10"
        icon={BookOpen}
        title="Nothing loaded yet"
        description="Lessons render inside the workspace with the context panel attached."
      />
    </WorkspacePage>
  );
}

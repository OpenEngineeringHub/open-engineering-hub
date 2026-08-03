import { createFileRoute } from "@tanstack/react-router";
import { NotebookPen } from "lucide-react";
import { WorkspacePage, WorkspaceHeader } from "@/components/workspace/workspace-page";
import { EmptyState } from "@/components/workspace/empty-state";

export const Route = createFileRoute("/notebook")({
  head: () => ({
    meta: [
      { title: "Notebook — Open Engineering Hub" },
      { name: "description", content: "Notes captured from lessons, labs and terminals collect here." },
      { property: "og:title", content: "Notebook — Open Engineering Hub" },
      { property: "og:description", content: "Notes captured from lessons, labs and terminals collect here." },
    ],
  }),
  component: NotebookPage,
});

function NotebookPage() {
  return (
    <WorkspacePage>
      <WorkspaceHeader eyebrow="Your notes" title="Notebook" />
      <EmptyState
        className="mt-10"
        icon={NotebookPen}
        title="Nothing loaded yet"
        description="Notes captured from lessons, labs and terminals collect here."
      />
    </WorkspacePage>
  );
}

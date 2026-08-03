import { createFileRoute } from "@tanstack/react-router";
import { Settings } from "lucide-react";
import { WorkspacePage, WorkspaceHeader } from "@/components/workspace/workspace-page";
import { EmptyState } from "@/components/workspace/empty-state";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Open Engineering Hub" },
      { name: "description", content: "Theme, motion, sound and keyboard preferences will be configured here." },
      { property: "og:title", content: "Settings — Open Engineering Hub" },
      { property: "og:description", content: "Theme, motion, sound and keyboard preferences will be configured here." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <WorkspacePage>
      <WorkspaceHeader eyebrow="Preferences" title="Settings" />
      <EmptyState
        className="mt-10"
        icon={Settings}
        title="Nothing loaded yet"
        description="Theme, motion, sound and keyboard preferences will be configured here."
      />
    </WorkspacePage>
  );
}

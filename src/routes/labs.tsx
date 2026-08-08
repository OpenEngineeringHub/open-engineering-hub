import { createFileRoute } from "@tanstack/react-router";
import { Workbench } from "@/components/layout/page";
import { LabWorkspace } from "@/components/lab/workspace/lab-workspace";

export const Route = createFileRoute("/labs")({
  head: () => ({
    meta: [
      { title: "Lab — Size the KV cache for 128 concurrent streams" },
      {
        name: "description",
        content:
          "A multi-panel engineering lab workspace: task workflow rail, IDE-grade editor, Warp-style terminal dock, live validation and telemetry, and an on-demand AI assistant.",
      },
      { property: "og:title", content: "Lab — Size the KV cache for 128 concurrent streams" },
      {
        property: "og:description",
        content:
          "Run, debug and validate a real KV-cache sizing exercise against measured throughput, TTFT and preemption targets.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LabsPage,
});

function LabsPage() {
  return (
    <Workbench>
      <LabWorkspace />
    </Workbench>
  );
}

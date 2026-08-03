import { createFileRoute } from "@tanstack/react-router";
import { Terminal, Command as CommandIcon, PanelRight } from "lucide-react";
import { WorkspacePage, WorkspaceHeader, Panel } from "@/components/workspace/workspace-page";
import { SystemDiagram } from "@/components/visuals/system-diagram";
import { useAppStore } from "@/store/app-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Workspace — Open Engineering Hub" },
      {
        name: "description",
        content:
          "The workspace shell of Open Engineering Hub: a free, open-source platform where developers master engineering by building real systems.",
      },
      { property: "og:title", content: "Workspace — Open Engineering Hub" },
      {
        property: "og:description",
        content:
          "Learn engineering by building: CLI, interactive labs, simulations, projects, debugging and research.",
      },
    ],
  }),
  component: Workspace,
});

function Workspace() {
  const toggleTerminal = useAppStore((s) => s.toggleTerminal);
  const setCommandPaletteOpen = useAppStore((s) => s.setCommandPaletteOpen);
  const toggleContextPanel = useAppStore((s) => s.toggleContextPanel);

  return (
    <WorkspacePage>
      <WorkspaceHeader
        eyebrow="Workspace"
        title="Open Engineering Hub"
        description="Nothing is loaded. Open a roadmap, lab or project and it renders here — the workspace is the surface every future page reuses."
      />

      <Panel className="mt-10 grid-field">
        <SystemDiagram className="mx-auto max-w-2xl" />
      </Panel>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <ShellHint
          icon={CommandIcon}
          title="Command palette"
          shortcut="⌘K"
          onClick={() => setCommandPaletteOpen(true)}
        />
        <ShellHint
          icon={Terminal}
          title="Integrated terminal"
          shortcut="⌘`"
          onClick={toggleTerminal}
        />
        <ShellHint
          icon={PanelRight}
          title="Context panel"
          shortcut="Toggle"
          onClick={toggleContextPanel}
        />
      </div>
    </WorkspacePage>
  );
}

function ShellHint({
  icon: Icon,
  title,
  shortcut,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  shortcut: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-3 rounded-card border border-border bg-surface px-4 py-3 text-left transition-colors duration-150 ease-[var(--ease-standard)] hover:border-border-strong hover:bg-elevated"
    >
      <Icon className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
      <span className="min-w-0 flex-1 truncate type-nav">{title}</span>
      <kbd className="shrink-0 rounded-sm border border-border px-1.5 py-0.5 type-cli text-muted-foreground">
        {shortcut}
      </kbd>
    </button>
  );
}

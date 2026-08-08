import { useEffect, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { TooltipProvider } from "@/components/ui/tooltip";
import { TopNav } from "@/components/shell/top-nav";
import { LeftSidebar } from "@/components/shell/left-sidebar";
import { ContextPanel } from "@/components/shell/context-panel";
import { TerminalPanel } from "@/components/shell/terminal-panel";
import { CommandPalette } from "@/components/shell/command-palette";
import { useAppStore } from "@/store/app-store";
import { useTheme } from "@/hooks/use-theme";

/** Routes that own their own inspector and bottom dock. */
const SELF_PANELLED = ["/lessons", "/labs"];


/**
 * The permanent application shell.
 * Top nav · left sidebar · main workspace · right context · bottom terminal.
 */
export function AppShell({ children }: { children: ReactNode }) {
  useTheme();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const selfPanelled = SELF_PANELLED.some((p) => pathname.startsWith(p));

  useEffect(() => {
    void useAppStore.persist.rehydrate();
  }, []);

  return (
    <TooltipProvider delayDuration={300} skipDelayDuration={200}>
      <div className="flex h-screen w-full flex-col overflow-hidden bg-background">
        <a
          href="#workspace"
          className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:type-button focus:text-primary-foreground"
        >
          Skip to workspace
        </a>

        <TopNav />

        <div className="flex min-h-0 flex-1">
          <LeftSidebar />

          <div className="flex min-w-0 flex-1 flex-col">
            <main
              id="workspace"
              className="scroll-region min-h-0 flex-1 bg-background"
            >
              {children}
            </main>

            {!selfPanelled && <TerminalPanel />}
          </div>

          {!selfPanelled && <ContextPanel />}
        </div>
      </div>


      <CommandPalette />
    </TooltipProvider>
  );
}

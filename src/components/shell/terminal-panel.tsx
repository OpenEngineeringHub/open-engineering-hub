import { useCallback, useEffect, useRef } from "react";
import { ChevronDown, Plus, X, TerminalSquare } from "lucide-react";
import {
  useAppStore,
  TERMINAL_MIN_HEIGHT,
  TERMINAL_MAX_HEIGHT,
} from "@/store/app-store";
import { cn } from "@/lib/utils";

export function TerminalPanel() {
  const open = useAppStore((s) => s.terminalOpen);
  const height = useAppStore((s) => s.terminalHeight);
  const setHeight = useAppStore((s) => s.setTerminalHeight);
  const setOpen = useAppStore((s) => s.setTerminalOpen);
  const tabs = useAppStore((s) => s.terminalTabs);
  const activeId = useAppStore((s) => s.activeTerminalTabId);
  const setActive = useAppStore((s) => s.setActiveTerminalTab);
  const addTab = useAppStore((s) => s.addTerminalTab);
  const closeTab = useAppStore((s) => s.closeTerminalTab);
  const dragging = useRef(false);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    dragging.current = true;
    (e.target as Element).setPointerCapture?.(e.pointerId);
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragging.current) return;
      setHeight(window.innerHeight - e.clientY);
    };
    const onUp = () => {
      dragging.current = false;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [setHeight]);

  if (!open) return null;

  return (
    <section
      aria-label="Terminal"
      className="relative flex shrink-0 flex-col border-t border-border bg-terminal text-terminal-foreground"
      style={{ height }}
    >
      <div
        role="separator"
        aria-orientation="horizontal"
        aria-label="Resize terminal"
        tabIndex={0}
        onPointerDown={onPointerDown}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp") setHeight(Math.min(TERMINAL_MAX_HEIGHT, height + 24));
          if (e.key === "ArrowDown") setHeight(Math.max(TERMINAL_MIN_HEIGHT, height - 24));
        }}
        className="absolute -top-1 left-0 right-0 h-2 cursor-row-resize"
      />

      <div className="flex h-10 shrink-0 items-center gap-1 border-b border-border/60 px-3">
        <TerminalSquare
          className="mr-1.5 size-4 shrink-0 text-muted-foreground"
          strokeWidth={1.75}
        />
        <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <div
              key={tab.id}
              className={cn(
                "group relative inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md pl-2.5 pr-1.5 type-cli transition-colors duration-150",
                tab.id === activeId
                  ? "bg-elevated text-foreground"
                  : "text-muted-foreground hover:bg-elevated/50 hover:text-foreground",
              )}
            >
              <button type="button" onClick={() => setActive(tab.id)}>
                {tab.title}
              </button>
              <button
                type="button"
                aria-label={`Close ${tab.title}`}
                onClick={() => closeTab(tab.id)}
                className="inline-flex size-4 items-center justify-center rounded-xs opacity-0 transition-opacity duration-150 hover:bg-border group-hover:opacity-100"
              >
                <X className="size-3" strokeWidth={2} />
              </button>
              {tab.id === activeId && (
                <span
                  aria-hidden
                  className="absolute inset-x-1.5 -bottom-[5px] h-px bg-primary"
                />
              )}
            </div>
          ))}
          <button
            type="button"
            aria-label="New terminal tab"
            onClick={addTab}
            className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground"
          >
            <Plus className="size-3.5" strokeWidth={1.75} />
          </button>
        </div>
        <button
          type="button"
          aria-label="Hide terminal"
          onClick={() => setOpen(false)}
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground"
        >
          <ChevronDown className="size-4" strokeWidth={1.75} />
        </button>
      </div>

      {/* Future: xterm.js mounts per tab here. */}
      <div className="flex-1 overflow-auto px-5 py-4 type-cli">
        <p className="text-terminal-foreground/50">
          {tabs.find((t) => t.id === activeId)?.title ?? "shell"} — session ready. Runtime
          attaches in a later phase.
        </p>
        <p className="mt-2">
          <span className="text-primary">oeh</span>
          <span className="text-terminal-foreground/50"> ~ </span>
          <span className="inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-primary" />
        </p>
      </div>

    </section>
  );
}

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { labDock } from "@/lib/content/lab-workspace";
import { useLab } from "./lab-context";

const tabs = ["shell", "output", "logs", "tests", "profiler", "network", "gpu"] as const;
type DockTab = (typeof tabs)[number];

const MIN = 120;
const MAX = 560;

/** Warp-style docked panel: independent streams, resizable, closable. */
export function LabDock() {
  const { layout, setLayout, toggle, runState } = useLab();
  const [active, setActive] = useState<DockTab>("shell");
  const [shells, setShells] = useState([1]);
  const dragging = useRef(false);

  useEffect(() => {
    if (runState === "running") setActive("tests");
  }, [runState]);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    dragging.current = true;
    (e.target as Element).setPointerCapture?.(e.pointerId);
  }, []);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (!dragging.current) return;
      setLayout({ dockHeight: Math.min(MAX, Math.max(MIN, window.innerHeight - e.clientY)) });
    };
    const up = () => {
      dragging.current = false;
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [setLayout]);

  const lines = labDock[active] ?? [];

  return (
    <section
      aria-label="Lab panel"
      className="shrink-0 border-t border-border bg-terminal"
      style={{ height: layout.dockHeight }}
    >
      <div
        role="separator"
        aria-orientation="horizontal"
        onPointerDown={onPointerDown}
        className="h-1 w-full cursor-row-resize transition-colors duration-150 hover:bg-primary/40"
      />
      <div className="flex h-8 items-center gap-0.5 border-b border-border/60 px-2">
        <div className="scroll-region flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setActive(t)}
              aria-pressed={active === t}
              className={cn(
                "h-6 shrink-0 rounded-md px-2 type-cli transition-colors duration-150",
                active === t
                  ? "bg-elevated/40 text-terminal-foreground"
                  : "text-terminal-foreground/50 hover:text-terminal-foreground",
              )}
            >
              {t}
            </button>
          ))}
        </div>
        {active === "shell" && (
          <>
            <button
              type="button"
              aria-label="New terminal"
              onClick={() => setShells((s) => [...s, s.length + 1])}
              className="rounded-md p-1 text-terminal-foreground/50 hover:text-terminal-foreground"
            >
              <Plus className="size-3.5" strokeWidth={2} />
            </button>
            <button
              type="button"
              aria-label="Clear terminal"
              onClick={() => setShells([1])}
              className="rounded-md p-1 text-terminal-foreground/50 hover:text-terminal-foreground"
            >
              <Trash2 className="size-3.5" strokeWidth={2} />
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => toggle("dock")}
          aria-label="Close panel"
          className="rounded-md p-1 text-terminal-foreground/50 transition-colors duration-150 hover:text-terminal-foreground"
        >
          <ChevronDown className="size-3.5" strokeWidth={1.9} />
        </button>
      </div>

      <div
        className={cn(
          "h-[calc(100%-2.25rem)]",
          shells.length > 1 && active === "shell" && "grid grid-cols-2 divide-x divide-border/60",
        )}
      >
        {(active === "shell" ? shells : [1]).map((s) => (
          <div key={s} className="scroll-region h-full px-3 py-2">
            <pre className="type-cli text-terminal-foreground/85">
              {lines.map((l) => (
                <div
                  key={l}
                  className={cn(
                    "whitespace-pre-wrap",
                    l.includes("ERROR") || l.includes("FAILED") ? "text-danger" : undefined,
                    l.includes("WARN") ? "text-warning" : undefined,
                    l.includes("PASSED") ? "text-primary" : undefined,
                  )}
                >
                  {l}
                </div>
              ))}
            </pre>
          </div>
        ))}
      </div>
    </section>
  );
}

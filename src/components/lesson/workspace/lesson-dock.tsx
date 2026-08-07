import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { lessonDock } from "@/lib/content/lessons";

const tabs = ["terminal", "logs", "output", "tests", "network", "profiler"] as const;
export type DockTab = (typeof tabs)[number];

const MIN = 120;
const MAX = 560;

/** VSCode-style docked bottom panel. Hidden by default, opened with ⌘J. */
export function LessonDock({ onClose }: { onClose: () => void }) {
  const [active, setActive] = useState<DockTab>("terminal");
  const [height, setHeight] = useState(232);
  const dragging = useRef(false);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    dragging.current = true;
    (e.target as Element).setPointerCapture?.(e.pointerId);
  }, []);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (!dragging.current) return;
      setHeight(Math.min(MAX, Math.max(MIN, window.innerHeight - e.clientY)));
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
  }, []);

  const lines = lessonDock[active] ?? [];

  return (
    <section
      aria-label="Lesson panel"
      className="shrink-0 border-t border-border bg-terminal"
      style={{ height }}
    >
      <div
        role="separator"
        aria-orientation="horizontal"
        onPointerDown={onPointerDown}
        className="h-1 w-full cursor-row-resize bg-transparent transition-colors duration-150 hover:bg-primary/40"
      />
      <div className="flex h-8 items-center gap-0.5 border-b border-border/60 px-2">
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setActive(t)}
            aria-pressed={active === t}
            className={cn(
              "h-6 rounded-md px-2 type-cli transition-colors duration-150",
              active === t
                ? "bg-elevated/40 text-terminal-foreground"
                : "text-terminal-foreground/50 hover:text-terminal-foreground",
            )}
          >
            {t}
          </button>
        ))}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close panel"
          className="ml-auto rounded-md p-1 text-terminal-foreground/50 transition-colors duration-150 hover:text-terminal-foreground"
        >
          <ChevronDown className="size-3.5" strokeWidth={1.9} />
        </button>
      </div>

      <div className="scroll-region h-[calc(100%-2.25rem)] px-3 py-2">
        <pre className="type-cli text-terminal-foreground/85">
          {lines.map((l) => (
            <div key={l} className="whitespace-pre-wrap">
              {l}
            </div>
          ))}
        </pre>
      </div>
    </section>
  );
}

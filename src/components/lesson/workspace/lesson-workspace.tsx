import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Columns3, PanelBottom, PanelLeft, PanelRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { LessonFocusProvider } from "./lesson-focus";
import { LessonDock } from "./lesson-dock";
import { LessonMentor } from "./lesson-mentor";

/**
 * Reusable lesson workspace frame.
 *
 * Desktop   explorer · reading column · inspector (+ optional mentor)
 * Laptop    explorer · reading column (inspector collapses to a toggle)
 * Tablet    explorer + inspector become drawers
 * Mobile    toolbar · reading column · bottom sheets
 *
 * Panels are progressive: mentor (⌘I) and the bottom dock (⌘J) are hidden
 * until asked for. The frame owns no content — pages compose into its slots.
 */
export function LessonWorkspace({
  explorer,
  inspector,
  toolbar,
  children,
}: {
  explorer: ReactNode;
  inspector: ReactNode;
  toolbar?: ReactNode;
  children: ReactNode;
}) {
  const [explorerOpen, setExplorerOpen] = useState(true);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [mentorOpen, setMentorOpen] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);
  const [drawer, setDrawer] = useState<"explorer" | "inspector" | null>(null);

  const openMentor = useCallback(() => setMentorOpen(true), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        !!target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "i") {
        e.preventDefault();
        setMentorOpen((o) => !o);
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        setDockOpen((o) => !o);
        return;
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "j" || e.key === "k") {
        e.preventDefault();
        moveSection(e.key === "j" ? 1 : -1);
      }
      if (e.key === "/") {
        e.preventDefault();
        document.querySelector<HTMLInputElement>("[data-lesson-search]")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <LessonFocusProvider>
      <div className="flex h-full min-h-0 w-full flex-col bg-background">
        {/* Workspace toolbar — always visible, owns panel affordances */}
        <div className="flex h-9 shrink-0 items-center gap-1 border-b border-border bg-surface/60 px-2">
          <PanelToggle
            icon={PanelLeft}
            label="Explorer"
            active={explorerOpen}
            onClick={() => setExplorerOpen((o) => !o)}
            className="hidden lg:inline-flex"
          />
          <PanelToggle
            icon={PanelLeft}
            label="Lessons"
            active={drawer === "explorer"}
            onClick={() => setDrawer(drawer === "explorer" ? null : "explorer")}
            className="lg:hidden"
          />

          <div className="min-w-0 flex-1 px-2">{toolbar}</div>

          <PanelToggle
            icon={Sparkles}
            label="Mentor"
            hint="⌘I"
            active={mentorOpen}
            onClick={() => setMentorOpen((o) => !o)}
          />
          <PanelToggle
            icon={PanelBottom}
            label="Panel"
            hint="⌘J"
            active={dockOpen}
            onClick={() => setDockOpen((o) => !o)}
          />
          <PanelToggle
            icon={PanelRight}
            label="Inspector"
            active={inspectorOpen}
            onClick={() => setInspectorOpen((o) => !o)}
            className="hidden xl:inline-flex"
          />
          <PanelToggle
            icon={Columns3}
            label="Context"
            active={drawer === "inspector"}
            onClick={() => setDrawer(drawer === "inspector" ? null : "inspector")}
            className="xl:hidden"
          />
        </div>

        <div className="flex min-h-0 flex-1">
          {/* Explorer — resizable rail, desktop only */}
          {explorerOpen && (
            <aside
              aria-label="Lessons"
              className="hidden shrink-0 resize-x overflow-hidden border-r border-border bg-surface/40 lg:block"
              style={{ width: "clamp(200px, 16vw, 280px)" }}
            >
              {explorer}
            </aside>
          )}

          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex min-h-0 flex-1">
              {/* Reading column — the 70% */}
              <div className="scroll-region min-w-0 flex-1">
                <div className="mx-auto w-full max-w-[74ch] px-5 py-10 sm:px-8 lg:py-14">
                  {children}
                </div>
              </div>

              {/* Inspector */}
              {inspectorOpen && (
                <aside
                  aria-label="Context inspector"
                  className="hidden shrink-0 border-l border-border bg-surface/40 xl:block"
                  style={{ width: "clamp(248px, 18vw, 320px)" }}
                >
                  {inspector}
                </aside>
              )}

              {/* Mentor */}
              {mentorOpen && (
                <aside
                  aria-label="AI mentor"
                  className="hidden shrink-0 border-l border-border lg:block"
                  style={{ width: "clamp(264px, 20vw, 360px)" }}
                >
                  <LessonMentor onClose={() => setMentorOpen(false)} />
                </aside>
              )}
            </div>

            {dockOpen && <LessonDock onClose={() => setDockOpen(false)} />}
          </div>
        </div>
      </div>

      {/* Tablet / mobile drawers */}
      <Sheet open={drawer === "explorer"} onOpenChange={(o) => setDrawer(o ? "explorer" : null)}>
        <SheetContent side="left" className="w-[300px] p-0">
          <SheetHeader className="px-3 py-2">
            <SheetTitle className="type-label">Lessons</SheetTitle>
          </SheetHeader>
          <div className="h-[calc(100%-2.75rem)]">{explorer}</div>
        </SheetContent>
      </Sheet>

      <Sheet open={drawer === "inspector"} onOpenChange={(o) => setDrawer(o ? "inspector" : null)}>
        <SheetContent side="bottom" className="h-[70vh] p-0">
          <SheetHeader className="px-3 py-2">
            <SheetTitle className="type-label">Context</SheetTitle>
          </SheetHeader>
          <div className="h-[calc(100%-2.75rem)]">{inspector}</div>
        </SheetContent>
      </Sheet>

      {/* Mobile mentor */}
      <Sheet open={mentorOpen} onOpenChange={setMentorOpen}>
        <SheetContent side="bottom" className="h-[75vh] p-0 lg:hidden">
          <SheetHeader className="sr-only">
            <SheetTitle>Mentor</SheetTitle>
          </SheetHeader>
          <LessonMentor onClose={() => setMentorOpen(false)} />
        </SheetContent>
      </Sheet>

      <span className="sr-only" aria-live="polite">
        Press ⌘I for the mentor, ⌘J for the panel, J and K to move between sections.
      </span>
      <MentorBridge open={openMentor} />
    </LessonFocusProvider>
  );
}

/** Lets the inspector (rendered as a slot) request the mentor panel. */
function MentorBridge({ open }: { open: () => void }) {
  useEffect(() => {
    const handler = () => open();
    window.addEventListener("lesson:open-mentor", handler);
    return () => window.removeEventListener("lesson:open-mentor", handler);
  }, [open]);
  return null;
}

export function requestMentor() {
  window.dispatchEvent(new Event("lesson:open-mentor"));
}

function moveSection(delta: number) {
  const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-doc-section]"));
  if (sections.length === 0) return;
  const currentIndex = sections.findIndex((s) => s.getBoundingClientRect().top > 80);
  const base = currentIndex === -1 ? sections.length - 1 : currentIndex - 1;
  const next = Math.min(sections.length - 1, Math.max(0, base + delta));
  sections[next]?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function PanelToggle({
  icon: Icon,
  label,
  hint,
  active,
  onClick,
  className,
}: {
  icon: typeof PanelLeft;
  label: string;
  hint?: string;
  active: boolean;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      title={hint ? `${label} · ${hint}` : label}
      className={cn(
        "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 type-cli transition-colors duration-150",
        active ? "bg-elevated text-foreground" : "text-muted-foreground hover:text-foreground",
        className,
      )}
    >
      <Icon className="size-3.5" strokeWidth={1.9} />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

import { useCallback, useEffect, useRef } from "react";
import {
  Bug,
  PanelBottom,
  PanelLeft,
  PanelRight,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { KeyHint } from "@/components/common/primitives";
import { labMeta, labShortcuts } from "@/lib/content/lab-workspace";
import { LabProvider, useLab } from "./lab-context";
import { LabSidebar } from "./lab-sidebar";
import { LabEditor } from "./lab-editor";
import { LabDock } from "./lab-dock";
import { LabInspector } from "./lab-inspector";
import { LabAssistant } from "./lab-assistant";
import { useIsMobile } from "@/hooks/use-mobile";

/**
 * Multi-panel lab workspace.
 *
 * Desktop  sidebar · editor + dock · inspector (+ assistant)
 * Laptop   inspector collapses to a toggle
 * Tablet   sidebar and inspector become drawers
 * Mobile   stacked workspace with bottom sheets
 */
export function LabWorkspace() {
  return (
    <LabProvider>
      <LabFrame />
    </LabProvider>
  );
}

function LabFrame() {
  const { layout, setLayout, toggle, run, reset, runState, mode, setMode } = useLab();
  const isMobile = useIsMobile();

  const startDrag = useCallback(
    (side: "sidebar" | "inspector") => (e: React.PointerEvent) => {
      e.preventDefault();
      const move = (ev: PointerEvent) => {
        if (side === "sidebar") {
          setLayout({ sidebarWidth: Math.min(420, Math.max(216, ev.clientX - 56)) });
        } else {
          setLayout({
            inspectorWidth: Math.min(480, Math.max(248, window.innerWidth - ev.clientX)),
          });
        }
      };
      const up = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    },
    [setLayout],
  );

  const runRef = useRef(run);
  runRef.current = run;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();
      if (mod && e.shiftKey && e.key === "Enter") {
        e.preventDefault();
        runRef.current("validate");
        return;
      }
      if (e.ctrlKey && e.key === "Enter") {
        e.preventDefault();
        runRef.current("run");
        return;
      }
      if (!mod) return;
      if (key === "b") {
        e.preventDefault();
        toggle("sidebar");
      } else if (key === "j") {
        e.preventDefault();
        toggle("dock");
      } else if (key === "i") {
        e.preventDefault();
        toggle("assistant");
      } else if (key === "/") {
        e.preventDefault();
        document.querySelector<HTMLInputElement>("[data-lab-search]")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle]);

  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-background">
      {/* Toolbar */}
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border bg-surface/60 px-2">
        <Toggle
          icon={PanelLeft}
          label="Lab"
          active={layout.sidebar}
          onClick={() => toggle("sidebar")}
        />
        <div className="min-w-0 flex-1 px-1">
          <p className="truncate type-nav text-foreground">{labMeta.title}</p>
          <p className="truncate type-caption">{labMeta.track}</p>
        </div>

        <button
          type="button"
          onClick={() => run("run")}
          className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-control bg-primary px-2.5 type-button text-primary-foreground transition-opacity duration-150 hover:opacity-90"
        >
          <Play className="size-3.5" strokeWidth={2.2} />
          Run
        </button>
        <button
          type="button"
          onClick={() => run("validate")}
          className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-control border border-border px-2.5 type-button text-foreground transition-colors duration-150 hover:bg-elevated"
        >
          <ShieldCheck className="size-3.5" strokeWidth={2} />
          <span className="hidden sm:inline">Validate</span>
        </button>
        <button
          type="button"
          onClick={reset}
          aria-label="Reset run"
          className="hidden h-7 shrink-0 items-center gap-1.5 rounded-control border border-border px-2.5 type-button text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground sm:inline-flex"
        >
          <RotateCcw className="size-3.5" strokeWidth={2} />
        </button>

        <span
          className={cn(
            "hidden shrink-0 items-center gap-1.5 rounded-md border px-2 py-0.5 type-cli md:inline-flex",
            runState === "running" && "border-accent/40 bg-accent/10 text-accent",
            runState === "passed" && "border-primary/40 bg-primary/10 text-primary",
            runState === "failed" && "border-danger/40 bg-danger/10 text-danger",
            runState === "idle" && "border-border text-muted-foreground",
          )}
        >
          <span className="size-1.5 rounded-full bg-current" />
          {runState}
        </span>

        <Toggle
          icon={Bug}
          label="Debug"
          active={mode === "debug"}
          onClick={() => setMode("debug")}
        />
        <Toggle
          icon={PanelBottom}
          label="Panel"
          hint="⌘J"
          active={layout.dock}
          onClick={() => toggle("dock")}
        />
        <Toggle
          icon={Sparkles}
          label="AI"
          hint="⌘I"
          active={layout.assistant}
          onClick={() => toggle("assistant")}
        />
        <Toggle
          icon={PanelRight}
          label="Context"
          active={layout.inspector}
          onClick={() => toggle("inspector")}
          className="hidden lg:inline-flex"
        />
      </div>

      <div className="flex min-h-0 flex-1">
        {/* Lab sidebar */}
        {layout.sidebar && !isMobile && (
          <>
            <aside
              aria-label="Lab workflow"
              className="hidden min-h-0 shrink-0 border-r border-border md:block"
              style={{ width: layout.sidebarWidth }}
            >
              <LabSidebar />
            </aside>
            <div
              role="separator"
              aria-orientation="vertical"
              onPointerDown={startDrag("sidebar")}
              className="hidden w-1 cursor-col-resize transition-colors duration-150 hover:bg-primary/40 md:block"
            />
          </>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex min-h-0 flex-1 flex-col">
            <LabEditor />
          </div>
          {layout.dock && <LabDock />}
        </div>

        {/* Inspector */}
        {layout.inspector && (
          <>
            <div
              role="separator"
              aria-orientation="vertical"
              onPointerDown={startDrag("inspector")}
              className="hidden w-1 cursor-col-resize transition-colors duration-150 hover:bg-primary/40 lg:block"
            />
            <aside
              aria-label="Context and validation"
              className="hidden min-h-0 shrink-0 border-l border-border lg:block"
              style={{ width: layout.inspectorWidth }}
            >
              <LabInspector />
            </aside>
          </>
        )}

        {/* Assistant */}
        {layout.assistant && (
          <aside
            aria-label="AI engineering assistant"
            className="hidden min-h-0 shrink-0 border-l border-border xl:block"
            style={{ width: "clamp(280px, 21vw, 380px)" }}
          >
            <LabAssistant />
          </aside>
        )}
      </div>

      {/* Mobile action bar */}
      <div className="flex h-11 shrink-0 items-center gap-1 border-t border-border bg-surface/60 px-2 md:hidden">
        <MobileBtn label="Lab" onClick={() => toggle("sidebar")} />
        <MobileBtn label="Context" onClick={() => toggle("inspector")} />
        <MobileBtn label="Panel" onClick={() => toggle("dock")} />
        <MobileBtn label="AI" onClick={() => toggle("assistant")} />
      </div>

      {/* Tablet / mobile drawers */}
      <Sheet open={isMobile && layout.sidebar} onOpenChange={(o) => setLayout({ sidebar: o })}>
        <SheetContent side="left" className="w-[320px] p-0">
          <SheetHeader className="px-3 py-2">
            <SheetTitle className="type-label">Lab</SheetTitle>
          </SheetHeader>
          <div className="h-[calc(100%-2.75rem)]">
            <LabSidebar />
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={isMobile && layout.inspector} onOpenChange={(o) => setLayout({ inspector: o })}>
        <SheetContent side="bottom" className="h-[72vh] p-0 lg:hidden">
          <SheetHeader className="px-3 py-2">
            <SheetTitle className="type-label">Context</SheetTitle>
          </SheetHeader>
          <div className="h-[calc(100%-2.75rem)]">
            <LabInspector />
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={isMobile && layout.assistant} onOpenChange={(o) => setLayout({ assistant: o })}>
        <SheetContent side="bottom" className="h-[75vh] p-0 xl:hidden">
          <SheetHeader className="sr-only">
            <SheetTitle>Assistant</SheetTitle>
          </SheetHeader>
          <LabAssistant />
        </SheetContent>
      </Sheet>

      <div className="sr-only" aria-live="polite">
        Run state {runState}.{" "}
        {labShortcuts.map((s) => `${s.keys.join(" ")} ${s.action}.`).join(" ")}
      </div>
      <div className="hidden">
        {labShortcuts.map((s) => (
          <KeyHint key={s.action} keys={s.keys} />
        ))}
      </div>
    </div>
  );
}

function Toggle({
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
      <span className="hidden lg:inline">{label}</span>
    </button>
  );
}

function MobileBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-8 flex-1 rounded-md px-2 type-nav text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground"
    >
      {label}
    </button>
  );
}

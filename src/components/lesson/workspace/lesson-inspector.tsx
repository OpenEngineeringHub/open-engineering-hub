import {
  Bookmark,
  Copy,
  Download,
  FlaskConical,
  Lightbulb,
  Maximize2,
  MessageSquare,
  Play,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLessonFocus } from "./lesson-focus";
import { LessonToc } from "@/components/lesson/lesson-toc";
import { activeLesson, lessonBookmarks, lessonNotes } from "@/lib/content/lessons";

/**
 * Dynamic context inspector.
 * Default state = orientation (on this page, progress, bookmarks, notes).
 * On focus = contextual actions for whatever the engineer is touching.
 */
export function LessonInspector({ onOpenMentor }: { onOpenMentor: () => void }) {
  const { focus } = useLessonFocus();

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border px-3">
        <span className="type-label">{focus ? focus.kind : "context"}</span>
        <span className="ml-auto truncate type-cli text-muted-foreground/70">
          {focus ? focus.label : `${activeLesson.progress}%`}
        </span>
      </div>

      <div className="scroll-region min-h-0 flex-1 px-3 py-4">
        {focus ? <FocusView onOpenMentor={onOpenMentor} /> : <DefaultView />}
      </div>
    </div>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="mb-6 last:mb-0">
      <p className="mb-2 type-label">{label}</p>
      {children}
    </section>
  );
}

function Action({
  icon: Icon,
  children,
  onClick,
  hint,
}: {
  icon: typeof Play;
  children: React.ReactNode;
  onClick?: () => void;
  hint?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left type-nav text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground"
    >
      <Icon className="size-3.5 shrink-0" strokeWidth={1.9} />
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {hint && <span className="shrink-0 type-cli text-muted-foreground/60">{hint}</span>}
    </button>
  );
}

function DefaultView() {
  return (
    <>
      <Group label="On this page">
        <LessonToc items={activeLesson.toc} />
      </Group>

      <Group label="Progress">
        <div className="flex items-center gap-3">
          <div className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-elevated">
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-150"
              style={{ width: `${activeLesson.progress}%` }}
            />
          </div>
          <span className="shrink-0 type-cli text-muted-foreground">{activeLesson.progress}%</span>
        </div>
        <p className="mt-2 type-caption">
          4 of 9 sections read · {activeLesson.readMinutes} min total
        </p>
      </Group>

      <Group label="Bookmarks">
        <ul className="grid gap-0.5">
          {lessonBookmarks.map((b) => (
            <li key={b.id}>
              <a
                href={`#${b.section}`}
                className="flex items-center gap-2 rounded-md px-2 py-1 type-nav text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground"
              >
                <Bookmark className="size-3.5 shrink-0" strokeWidth={1.9} />
                <span className="truncate">{b.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </Group>

      <Group label="Recent notes">
        <ul className="grid gap-3">
          {lessonNotes.map((n) => (
            <li key={n.id} className="border-l border-border pl-3">
              <p className="type-caption text-foreground/85">{n.body}</p>
              <p className="mt-1 type-cli text-muted-foreground/70">{n.at}</p>
            </li>
          ))}
        </ul>
      </Group>
    </>
  );
}

function FocusView({ onOpenMentor }: { onOpenMentor: () => void }) {
  const { focus } = useLessonFocus();
  if (!focus) return null;

  return (
    <>
      <Group label="Selection">
        <p className="type-body text-foreground">{focus.label}</p>
        {focus.meta && (
          <dl className="mt-3 grid gap-1.5">
            {Object.entries(focus.meta).map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-3">
                <dt className="type-caption">{k}</dt>
                <dd className="truncate type-cli text-foreground/80">{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </Group>

      <Group label="Actions">
        <div className="grid gap-0.5">
          {focus.kind === "code" && (
            <>
              <Action icon={Sparkles} onClick={onOpenMentor} hint="⌘I">
                Explain this code
              </Action>
              <Action icon={Copy}>Copy snippet</Action>
              <Action icon={Play} hint="⌘↵">
                Run in lab
              </Action>
              <Action icon={FlaskConical}>Open in Labs</Action>
            </>
          )}
          {focus.kind === "diagram" && (
            <>
              <Action icon={Maximize2}>Expand diagram</Action>
              <Action icon={Download}>Download SVG</Action>
              <Action icon={Play}>Animate request path</Action>
            </>
          )}
          {focus.kind === "quiz" && (
            <>
              <Action icon={Lightbulb}>Reveal hint</Action>
              <Action icon={Sparkles} onClick={onOpenMentor}>
                Ask the mentor
              </Action>
              <Action icon={MessageSquare}>Open discussion</Action>
            </>
          )}
          {(focus.kind === "section" || focus.kind === "note") && (
            <>
              <Action icon={Bookmark} hint="B">
                Bookmark section
              </Action>
              <Action icon={Sparkles} onClick={onOpenMentor} hint="⌘I">
                Explain in simpler terms
              </Action>
              <Action icon={MessageSquare}>Add note</Action>
            </>
          )}
        </div>
      </Group>

      <Group label="On this page">
        <LessonToc items={activeLesson.toc} />
      </Group>
    </>
  );
}

export function InspectorTabBar({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cn("flex items-center gap-1", className)}>{children}</div>;
}

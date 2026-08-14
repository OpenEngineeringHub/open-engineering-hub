import { useState, Suspense, lazy } from "react";
import {
  Bot,
  BookMarked,
  Terminal,
  ListChecks,
  PanelRightClose,
  Target,
  Flag,
  ArrowRight,
  CheckCircle2,
  Circle,
  Zap,
  BarChart2,
  ShieldCheck,
  Loader2,
  type LucideIcon,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useAppStore } from "@/store/app-store";
import { useUserStore } from "@/store/user-store";
import { getCourseById, getActivityById } from "@/lib/content/inference-engineering/course";
import { useRouteContext } from "@/hooks/use-route-context";
import { cn } from "@/lib/utils";
import type { LabActivity } from "@/lib/types/course";

const MentorChat = lazy(() =>
  import("@/components/mentor/mentor-chat").then((m) => ({ default: m.MentorChat })),
);

// ─── Tab definitions by page type ─────────────────────────────────────────────

type ContextTab = { id: string; label: string; icon: LucideIcon };

const LAB_TABS: ContextTab[] = [
  { id: "tasks", label: "Tasks", icon: ListChecks },
  { id: "terminal", label: "Terminal", icon: Terminal },
  { id: "mentor", label: "Mentor", icon: Bot },
];

const READING_TABS: ContextTab[] = [
  { id: "overview", label: "Overview", icon: BookMarked },
  { id: "mentor", label: "Mentor", icon: Bot },
];

const QUIZ_TABS: ContextTab[] = [
  { id: "progress", label: "Progress", icon: BarChart2 },
  { id: "mentor", label: "Mentor", icon: Bot },
];

const PROJECT_TABS: ContextTab[] = [
  { id: "requirements", label: "Requirements", icon: ShieldCheck },
  { id: "mentor", label: "Mentor", icon: Bot },
];

const DEFAULT_TABS: ContextTab[] = [
  { id: "overview", label: "Overview", icon: BookMarked },
  { id: "mentor", label: "Mentor", icon: Bot },
];

// ─── Main Component ───────────────────────────────────────────────────────────

export function ContextPanel() {
  const open = useAppStore((s) => s.contextPanelOpen);
  const toggle = useAppStore((s) => s.toggleContextPanel);
  const routeCtx = useRouteContext();

  const enrollments = useUserStore((s) => s.enrollments);
  const getTotalXP = useUserStore((s) => s.getTotalXP);
  const activityProgress = useUserStore((s) => s.activityProgress);
  const getLabAttempt = useUserStore((s) => s.getLabAttempt);

  const activeEnrollment = enrollments.find((e) => e.status === "active");
  const course = activeEnrollment ? getCourseById(activeEnrollment.courseId) : null;
  const currentChapter = course?.chapters.find(
    (ch) => ch.id === activeEnrollment?.currentChapterId,
  );

  // Resolve current activity from route context or enrollment
  const activityId = routeCtx.activityId ?? activeEnrollment?.currentActivityId;
  const activityLookup = activityId ? getActivityById(activityId) : null;
  const currentActivity = activityLookup?.activity;
  const currentChapterFromRoute = activityLookup?.chapter ?? currentChapter;

  const totalXP = getTotalXP();
  const activitiesDone = activityProgress.filter((p) => p.status === "completed").length;

  // Determine tabs based on current page type
  const actType = routeCtx.activityType;
  const tabs =
    actType === "lab"
      ? LAB_TABS
      : actType === "reading" || actType === "video"
        ? READING_TABS
        : actType === "quiz"
          ? QUIZ_TABS
          : actType === "project"
            ? PROJECT_TABS
            : DEFAULT_TABS;

  const defaultTab = tabs[0]?.id ?? "overview";
  const [active, setActive] = useState(defaultTab);

  // Reset to default when page type changes
  const tabId = active in Object.fromEntries(tabs.map((t) => [t.id, true]))
    ? active
    : defaultTab;

  const labAttempt = activityId ? getLabAttempt(activityId) : undefined;
  const labActivity =
    currentActivity?.type === "lab" ? (currentActivity as LabActivity) : null;

  if (!open) return null;

  return (
    <aside
      aria-label="Context"
      className="hidden h-full shrink-0 flex-col border-l border-border bg-surface lg:flex"
      style={{ width: "var(--shell-context-width)" }}
    >
      {/* ── Compact Header ── */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex size-6 items-center justify-center rounded-full bg-primary/20">
            <Target className="size-3.5 text-primary" />
          </div>
          <span className="text-xs font-semibold text-foreground">
            {actType === "lab"
              ? "Lab Workspace"
              : actType === "project"
                ? "Project Workspace"
                : actType === "quiz"
                  ? "Quiz Dashboard"
                  : "Learning Context"}
          </span>
        </div>
        <button
          type="button"
          onClick={toggle}
          aria-label="Close context panel"
          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground"
        >
          <PanelRightClose className="size-4" />
        </button>
      </div>

      {/* ── Tab bar ── */}
      <div className="flex border-b border-border">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = tabId === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActive(tab.id)}
              className={cn(
                "flex flex-1 flex-col items-center gap-0.5 py-2.5 text-xs transition-colors",
                isActive
                  ? "border-b-2 border-primary text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="size-3.5" />
              <span className="text-[10px]">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ── Tab Content ── */}
      <div className="flex-1 overflow-y-auto">
        {/* Mentor tab — common to all pages */}
        {tabId === "mentor" && (
          <Suspense
            fallback={
              <div className="flex h-32 items-center justify-center">
                <Loader2 className="size-5 animate-spin text-muted-foreground" />
              </div>
            }
          >
            <div className="h-full">
              <MentorChat
                activityId={activityId ?? "general"}
                activityTitle={currentActivity?.title ?? "Open Engineering Hub"}
                {...(labActivity?.tasks[labAttempt?.verifiedTasks.length ?? 0]?.title
                  ? { currentTaskTitle: labActivity.tasks[labAttempt?.verifiedTasks.length ?? 0]!.title }
                  : {})}
                isOpen
                onClose={() => setActive(defaultTab)}
              />
            </div>
          </Suspense>
        )}

        {/* Lab: Tasks tab */}
        {tabId === "tasks" && labActivity && (
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-foreground">Task Progress</p>
              <span className="text-xs text-muted-foreground">
                {labAttempt?.verifiedTasks.length ?? 0}/{labActivity.tasks.length} done
              </span>
            </div>

            {/* Progress bar */}
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-orange-400 transition-[width] duration-500"
                style={{
                  width: `${((labAttempt?.verifiedTasks.length ?? 0) / labActivity.tasks.length) * 100}%`,
                }}
              />
            </div>

            <div className="space-y-2">
              {labActivity.tasks.map((task, i) => {
                const done = labAttempt?.verifiedTasks.includes(task.id);
                return (
                  <div
                    key={task.id}
                    className={cn(
                      "flex items-start gap-2.5 rounded-lg border px-3 py-2.5",
                      done
                        ? "border-orange-400/20 bg-orange-400/5"
                        : "border-border bg-elevated",
                    )}
                  >
                    {done ? (
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-orange-400" />
                    ) : (
                      <div className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border-2 border-border">
                        <span className="text-[10px] font-bold text-muted-foreground">{i + 1}</span>
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className={cn("text-xs font-medium", done ? "text-muted-foreground line-through" : "text-foreground")}>
                        {task.title}
                      </p>
                      {task.concept && (
                        <span className="mt-1 inline-block text-[10px] text-primary/70">
                          {task.concept}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* XP Multiplier status */}
            {labAttempt && (
              <div className="rounded-lg border border-border bg-elevated p-3">
                <p className="text-xs font-semibold text-foreground mb-2">XP Multiplier</p>
                <div className="flex items-center gap-2">
                  <Zap className={cn("size-4", labAttempt.xpMultiplier >= 1 ? "text-primary" : "text-yellow-400")} />
                  <div className="flex-1">
                    <div className="h-1.5 overflow-hidden rounded-full bg-border">
                      <div
                        className={cn(
                          "h-full rounded-full transition-[width]",
                          labAttempt.xpMultiplier >= 1
                            ? "bg-primary"
                            : labAttempt.xpMultiplier >= 0.75
                              ? "bg-yellow-400"
                              : "bg-red-400",
                        )}
                        style={{ width: `${labAttempt.xpMultiplier * 100}%` }}
                      />
                    </div>
                  </div>
                  <span className={cn("text-xs font-mono font-bold", labAttempt.xpMultiplier >= 1 ? "text-primary" : "text-yellow-400")}>
                    ×{labAttempt.xpMultiplier.toFixed(1)}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {labAttempt.hintsUsed === 0
                    ? "No hints used — full XP!"
                    : `${labAttempt.hintsUsed} hints used — XP reduced`}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Lab: Terminal help tab */}
        {tabId === "terminal" && labActivity && (
          <div className="p-4 space-y-3">
            <p className="text-xs font-semibold text-foreground">Environment Reference</p>

            {labActivity.environment && (
              <div className="rounded-lg border border-border bg-elevated p-3 space-y-2">
                {labActivity.environment.runtime && (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-muted-foreground">Runtime:</span>
                    <code className="rounded bg-background px-1.5 py-0.5 font-mono text-primary">
                      {labActivity.environment.runtime}
                    </code>
                  </div>
                )}
                {labActivity.environment.required?.map((dep) => (
                  <div key={dep} className="flex items-center gap-2 text-xs">
                    <CheckCircle2 className="size-3 text-green-400" />
                    <code className="font-mono text-muted-foreground">{dep}</code>
                  </div>
                ))}
              </div>
            )}

            {/* Quick command ref */}
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Quick Reference</p>
              <div className="space-y-1.5">
                {labActivity.tasks.flatMap((t) =>
                  (t.commands ?? []).slice(0, 2).map((cmd, i) => (
                    <div
                      key={`${t.id}-${i}`}
                      className="rounded-md border border-border bg-background px-2.5 py-2"
                    >
                      <p className="mb-0.5 text-[10px] text-muted-foreground/60">{t.title}</p>
                      <pre className="overflow-x-auto font-mono text-xs text-foreground whitespace-pre-wrap break-all">
                        {cmd.replace(/^\$ /, "")}
                      </pre>
                    </div>
                  )),
                )}
              </div>
            </div>
          </div>
        )}

        {/* Project: Requirements tab */}
        {tabId === "requirements" && currentActivity?.type === "project" && (
          <div className="p-4 space-y-3">
            <p className="text-xs font-semibold text-foreground">Project Requirements</p>
            <div className="space-y-2">
              {(currentActivity as any).requirements?.map((req: string, i: number) => (
                <div
                  key={i}
                  className="flex items-start gap-2 rounded-lg border border-border bg-elevated px-3 py-2.5"
                >
                  <div className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border border-green-400/30 bg-green-400/10">
                    <span className="text-[10px] font-bold text-green-400">{i + 1}</span>
                  </div>
                  <p className="text-xs text-foreground leading-relaxed">{req}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reading / Default: Overview tab */}
        {tabId === "overview" && (
          <div className="p-4 space-y-4">
            {/* Current course */}
            {course && (
              <div>
                <p className="mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Current Course
                </p>
                <div className="rounded-xl border border-border bg-elevated p-3">
                  <p className="text-xs font-semibold text-foreground">{course.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{course.tagline}</p>
                </div>
              </div>
            )}

            {/* Chapter objectives */}
            {currentChapterFromRoute?.objectives && (
              <div>
                <p className="mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Chapter Objectives
                </p>
                <div className="space-y-1.5">
                  {currentChapterFromRoute.objectives.map((obj, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs">
                      <Circle className="mt-0.5 size-3 shrink-0 text-muted-foreground/50" />
                      <span className="text-muted-foreground">{obj}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Stats */}
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Your Stats
              </p>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-border bg-elevated p-2.5 text-center">
                  <p className="text-lg font-black text-primary">{totalXP.toLocaleString()}</p>
                  <p className="text-[10px] text-muted-foreground">Total XP</p>
                </div>
                <div className="rounded-lg border border-border bg-elevated p-2.5 text-center">
                  <p className="text-lg font-black text-foreground">{activitiesDone}</p>
                  <p className="text-[10px] text-muted-foreground">Activities</p>
                </div>
              </div>
            </div>

            {/* Continue button */}
            {activeEnrollment && course && (
              <Link
                to="/courses/$courseId/chapter/$chapterId"
                params={{
                  courseId: activeEnrollment.courseId,
                  chapterId: activeEnrollment.currentChapterId,
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Continue Learning
                <ArrowRight className="size-3.5" />
              </Link>
            )}
          </div>
        )}

        {/* Quiz: Progress tab */}
        {tabId === "progress" && (
          <div className="p-4 space-y-3">
            <p className="text-xs font-semibold text-foreground">Quiz Progress</p>
            <div className="rounded-xl border border-border bg-elevated p-4 text-center">
              <p className="text-xs text-muted-foreground">Take the quiz to see your progress</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

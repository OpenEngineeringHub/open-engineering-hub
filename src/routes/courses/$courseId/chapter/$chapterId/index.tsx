import { createFileRoute, Link } from "@tanstack/react-router";
import { getCourseById } from "@/lib/content/inference-engineering/course";
import { useUserStore } from "@/store/user-store";
import { Page } from "@/components/layout/page";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, Clock, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Activity } from "@/lib/types/course";

export const Route = createFileRoute("/courses/$courseId/chapter/$chapterId/")({
  head: ({ params }) => {
    const course = getCourseById(params.courseId);
    const chapter = course?.chapters.find((ch) => ch.id === params.chapterId);
    return {
      meta: [{ title: `${chapter?.title ?? "Chapter"} — Open Engineering Hub` }],
    };
  },
  component: ChapterDashboardPage,
});

const ACTIVITY_TYPE_CONFIG = {
  reading: {
    icon: "📖",
    label: "Read",
    color: "text-blue-400",
    bg: "bg-blue-400/10 border-blue-400/20",
  },
  video: {
    icon: "▶",
    label: "Watch",
    color: "text-purple-400",
    bg: "bg-purple-400/10 border-purple-400/20",
  },
  quiz: {
    icon: "🧠",
    label: "Quiz",
    color: "text-yellow-400",
    bg: "bg-yellow-400/10 border-yellow-400/20",
  },
  lab: {
    icon: "⚡",
    label: "Lab",
    color: "text-orange-400",
    bg: "bg-orange-400/10 border-orange-400/20",
  },
  project: {
    icon: "🏗️",
    label: "Project",
    color: "text-green-400",
    bg: "bg-green-400/10 border-green-400/20",
  },
} satisfies Record<Activity["type"], { icon: string; label: string; color: string; bg: string }>;

function ChapterDashboardPage() {
  const { courseId, chapterId } = Route.useParams();
  const course = getCourseById(courseId);
  const chapter = course?.chapters.find((ch) => ch.id === chapterId);

  const getActivityStatus = useUserStore((s) => s.getActivityStatus);
  const getChapterStatus = useUserStore((s) => s.getChapterStatus);
  const isChapterUnlocked = useUserStore((s) => s.isChapterUnlocked);
  const profile = useUserStore((s) => s.profile);
  const isTester = profile?.username === "hactar";
  const enrollment = useUserStore((s) => s.enrollments.find((e) => e.courseId === courseId));

  // Defer store reads to after hydration
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!course || !chapter) {
    return (
      <Page>
        <p className="text-muted-foreground">Chapter not found.</p>
      </Page>
    );
  }

  // Before hydration: show nothing locked so server/client HTML matches
  const unlocked = mounted ? isChapterUnlocked(chapterId, courseId) : true;
  const chapterStatus = mounted ? getChapterStatus(chapterId) : undefined;
  const isCompleted = chapterStatus?.completed ?? false;

  // Find first incomplete required activity
  const firstIncomplete = chapter.activities.find((a) => {
    if (!mounted) return true; // default: start from first
    const ap = getActivityStatus(a.id);
    return !ap || ap.status !== "completed";
  });

  // Next chapter
  const currentIdx = course.chapters.findIndex((ch) => ch.id === chapterId);
  const nextChapter = course.chapters[currentIdx + 1];

  if (mounted && !unlocked) {
    return (
      <Page measure="doc">
        <Link
          to="/courses/$courseId/path"
          params={{ courseId }}
          className="mb-6 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Course Path
        </Link>
        <div className="flex flex-col items-center py-20 text-center">
          <div className="mb-4 flex size-12 items-center justify-center rounded-full border border-border bg-elevated">
            <Lock className="size-5 text-muted-foreground" strokeWidth={1.75} />
          </div>
          <h2 className="text-base font-semibold text-foreground">Chapter Locked</h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Complete the previous chapter to unlock this one.
          </p>
          <Link
            to="/courses/$courseId/path"
            params={{ courseId }}
            className="mt-6 flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            View Path
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </Page>
    );
  }

  return (
    <Page measure="doc">
      {/* Back */}
      <Link
        to="/courses/$courseId/path"
        params={{ courseId }}
        className="mb-6 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        Course Path
      </Link>

      {/* Chapter header */}
      <div className="mb-8">
        <p className="type-label">Chapter {chapter.order}</p>
        <h1 className="mt-1 text-2xl font-semibold text-foreground">{chapter.title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground leading-relaxed">
          {chapter.summary}
        </p>

        <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Clock className="size-3.5" strokeWidth={1.75} />~{chapter.estimateMinutes} min
          </span>
          <span>
            {
              chapter.activities.filter((a) => getActivityStatus(a.id)?.status === "completed")
                .length
            }
            /{chapter.activities.length} activities done
          </span>
          {isCompleted && (
            <span className="flex items-center gap-1 text-primary">
              <CheckCircle2 className="size-3.5" />
              Completed
            </span>
          )}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_260px]">
        {/* Activities list */}
        <div>
          <h2 className="mb-4 text-sm font-semibold text-foreground">Activities</h2>
          <div className="space-y-3">
            {chapter.activities.map((activity, idx) => {
              const ap = getActivityStatus(activity.id);
              const isDone = ap?.status === "completed";
              const isNext = activity.id === firstIncomplete?.id;
              const config = ACTIVITY_TYPE_CONFIG[activity.type];

              return (
                <Link
                  key={activity.id}
                  to="/courses/$courseId/chapter/$chapterId/activity/$activityId"
                  params={{ courseId, chapterId, activityId: activity.id }}
                  className={cn(
                    "flex items-center gap-4 rounded-xl border p-4 transition-all hover:border-border-strong",
                    isDone
                      ? "border-border bg-elevated/50"
                      : isNext
                        ? "border-primary/30 bg-primary/5"
                        : "border-border bg-elevated",
                  )}
                >
                  {/* Number / check */}
                  <div
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors",
                      isDone
                        ? "border-primary bg-primary/20 text-primary"
                        : isNext
                          ? "border-primary text-primary"
                          : "border-border text-muted-foreground",
                    )}
                  >
                    {isDone ? <CheckCircle2 className="size-4" strokeWidth={2} /> : idx + 1}
                  </div>

                  {/* Type badge + title */}
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <span
                        className={cn(
                          "flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-xs font-medium",
                          config.bg,
                          config.color,
                        )}
                      >
                        {config.icon} {config.label}
                      </span>
                      {activity.estimateMinutes && (
                        <span className="text-xs text-muted-foreground">
                          ~{activity.estimateMinutes} min
                        </span>
                      )}
                    </div>
                    <p
                      className={cn(
                        "text-sm font-medium",
                        isDone ? "text-muted-foreground" : "text-foreground",
                      )}
                    >
                      {activity.title}
                    </p>
                    {activity.xp > 0 && !isDone && (
                      <p className="mt-0.5 text-xs text-muted-foreground">+{activity.xp} XP</p>
                    )}
                    {isDone && ap?.score !== undefined && (
                      <p className="mt-0.5 text-xs text-primary">
                        Score: {Math.round(ap.score * 100)}%
                      </p>
                    )}
                  </div>

                  {/* Arrow */}
                  <ChevronRight
                    className={cn(
                      "size-4 shrink-0 transition-colors",
                      isDone ? "text-muted-foreground" : "text-foreground",
                    )}
                    strokeWidth={1.75}
                  />
                </Link>
              );
            })}
          </div>

          {/* Next chapter */}
          {(isCompleted || isTester) && nextChapter && (
            <div className="mt-6 rounded-xl border border-primary/20 bg-primary/5 p-4">
              <p className="text-xs font-medium text-primary">{isCompleted ? "Chapter Complete! 🎉" : "Tester: Skip to Next Chapter 🧪"}</p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                Next: Chapter {nextChapter.order} — {nextChapter.title}
              </p>
              <Link
                to="/courses/$courseId/chapter/$chapterId"
                params={{ courseId, chapterId: nextChapter.id }}
                className="mt-3 flex w-fit items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Start Next Chapter
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Sidebar: objectives */}
        <div className="lg:sticky lg:top-6">
          <div className="rounded-xl border border-border bg-elevated p-4">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Learning Objectives
            </h3>
            <ul className="space-y-2">
              {chapter.objectives.map((obj) => (
                <li key={obj} className="flex items-start gap-2 text-xs text-muted-foreground">
                  <span className="mt-0.5 size-1 shrink-0 rounded-full bg-primary" />
                  {obj}
                </li>
              ))}
            </ul>
          </div>

          {/* Start CTA if not started */}
          {firstIncomplete && !isCompleted && (
            <Link
              to="/courses/$courseId/chapter/$chapterId/activity/$activityId"
              params={{ courseId, chapterId, activityId: firstIncomplete.id }}
              className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              {chapter.activities[0]?.id === firstIncomplete.id ? "Start Chapter" : "Continue"}
              <ArrowRight className="size-4" />
            </Link>
          )}
        </div>
      </div>
    </Page>
  );
}

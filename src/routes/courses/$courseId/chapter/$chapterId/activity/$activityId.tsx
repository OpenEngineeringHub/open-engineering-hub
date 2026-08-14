import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { getCourseById } from "@/lib/content/inference-engineering/course";
import { useUserStore } from "@/store/user-store";
import { ActivityRenderer } from "@/components/activity/activity-renderer";
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import type { Activity } from "@/lib/types/course";

export const Route = createFileRoute("/courses/$courseId/chapter/$chapterId/activity/$activityId")({
  head: ({ params }) => {
    const course = getCourseById(params.courseId);
    const chapter = course?.chapters.find((ch) => ch.id === params.chapterId);
    const activity = chapter?.activities.find((a) => a.id === params.activityId);
    return {
      meta: [{ title: `${activity?.title ?? "Activity"} — Open Engineering Hub` }],
    };
  },
  component: ActivityPage,
});

const ACTIVITY_ICONS: Record<Activity["type"], string> = {
  reading: "📖",
  video: "▶",
  quiz: "🧠",
  lab: "⚡",
  project: "🏗️",
};

function ActivityPage() {
  const { courseId, chapterId, activityId } = Route.useParams();
  const navigate = useNavigate();

  const course = getCourseById(courseId);
  const chapter = course?.chapters.find((ch) => ch.id === chapterId);
  const activity = chapter?.activities.find((a) => a.id === activityId);

  const getActivityStatus = useUserStore((s) => s.getActivityStatus);
  const checkAndCompleteChapter = useUserStore((s) => s.checkAndCompleteChapter);
  const xpEvents = useUserStore((s) => s.xpEvents);
  const userAchievements = useUserStore((s) => s.userAchievements);

  // Toast state for XP/achievement notifications
  const [toasts, setToasts] = useState<
    Array<{ id: string; message: string; type: "xp" | "achievement" }>
  >([]);
  const [prevXpCount, setPrevXpCount] = useState(xpEvents.length);
  const [prevAchievementCount, setPrevAchievementCount] = useState(userAchievements.length);

  // Watch for new XP events and achievements to show toasts
  useEffect(() => {
    if (xpEvents.length > prevXpCount) {
      const newEvents = xpEvents.slice(prevXpCount);
      newEvents.forEach((ev) => {
        if (ev.xp > 0) {
          addToast(`+${ev.xp} XP — ${ev.label}`, "xp");
        }
      });
      setPrevXpCount(xpEvents.length);
    }
  }, [xpEvents]);

  useEffect(() => {
    if (userAchievements.length > prevAchievementCount) {
      const newAchievements = userAchievements.slice(prevAchievementCount);
      newAchievements.forEach((ua) => {
        addToast(`🏆 Achievement: ${ua.achievementId.replace(/_/g, " ")}`, "achievement");
      });
      setPrevAchievementCount(userAchievements.length);
    }
  }, [userAchievements]);

  function addToast(message: string, type: "xp" | "achievement") {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }

  if (!course || !chapter || !activity) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Activity not found.</p>
      </div>
    );
  }

  const currentIdx = chapter.activities.findIndex((a) => a.id === activityId);
  const prevActivity = chapter.activities[currentIdx - 1];
  const nextActivity = chapter.activities[currentIdx + 1];

  // Next chapter for cross-chapter navigation
  const currentChapterIdx = course.chapters.findIndex((ch) => ch.id === chapterId);
  const nextChapter = course.chapters[currentChapterIdx + 1];

  function handleActivityComplete() {
    // Check if chapter is now complete
    const allActivityIds = chapter!.activities.map((a) => a.id);
    const nextChapterId = nextChapter?.id;
    const nextActivityId = nextChapter?.activities[0]?.id;

    const xpEvent = checkAndCompleteChapter({
      chapterId,
      courseId,
      allActivityIds,
      ...(nextChapter ? { nextChapterId: nextChapter.id } : {}),
      ...(nextChapter?.activities[0] ? { nextActivityId: nextChapter.activities[0].id } : {}),
    });

    if (xpEvent) {
      addToast(`+${xpEvent.xp} XP — Chapter completed! 🎉`, "xp");
    }

    // Navigate to next activity or chapter dashboard
    if (nextActivity) {
      void navigate({
        to: "/courses/$courseId/chapter/$chapterId/activity/$activityId",
        params: { courseId, chapterId, activityId: nextActivity.id },
      });
    } else {
      // Chapter done — go to chapter dashboard
      void navigate({
        to: "/courses/$courseId/chapter/$chapterId",
        params: { courseId, chapterId },
      });
    }
  }

  const ap = getActivityStatus(activityId);
  const isDone = ap?.status === "completed";

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      {/* Top bar */}
      <div className="flex h-12 shrink-0 items-center gap-3 border-b border-border px-4">
        {/* Back to chapter */}
        <Link
          to="/courses/$courseId/chapter/$chapterId"
          params={{ courseId, chapterId }}
          className="flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronLeft className="size-3.5" />
          <span className="hidden sm:inline">{chapter.title}</span>
          <span className="sm:hidden">Back</span>
        </Link>

        <span className="text-border">/</span>

        {/* Activity breadcrumb */}
        <span className="truncate text-xs text-foreground">
          {ACTIVITY_ICONS[activity.type]} {activity.title}
        </span>

        {/* Right: activity nav */}
        <div className="ml-auto flex items-center gap-2">
          {/* Activity progress dots */}
          <div className="hidden items-center gap-1 sm:flex">
            {chapter.activities.map((a, i) => {
              const aStatus = getActivityStatus(a.id);
              const done = aStatus?.status === "completed";
              return (
                <Link
                  key={a.id}
                  to="/courses/$courseId/chapter/$chapterId/activity/$activityId"
                  params={{ courseId, chapterId, activityId: a.id }}
                  title={a.title}
                  className={cn(
                    "size-2 rounded-full transition-colors",
                    a.id === activityId
                      ? "bg-primary"
                      : done
                        ? "bg-primary/40"
                        : "bg-border hover:bg-border-strong",
                  )}
                />
              );
            })}
          </div>

          {/* Prev / Next */}
          {prevActivity && (
            <Link
              to="/courses/$courseId/chapter/$chapterId/activity/$activityId"
              params={{ courseId, chapterId, activityId: prevActivity.id }}
              className="flex size-7 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:text-foreground"
              title="Previous activity"
            >
              <ChevronLeft className="size-4" />
            </Link>
          )}
          {nextActivity ? (
            <Link
              to="/courses/$courseId/chapter/$chapterId/activity/$activityId"
              params={{ courseId, chapterId, activityId: nextActivity.id }}
              className="flex h-7 items-center gap-1.5 rounded-md border border-border px-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
              title="Next activity"
            >
              Next
              <ChevronRight className="size-3.5" />
            </Link>
          ) : (
            <Link
              to="/courses/$courseId/chapter/$chapterId"
              params={{ courseId, chapterId }}
              className="flex h-7 items-center gap-1.5 rounded-md border border-border px-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              Chapter
              <ChevronRight className="size-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto px-4 py-8 sm:px-8 lg:px-16">
        <ActivityRenderer
          activity={activity}
          courseId={courseId}
          chapterId={chapterId}
          onComplete={handleActivityComplete}
        />
      </main>

      {/* XP / Achievement toasts */}
      <div className="pointer-events-none fixed bottom-6 right-6 flex flex-col gap-2 z-50">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              "flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold shadow-xl",
              "animate-in slide-in-from-right-4 duration-300",
              toast.type === "xp"
                ? "border-primary/30 bg-elevated text-foreground"
                : "border-yellow-400/30 bg-yellow-400/10 text-yellow-300",
            )}
          >
            {toast.type === "xp" ? (
              <Zap className="size-4 text-primary" strokeWidth={2} />
            ) : (
              <span>🏆</span>
            )}
            {toast.message}
          </div>
        ))}
      </div>
    </div>
  );
}

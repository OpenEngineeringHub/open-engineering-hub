import { createFileRoute, Link } from "@tanstack/react-router";
import { getCourseById } from "@/lib/content/inference-engineering/course";
import { useUserStore } from "@/store/user-store";
import { Page } from "@/components/layout/page";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  FlaskConical,
  Lock,
  PlayCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Activity } from "@/lib/types/course";

export const Route = createFileRoute("/courses/$courseId/path")({
  head: ({ params }) => {
    const course = getCourseById(params.courseId);
    return {
      meta: [{ title: `${course?.title ?? "Course"} Path — Open Engineering Hub` }],
    };
  },
  component: CoursePathPage,
});

const ACTIVITY_ICONS: Record<Activity["type"], React.ReactNode> = {
  reading: <span className="text-xs">📖</span>,
  video: <span className="text-xs">▶</span>,
  quiz: <span className="text-xs">🧠</span>,
  lab: <span className="text-xs">⚡</span>,
  project: <span className="text-xs">🏗️</span>,
};

function CoursePathPage() {
  const { courseId } = Route.useParams();
  const course = getCourseById(courseId);
  const getEnrollment = useUserStore((s) => s.getEnrollment);
  const getCourseStatus = useUserStore((s) => s.getCourseStatus);
  const getChapterStatus = useUserStore((s) => s.getChapterStatus);
  const getActivityStatus = useUserStore((s) => s.getActivityStatus);
  const isChapterUnlocked = useUserStore((s) => s.isChapterUnlocked);

  // Defer localStorage reads to avoid hydration mismatch
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!course) {
    return (
      <Page>
        <p className="text-muted-foreground">Course not found.</p>
      </Page>
    );
  }

  const enrollment = mounted ? getEnrollment(courseId) : undefined;
  const courseStatus = mounted ? getCourseStatus(courseId) : undefined;

  if (mounted && !enrollment) {
    return (
      <Page measure="doc">
        <div className="py-20 text-center">
          <p className="text-muted-foreground">You're not enrolled in this course.</p>
          <Link
            to="/courses/$courseId"
            params={{ courseId }}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            View Course
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </Page>
    );
  }

  const progress = courseStatus?.completionPercent ?? 0;
  const completedChapters = courseStatus?.completedChapters.length ?? 0;

  return (
    <Page measure="doc">
      {/* Back */}
      <Link
        to="/courses/$courseId"
        params={{ courseId }}
        className="mb-6 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        {course.title}
      </Link>

      {/* Header */}
      <div className="mb-8">
        <p className="type-label">Course Path</p>
        <h1 className="mt-1 text-2xl font-semibold text-foreground">{course.title}</h1>

        <div className="mt-4 max-w-sm">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">
              {completedChapters} / {course.chapters.length} chapters complete
            </span>
            <span className="font-mono text-foreground">{progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Path Sections + Chapters */}
      <div className="space-y-8">
        {course.pathSections.map((section) => {
          const sectionChapters = course.chapters.filter((ch) =>
            section.chapterIds.includes(ch.id),
          );

          if (sectionChapters.length === 0 && section.chapterIds.length === 0) {
            // Coming soon section
            return (
              <div
                key={section.id}
                className="rounded-xl border border-dashed border-border p-4 opacity-50"
              >
                <div className="flex items-center gap-2.5">
                  <Lock className="size-4 text-muted-foreground" strokeWidth={1.75} />
                  <span className="text-sm font-medium text-muted-foreground">{section.title}</span>
                  <span className="ml-auto rounded-md border border-border px-1.5 py-0.5 text-xs text-muted-foreground">
                    Coming soon
                  </span>
                </div>
              </div>
            );
          }

          return (
            <div key={section.id}>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {section.title}
              </h2>
              <div className="space-y-3">
                {sectionChapters.map((chapter, idx) => {
                  const unlocked = isChapterUnlocked(chapter.id, courseId);
                  const chapterStatus = getChapterStatus(chapter.id);
                  const isCompleted = chapterStatus?.completed ?? false;
                  const isCurrent = enrollment?.currentChapterId === chapter.id;

                  // Count completed activities
                  const completedActivities = chapter.activities.filter((a) => {
                    const ap = getActivityStatus(a.id);
                    return ap?.status === "completed";
                  }).length;

                  return (
                    <div
                      key={chapter.id}
                      className={cn(
                        "rounded-xl border transition-colors",
                        unlocked
                          ? "border-border bg-elevated"
                          : "border-dashed border-border opacity-60",
                        isCurrent && !isCompleted && "border-primary/30 bg-primary/5",
                        isCompleted && "border-border",
                      )}
                    >
                      {/* Chapter header */}
                      <div className="flex items-center gap-4 p-4">
                        {/* Status indicator */}
                        <div
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold",
                            isCompleted
                              ? "border-primary bg-primary/20 text-primary"
                              : isCurrent && unlocked
                                ? "border-primary text-primary"
                                : unlocked
                                  ? "border-border text-muted-foreground"
                                  : "border-border text-muted-foreground",
                          )}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="size-4" strokeWidth={2} />
                          ) : !unlocked ? (
                            <Lock className="size-3.5" strokeWidth={2} />
                          ) : (
                            chapter.order
                          )}
                        </div>

                        {/* Info */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-foreground truncate">
                              {chapter.title}
                            </p>
                            {isCurrent && !isCompleted && unlocked && (
                              <span className="shrink-0 rounded-md border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-xs font-medium text-primary">
                                Current
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground truncate">
                            {chapter.summary}
                          </p>
                          <div className="mt-1.5 flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="size-3" />
                              {chapter.estimateMinutes} min
                            </span>
                            <span>
                              {completedActivities}/{chapter.activities.length} activities
                            </span>
                          </div>
                        </div>

                        {/* CTA */}
                        {unlocked && (
                          <Link
                            to="/courses/$courseId/chapter/$chapterId"
                            params={{ courseId, chapterId: chapter.id }}
                            className={cn(
                              "shrink-0 flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                              isCompleted
                                ? "border border-border text-muted-foreground hover:text-foreground"
                                : "bg-primary text-primary-foreground hover:bg-primary/90",
                            )}
                          >
                            {isCompleted ? "Review" : isCurrent ? "Continue" : "Start"}
                            <ChevronRight className="size-3.5" />
                          </Link>
                        )}
                      </div>

                      {/* Activities preview (if unlocked) */}
                      {unlocked && (
                        <div className="border-t border-border px-4 py-3">
                          <div className="flex flex-wrap gap-2">
                            {chapter.activities.map((activity) => {
                              const ap = getActivityStatus(activity.id);
                              const done = ap?.status === "completed";
                              return (
                                <span
                                  key={activity.id}
                                  className={cn(
                                    "flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs",
                                    done
                                      ? "border-primary/30 bg-primary/10 text-primary"
                                      : "border-border text-muted-foreground",
                                  )}
                                >
                                  {ACTIVITY_ICONS[activity.type]}
                                  {activity.title}
                                  {done && <CheckCircle2 className="size-2.5" strokeWidth={2.5} />}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </Page>
  );
}

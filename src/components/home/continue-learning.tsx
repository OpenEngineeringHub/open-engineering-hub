import { Link } from "@tanstack/react-router";
import { useUserStore } from "@/store/user-store";
import { getCourseById } from "@/lib/content/inference-engineering/course";
import { ArrowRight, BookOpen, CheckCircle2, Flame } from "lucide-react";

export function ContinueLearning() {
  const enrollments = useUserStore((s) => s.enrollments);
  const getCourseStatus = useUserStore((s) => s.getCourseStatus);

  const activeEnrollments = enrollments.filter((e) => e.status === "active");

  if (activeEnrollments.length === 0) return null;

  return (
    <div className="space-y-3">
      {activeEnrollments.map((enrollment) => {
        const course = getCourseById(enrollment.courseId);
        if (!course) return null;

        const courseStatus = getCourseStatus(enrollment.courseId);
        const progress = courseStatus?.completionPercent ?? 0;
        const completedChapters = courseStatus?.completedChapters.length ?? 0;
        const totalChapters = course.chapters.length;

        // Find current chapter
        const currentChapter = course.chapters.find((ch) => ch.id === enrollment.currentChapterId);
        // Find current activity
        const currentActivity = currentChapter?.activities.find(
          (a) => a.id === enrollment.currentActivityId,
        );

        return (
          <div
            key={enrollment.id}
            className="relative overflow-hidden rounded-xl border border-primary/20 bg-gradient-to-br from-primary/5 via-primary/[0.03] to-transparent p-5"
          >
            {/* Subtle glow */}
            <div className="pointer-events-none absolute -right-8 -top-8 size-32 rounded-full bg-primary/10 blur-3xl" />

            <div className="relative">
              {/* Course name + streak */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Flame className="size-4 text-primary" strokeWidth={1.75} />
                  <span className="text-xs font-medium text-primary">{course.title}</span>
                </div>
                {progress > 0 && (
                  <span className="rounded-md border border-border bg-elevated/80 px-2 py-0.5 font-mono text-xs text-muted-foreground">
                    {progress}% complete
                  </span>
                )}
              </div>

              {/* Chapter info */}
              <div className="mt-3">
                <p className="text-sm font-medium text-muted-foreground">
                  {currentChapter
                    ? `Chapter ${currentChapter.order}: ${currentChapter.title}`
                    : "Getting started"}
                </p>
                {currentActivity && (
                  <p className="mt-0.5 text-base font-semibold text-foreground">
                    {currentActivity.title}
                  </p>
                )}
              </div>

              {/* Progress bar */}
              <div className="mt-4">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-primary transition-[width] duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CheckCircle2 className="size-3 text-primary" />
                  {completedChapters} / {totalChapters} chapters complete
                </div>
              </div>

              {/* CTA */}
              <div className="mt-4 flex items-center gap-3">
                <Link
                  to="/courses/$courseId/chapter/$chapterId"
                  params={{
                    courseId: enrollment.courseId,
                    chapterId: enrollment.currentChapterId,
                  }}
                  className="flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Continue
                  <ArrowRight className="size-3.5" />
                </Link>
                <Link
                  to="/courses/$courseId/path"
                  params={{ courseId: enrollment.courseId }}
                  className="flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  <BookOpen className="size-3.5" />
                  View Path
                </Link>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

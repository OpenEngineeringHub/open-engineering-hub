import { Link } from "@tanstack/react-router";
import { useUserStore } from "@/store/user-store";
import { allCourses } from "@/lib/content/inference-engineering/course";
import { ArrowRight, BookOpen, Clock, GraduationCap, Lock, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export function CourseCatalog() {
  const getEnrollment = useUserStore((s) => s.getEnrollment);
  const getCourseStatus = useUserStore((s) => s.getCourseStatus);

  return (
    <div className="space-y-4">
      {allCourses.map((course) => {
        const enrollment = getEnrollment(course.id);
        const courseStatus = getCourseStatus(course.id);
        const isEnrolled = !!enrollment;
        const progress = courseStatus?.completionPercent ?? 0;
        const totalChapters = course.chapters.length;
        const completedChapters = courseStatus?.completedChapters.length ?? 0;

        return (
          <div
            key={course.id}
            className="group rounded-xl border border-border bg-elevated p-6 transition-colors hover:border-border-strong"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-mono font-medium text-primary">
                    {course.difficultyRange}
                  </span>
                  {course.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-border px-2 py-0.5 text-xs text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                  {isEnrolled && (
                    <span className="flex items-center gap-1 rounded-md border border-green-500/30 bg-green-500/10 px-2 py-0.5 text-xs font-medium text-green-400">
                      <Zap className="size-3" />
                      Enrolled
                    </span>
                  )}
                </div>
                <h3 className="mt-2 text-lg font-semibold text-foreground">{course.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                  {course.tagline}
                </p>
              </div>
            </div>

            {/* Stats */}
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <BookOpen className="size-3.5" strokeWidth={1.75} />
                {totalChapters} Chapters
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="size-3.5" strokeWidth={1.75} />~{course.estimateHours} hours
              </span>
              <span className="flex items-center gap-1.5">
                <GraduationCap className="size-3.5" strokeWidth={1.75} />
                {course.difficulty}
              </span>
            </div>

            {/* Progress bar (if enrolled) */}
            {isEnrolled && (
              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {completedChapters} / {totalChapters} chapters
                  </span>
                  <span className="font-mono text-foreground">{progress}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-primary transition-[width] duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* What you'll build */}
            {!isEnrolled && (
              <div className="mt-4">
                <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  What you'll build
                </p>
                <ul className="flex flex-wrap gap-2">
                  {course.whatYoullBuild.slice(0, 3).map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-1.5 text-xs text-muted-foreground"
                    >
                      <span className="size-1 shrink-0 rounded-full bg-primary" />
                      {item}
                    </li>
                  ))}
                  {course.whatYoullBuild.length > 3 && (
                    <li className="text-xs text-muted-foreground">
                      +{course.whatYoullBuild.length - 3} more
                    </li>
                  )}
                </ul>
              </div>
            )}

            {/* CTA */}
            <div className="mt-5 flex gap-3">
              {isEnrolled ? (
                <Link
                  to="/courses/$courseId/path"
                  params={{ courseId: course.id }}
                  className="flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Continue
                  <ArrowRight className="size-3.5" />
                </Link>
              ) : (
                <Link
                  to="/courses/$courseId"
                  params={{ courseId: course.id }}
                  className="flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  View Course
                  <ArrowRight className="size-3.5" />
                </Link>
              )}
              <Link
                to="/courses/$courseId"
                params={{ courseId: course.id }}
                className="flex h-9 items-center gap-2 rounded-lg border border-border px-4 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                View Path
              </Link>
            </div>
          </div>
        );
      })}

      {/* Coming soon placeholder */}
      <div className="rounded-xl border border-dashed border-border p-6 opacity-60">
        <div className="flex items-center gap-3">
          <Lock className="size-4 text-muted-foreground" strokeWidth={1.75} />
          <div>
            <p className="text-sm font-semibold text-muted-foreground">More courses coming soon</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              CUDA Development, Distributed Systems, AI Security, Compilers...
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

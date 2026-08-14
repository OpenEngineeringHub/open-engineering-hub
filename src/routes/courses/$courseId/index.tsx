import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { getCourseById } from "@/lib/content/inference-engineering/course";
import { useUserStore } from "@/store/user-store";
import { Page } from "@/components/layout/page";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FlaskConical,
  Lock,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/courses/$courseId/")({
  head: ({ params }) => {
    const course = getCourseById(params.courseId);
    return {
      meta: [
        { title: `${course?.title ?? "Course"} — Open Engineering Hub` },
        {
          name: "description",
          content: course?.description ?? "",
        },
      ],
    };
  },
  component: CourseDetailPage,
});

function CourseDetailPage() {
  const { courseId } = Route.useParams();
  const navigate = useNavigate();
  const course = getCourseById(courseId);
  const getEnrollment = useUserStore((s) => s.getEnrollment);
  const enrollInCourse = useUserStore((s) => s.enrollInCourse);
  const getCourseStatus = useUserStore((s) => s.getCourseStatus);

  // Defer store reads to after hydration — localStorage state doesn't exist
  // on the server so reading it immediately causes a hydration mismatch.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const enrollment = mounted ? getEnrollment(courseId) : undefined;
  const courseStatus = mounted ? getCourseStatus(courseId) : undefined;

  if (!course) {
    return (
      <Page>
        <div className="py-20 text-center">
          <p className="text-muted-foreground">Course not found.</p>
          <Link to="/courses" className="mt-4 inline-flex text-sm text-primary hover:underline">
            ← Back to courses
          </Link>
        </div>
      </Page>
    );
  }

  const isEnrolled = !!enrollment;
  const progress = courseStatus?.completionPercent ?? 0;
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const firstChapter = course!.chapters[0]!;
  const firstActivity = firstChapter.activities[0]!;

  function handleEnroll() {
    enrollInCourse(course!.id, firstChapter.id, firstActivity.id);
    void navigate({
      to: "/courses/$courseId/path",
      params: { courseId: course!.id },
    });
  }

  return (
    <Page measure="doc">
      {/* Back */}
      <Link
        to="/courses"
        activeProps={{}}
        inactiveProps={{}}
        className="mb-6 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        All courses
      </Link>

      {/* Hero */}
      <div className="mb-8">
        <div className="mb-3 flex flex-wrap items-center gap-2">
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
        <h1 className="text-3xl font-bold text-foreground">{course.title}</h1>
        <p className="mt-2 max-w-2xl text-base text-muted-foreground leading-relaxed">
          {course.description}
        </p>

        {/* Stats */}
        <div className="mt-4 flex flex-wrap items-center gap-5 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <BookOpen className="size-4" strokeWidth={1.75} />
            {course.chapters.length} Chapters
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="size-4" strokeWidth={1.75} />~{course.estimateHours} hours
          </span>
          <span className="flex items-center gap-1.5">
            <FlaskConical className="size-4" strokeWidth={1.75} />
            {
              course.chapters.filter((ch) => ch.activities.some((a) => a.type === "lab")).length
            }{" "}
            Labs
          </span>
        </div>

        {/* Progress if enrolled */}
        {isEnrolled && (
          <div className="mt-4 max-w-sm">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{progress}% complete</span>
              <span className="text-muted-foreground">
                {courseStatus?.completedChapters.length ?? 0} / {course.chapters.length} chapters
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* Left: What you'll build + Path */}
        <div className="space-y-8">
          {/* What you'll build */}
          <section>
            <h2 className="mb-4 text-base font-semibold text-foreground">What you'll build</h2>
            <ul className="space-y-2">
              {course.whatYoullBuild.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm">
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-primary"
                    strokeWidth={1.75}
                  />
                  <span className="text-foreground">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Path overview */}
          <section>
            <h2 className="mb-4 text-base font-semibold text-foreground">Course Path</h2>
            <div className="space-y-2">
              {course.pathSections.map((section, idx) => {
                const hasContent = section.chapterIds.length > 0;
                const chapters = course.chapters.filter((ch) => section.chapterIds.includes(ch.id));

                return (
                  <div
                    key={section.id}
                    className={cn(
                      "rounded-lg border p-4 transition-colors",
                      hasContent
                        ? "border-border bg-elevated"
                        : "border-dashed border-border opacity-50",
                    )}
                  >
                    <div className="flex items-center gap-3">
                      {!hasContent && (
                        <Lock
                          className="size-3.5 shrink-0 text-muted-foreground"
                          strokeWidth={1.75}
                        />
                      )}
                      <span className="text-sm font-medium text-foreground">{section.title}</span>
                      {!hasContent && (
                        <span className="ml-auto rounded-md border border-border px-1.5 py-0.5 text-xs text-muted-foreground">
                          Coming soon
                        </span>
                      )}
                    </div>
                    {chapters.length > 0 && (
                      <ul className="mt-2 space-y-1.5 pl-3">
                        {chapters.map((ch) => (
                          <li
                            key={ch.id}
                            className="flex items-center gap-2 text-xs text-muted-foreground"
                          >
                            <span className="size-1 rounded-full bg-muted-foreground" />
                            {ch.title}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: CTA card */}
        <div className="lg:sticky lg:top-6">
          <div className="rounded-xl border border-border bg-elevated p-5">
            {isEnrolled ? (
              <>
                <p className="text-sm font-medium text-foreground">You're enrolled!</p>
                <p className="mt-1 text-xs text-muted-foreground">Pick up where you left off.</p>
                <Link
                  to="/courses/$courseId/path"
                  params={{ courseId }}
                  className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Continue Learning
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  to="/courses/$courseId/path"
                  params={{ courseId }}
                  className="mt-2 flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-border text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  View Full Path
                </Link>
              </>
            ) : (
              <>
                <p className="text-sm font-medium text-foreground">Ready to start?</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Free forever. No account required. Your progress is saved locally.
                </p>
                <div className="mt-4 space-y-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="size-3.5 text-primary" />
                    <span>{course.chapters.length} chapters</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="size-3.5 text-primary" />
                    <span>~{course.estimateHours} hours of content</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="size-3.5 text-primary" />
                    <span>Labs, projects, and quizzes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="size-3.5 text-primary" />
                    <span>XP, achievements, and certificates</span>
                  </div>
                </div>
                <button
                  type="button"
                  id="enroll-button"
                  onClick={handleEnroll}
                  className="mt-5 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 active:scale-[0.99]"
                >
                  <Zap className="size-4" />
                  Enroll Free
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </Page>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useUserStore, ACHIEVEMENT_DEFINITIONS, xpToNextLevel } from "@/store/user-store";
import { getCourseById } from "@/lib/content/inference-engineering/course";
import { Page } from "@/components/layout/page";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  FlaskConical,
  GraduationCap,
  Lock,
  Star,
  Zap,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "Progress — Open Engineering Hub" },
      {
        name: "description",
        content:
          "Your engineering progress — XP, achievements, course completion, and activity stats.",
      },
    ],
  }),
  component: ProgressPage,
});

function ProgressPage() {
  const profile = useUserStore((s) => s.profile);
  const getTotalXP = useUserStore((s) => s.getTotalXP);
  const getLevel = useUserStore((s) => s.getLevel);
  const enrollments = useUserStore((s) => s.enrollments);
  const getCourseStatus = useUserStore((s) => s.getCourseStatus);
  const activityProgress = useUserStore((s) => s.activityProgress);
  const chapterProgress = useUserStore((s) => s.chapterProgress);
  const userAchievements = useUserStore((s) => s.userAchievements);
  const xpEvents = useUserStore((s) => s.xpEvents);
  const projectSubmissions = useUserStore((s) => s.projectSubmissions);
  const labAttempts = useUserStore((s) => s.labAttempts);

  const totalXP = getTotalXP();
  const level = getLevel();
  const { current: levelStart, next: levelEnd } = xpToNextLevel(totalXP);
  const levelProgress =
    levelEnd > levelStart ? ((totalXP - levelStart) / (levelEnd - levelStart)) * 100 : 100;

  // Stats
  const activitiesCompleted = activityProgress.filter((p) => p.status === "completed").length;
  const quizzesPassed = activityProgress.filter(
    (p) => p.type === "quiz" && p.status === "completed",
  ).length;
  const labsCompleted = activityProgress.filter(
    (p) => p.type === "lab" && p.status === "completed",
  ).length;
  const projectsSubmitted = projectSubmissions.length;
  const chaptersCompleted = chapterProgress.filter((p) => p.completed).length;

  const allAchievements = Object.values(ACHIEVEMENT_DEFINITIONS);
  const unlockedIds = new Set(userAchievements.map((a) => a.achievementId));

  if (!profile) {
    return (
      <Page>
        <div className="py-20 text-center">
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </Page>
    );
  }

  return (
    <Page measure="doc">
      <header className="mb-8">
        <p className="type-label">Your Progress</p>
        <h1 className="mt-1 text-2xl font-semibold text-foreground">{profile.name}</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">@{profile.username}</p>
      </header>

      {/* Empty state if no activity */}
      {activitiesCompleted === 0 && (
        <div className="mb-8 rounded-xl border border-dashed border-border p-8 text-center">
          <GraduationCap className="mx-auto mb-3 size-8 text-muted-foreground" strokeWidth={1.5} />
          <p className="text-sm font-medium text-foreground">No activity yet</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Complete your first activity to start tracking progress.
          </p>
          <Link
            to="/courses"
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Explore Courses
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      )}

      <div className="space-y-8">
        {/* Level + XP */}
        <section className="rounded-xl border border-border bg-elevated p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Engineering Level
              </p>
              <p className="mt-1 text-4xl font-bold text-foreground">{level}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Total XP
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-primary">
                {totalXP.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Level progress bar */}
          <div className="mt-5">
            <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
              <span>Level {level}</span>
              <span>
                {totalXP} / {levelEnd} XP
              </span>
              <span>Level {level + 1}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-700"
                style={{ width: `${levelProgress}%` }}
              />
            </div>
          </div>
        </section>

        {/* Stats grid */}
        <section>
          <h2 className="type-label mb-4">Activity Summary</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {[
              {
                icon: CheckCircle2,
                label: "Activities",
                value: activitiesCompleted,
                color: "text-primary",
              },
              {
                icon: BookOpen,
                label: "Chapters",
                value: chaptersCompleted,
                color: "text-blue-400",
              },
              { icon: Star, label: "Quizzes", value: quizzesPassed, color: "text-yellow-400" },
              { icon: FlaskConical, label: "Labs", value: labsCompleted, color: "text-orange-400" },
              {
                icon: GraduationCap,
                label: "Projects",
                value: projectsSubmitted,
                color: "text-green-400",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-border bg-elevated p-4 text-center"
              >
                <stat.icon className={cn("mx-auto mb-2 size-5", stat.color)} strokeWidth={1.75} />
                <p className="font-mono text-xl font-bold text-foreground">{stat.value}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Course Progress */}
        {enrollments.length > 0 && (
          <section>
            <h2 className="type-label mb-4">Course Progress</h2>
            <div className="space-y-3">
              {enrollments.map((enrollment) => {
                const course = getCourseById(enrollment.courseId);
                if (!course) return null;
                const courseStatus = getCourseStatus(enrollment.courseId);
                const progress = courseStatus?.completionPercent ?? 0;
                const completedChapters = courseStatus?.completedChapters.length ?? 0;

                return (
                  <div
                    key={enrollment.id}
                    className="rounded-xl border border-border bg-elevated p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {course.title}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {completedChapters} / {course.chapters.length} chapters
                        </p>
                      </div>
                      <Link
                        to="/courses/$courseId/path"
                        params={{ courseId: enrollment.courseId }}
                        className="shrink-0 flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        View Path
                        <ArrowRight className="size-3" />
                      </Link>
                    </div>
                    <div className="mt-3">
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">{progress}% complete</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-border">
                        <div
                          className="h-full rounded-full bg-primary transition-[width] duration-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Achievements */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="type-label">Achievements</h2>
            <span className="text-xs text-muted-foreground">
              {userAchievements.length} / {allAchievements.length} unlocked
            </span>
          </div>

          {userAchievements.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-6 text-center">
              <Award className="mx-auto mb-2 size-6 text-muted-foreground" strokeWidth={1.5} />
              <p className="text-sm text-muted-foreground">No achievements yet.</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Complete your first activity to earn one.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {allAchievements.map((achievement) => {
                const unlocked = unlockedIds.has(achievement.id);
                const ua = userAchievements.find((a) => a.achievementId === achievement.id);
                return (
                  <div
                    key={achievement.id}
                    className={cn(
                      "flex items-start gap-3 rounded-xl border p-4 transition-colors",
                      unlocked
                        ? "border-primary/20 bg-primary/5"
                        : "border-border bg-elevated opacity-50",
                    )}
                  >
                    <div
                      className={cn(
                        "flex size-10 shrink-0 items-center justify-center rounded-xl border text-xl",
                        unlocked
                          ? "border-primary/30 bg-primary/10"
                          : "border-border bg-background",
                      )}
                    >
                      {unlocked ? (
                        achievement.icon
                      ) : (
                        <Lock className="size-4 text-muted-foreground" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p
                          className={cn(
                            "text-sm font-semibold",
                            unlocked ? "text-foreground" : "text-muted-foreground",
                          )}
                        >
                          {achievement.title}
                        </p>
                        <span className="rounded-md border border-border px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
                          +{achievement.xpReward} XP
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {achievement.description}
                      </p>
                      {unlocked && ua && (
                        <p className="mt-1 text-xs text-primary">
                          Unlocked {new Date(ua.unlockedAt).toLocaleDateString()}
                        </p>
                      )}
                      {!unlocked && (
                        <p className="mt-1 text-xs text-muted-foreground italic">
                          {achievement.condition}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Recent XP events */}
        {xpEvents.length > 0 && (
          <section>
            <h2 className="type-label mb-4">Recent XP History</h2>
            <div className="rounded-xl border border-border bg-elevated divide-y divide-border overflow-hidden">
              {[...xpEvents]
                .reverse()
                .slice(0, 10)
                .map((event) => (
                  <div key={event.id} className="flex items-center justify-between px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <Zap className="size-3.5 text-primary" strokeWidth={1.75} />
                      <span className="text-xs text-foreground">{event.label}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold text-primary">
                        +{event.xp}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(event.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* Certificates */}
        <section>
          <h2 className="type-label mb-4">Certificates</h2>
          <div className="rounded-xl border border-dashed border-border p-6 text-center">
            <GraduationCap
              className="mx-auto mb-2 size-6 text-muted-foreground"
              strokeWidth={1.5}
            />
            <p className="text-sm text-muted-foreground">No certificates yet.</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Complete a course to earn your first certificate.
            </p>
          </div>
        </section>
      </div>
    </Page>
  );
}

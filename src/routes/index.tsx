import { createFileRoute } from "@tanstack/react-router";
import { useUserStore, ACHIEVEMENT_DEFINITIONS } from "@/store/user-store";
import { ContinueLearning } from "@/components/home/continue-learning";
import { CourseCatalog } from "@/components/home/course-catalog";
import { Page } from "@/components/layout/page";
import { Award, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Home — Open Engineering Hub" },
      {
        name: "description",
        content:
          "Build real engineering skills. Enroll in Inference Engineering, Systems, CUDA and more.",
      },
      { property: "og:title", content: "Open Engineering Hub" },
      {
        property: "og:description",
        content: "Master engineering by building real systems.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const profile = useUserStore((s) => s.profile);
  const enrollments = useUserStore((s) => s.enrollments);
  const getTotalXP = useUserStore((s) => s.getTotalXP);
  const userAchievements = useUserStore((s) => s.userAchievements);

  const hasEnrollments = enrollments.length > 0;
  const totalXP = getTotalXP();
  const recentAchievements = userAchievements.slice(-3).reverse();

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <Page measure="doc">
      {/* Header */}
      <header className="mb-8">
        <p className="type-label">{greeting}</p>
        <h1 className="mt-1 text-2xl font-semibold text-foreground">
          {profile?.name ?? "Engineer"}
        </h1>

        {/* Quick stats (only shown if any XP) */}
        {totalXP > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-lg border border-border bg-elevated px-3 py-1.5 text-xs">
              <Zap className="size-3.5 text-primary" />
              <span className="font-mono font-medium text-foreground">{totalXP}</span>
              <span className="text-muted-foreground">XP</span>
            </div>
            {recentAchievements.map((ua) => {
              const def = ACHIEVEMENT_DEFINITIONS[ua.achievementId];
              return (
                <div
                  key={ua.achievementId}
                  className="flex items-center gap-1.5 rounded-lg border border-border bg-elevated px-3 py-1.5 text-xs"
                >
                  <span>{def.icon}</span>
                  <span className="text-muted-foreground">{def.title}</span>
                </div>
              );
            })}
          </div>
        )}
      </header>

      <div className="space-y-10">
        {/* Continue learning (if enrolled) */}
        {hasEnrollments && (
          <section>
            <h2 className="type-label mb-4">Continue learning</h2>
            <ContinueLearning />
          </section>
        )}

        {/* Empty state achievements (if no activity yet) */}
        {!hasEnrollments && (
          <div className="rounded-xl border border-dashed border-border p-6 text-center">
            <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-full border border-border bg-elevated">
              <Award className="size-5 text-muted-foreground" strokeWidth={1.75} />
            </div>
            <p className="text-sm font-medium text-foreground">Start your engineering journey</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Enroll in a course below to begin earning XP and unlocking achievements.
            </p>
          </div>
        )}

        {/* Course catalog */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="type-label">
              {hasEnrollments ? "Engineering Courses" : "Explore Courses"}
            </h2>
          </div>
          <CourseCatalog />
        </section>
      </div>
    </Page>
  );
}

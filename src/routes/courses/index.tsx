import { createFileRoute } from "@tanstack/react-router";
import { CourseCatalog } from "@/components/home/course-catalog";
import { Page } from "@/components/layout/page";
import { useUserStore } from "@/store/user-store";

export const Route = createFileRoute("/courses/")({
  head: () => ({
    meta: [
      { title: "Courses — Open Engineering Hub" },
      {
        name: "description",
        content: "Explore engineering courses. Inference Engineering, CUDA, Systems, and more.",
      },
    ],
  }),
  component: CoursesPage,
});

function CoursesPage() {
  const enrollments = useUserStore((s) => s.enrollments);
  const hasEnrollments = enrollments.length > 0;

  return (
    <Page measure="doc">
      <header className="mb-8">
        <p className="type-label">Engineering Paths</p>
        <h1 className="mt-1 text-2xl font-semibold text-foreground">
          {hasEnrollments ? "My Courses" : "Explore Courses"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {hasEnrollments
            ? "Your enrolled courses and recommended next paths."
            : "Build real engineering skills. Start with Inference Engineering."}
        </p>
      </header>

      <CourseCatalog />
    </Page>
  );
}

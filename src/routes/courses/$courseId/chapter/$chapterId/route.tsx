import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/courses/$courseId/chapter/$chapterId")({
  component: () => <Outlet />,
});

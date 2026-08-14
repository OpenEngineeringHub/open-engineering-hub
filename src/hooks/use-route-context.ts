/**
 * useRouteContext — Detects current page type from the URL path.
 *
 * Used by the context panel to know which sidebar content to show.
 */

import { useLocation } from "@tanstack/react-router";

export type RoutePageType = "home" | "courses" | "course" | "chapter" | "activity" | "other";

export type ActivityPageType = "reading" | "video" | "quiz" | "lab" | "project" | null;

export type RouteContext = {
  pageType: RoutePageType;
  activityType: ActivityPageType;
  courseId: string | null;
  chapterId: string | null;
  activityId: string | null;
  isInsideActivity: boolean;
};

export function useRouteContext(): RouteContext {
  const location = useLocation();
  const path = location.pathname;

  // /courses/:courseId/chapter/:chapterId/:type/:activityId
  const activityMatch = path.match(
    /\/courses\/([^/]+)\/chapter\/([^/]+)\/(reading|video|quiz|lab|project)\/([^/]+)/,
  );
  if (activityMatch) {
    return {
      pageType: "activity",
      activityType: activityMatch[3] as ActivityPageType,
      courseId: activityMatch[1] ?? null,
      chapterId: activityMatch[2] ?? null,
      activityId: activityMatch[4] ?? null,
      isInsideActivity: true,
    };
  }

  // /courses/:courseId/chapter/:chapterId
  const chapterMatch = path.match(/\/courses\/([^/]+)\/chapter\/([^/]+)/);
  if (chapterMatch) {
    return {
      pageType: "chapter",
      activityType: null,
      courseId: chapterMatch[1] ?? null,
      chapterId: chapterMatch[2] ?? null,
      activityId: null,
      isInsideActivity: false,
    };
  }

  // /courses/:courseId
  const courseMatch = path.match(/\/courses\/([^/]+)/);
  if (courseMatch) {
    return {
      pageType: "course",
      activityType: null,
      courseId: courseMatch[1] ?? null,
      chapterId: null,
      activityId: null,
      isInsideActivity: false,
    };
  }

  if (path === "/courses" || path === "/courses/") {
    return {
      pageType: "courses",
      activityType: null,
      courseId: null,
      chapterId: null,
      activityId: null,
      isInsideActivity: false,
    };
  }

  if (path === "/" || path === "") {
    return {
      pageType: "home",
      activityType: null,
      courseId: null,
      chapterId: null,
      activityId: null,
      isInsideActivity: false,
    };
  }

  return {
    pageType: "other",
    activityType: null,
    courseId: null,
    chapterId: null,
    activityId: null,
    isInsideActivity: false,
  };
}

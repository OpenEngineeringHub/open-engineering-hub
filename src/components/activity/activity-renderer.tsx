/**
 * ActivityRenderer — master dispatcher
 *
 * Reads activity.type and delegates to the correct renderer.
 * The activity route never needs to know what type it's rendering.
 */

import type { Activity } from "@/lib/types/course";
import { ReadingActivityView } from "./reading-activity";
import { VideoActivityView } from "./video-activity";
import { QuizActivityView } from "./quiz-activity";
import { LabActivityView } from "./lab-activity";
import { ProjectActivityView } from "./project-activity";

type Props = {
  activity: Activity;
  courseId: string;
  chapterId: string;
  onComplete: () => void;
};

export function ActivityRenderer({ activity, courseId, chapterId, onComplete }: Props) {
  switch (activity.type) {
    case "reading":
      return (
        <ReadingActivityView
          activity={activity}
          courseId={courseId}
          chapterId={chapterId}
          onComplete={onComplete}
        />
      );
    case "video":
      return (
        <VideoActivityView
          activity={activity}
          courseId={courseId}
          chapterId={chapterId}
          onComplete={onComplete}
        />
      );
    case "quiz":
      return (
        <QuizActivityView
          activity={activity}
          courseId={courseId}
          chapterId={chapterId}
          onComplete={onComplete}
        />
      );
    case "lab":
      return (
        <LabActivityView
          activity={activity}
          courseId={courseId}
          chapterId={chapterId}
          onComplete={onComplete}
        />
      );
    case "project":
      return (
        <ProjectActivityView
          activity={activity}
          courseId={courseId}
          chapterId={chapterId}
          onComplete={onComplete}
        />
      );
    default:
      return (
        <div className="py-20 text-center text-sm text-muted-foreground">
          Unknown activity type: {(activity as Activity).type}
        </div>
      );
  }
}

import { useState } from "react";
import type { VideoActivity as TVideoActivity } from "@/lib/types/course";
import { useUserStore } from "@/store/user-store";
import { CheckCircle2, ArrowRight, PlayCircle } from "lucide-react";

type Props = {
  activity: TVideoActivity;
  courseId: string;
  chapterId: string;
  onComplete: () => void;
};

export function VideoActivityView({ activity, courseId, chapterId, onComplete }: Props) {
  const getActivityStatus = useUserStore((s) => s.getActivityStatus);
  const completeVideo = useUserStore((s) => s.completeVideo);
  const [xpAwarded, setXpAwarded] = useState<number | null>(null);
  const [watchStarted, setWatchStarted] = useState(false);

  const ap = getActivityStatus(activity.id);
  const isDone = ap?.status === "completed";

  function handleComplete() {
    if (isDone || xpAwarded !== null) return;
    const xpEvent = completeVideo({ activityId: activity.id, chapterId, courseId });
    setXpAwarded(xpEvent.xp);
    setTimeout(() => onComplete(), 1200);
  }

  return (
    <div className="mx-auto max-w-2xl">
      {/* Header */}
      <div className="mb-6 flex items-center gap-2">
        <span className="rounded-md border border-purple-400/20 bg-purple-400/10 px-2 py-0.5 text-xs font-medium text-purple-400">
          ▶ Video
        </span>
        <span className="text-xs text-muted-foreground">{activity.durationMinutes} min</span>
        <span className="ml-auto text-xs text-muted-foreground">+{activity.xp} XP</span>
      </div>

      <h1 className="mb-4 text-xl font-bold text-foreground">{activity.title}</h1>
      {activity.description && (
        <p className="mb-6 text-sm text-muted-foreground leading-relaxed">{activity.description}</p>
      )}

      {/* Video embed */}
      <div className="relative overflow-hidden rounded-xl border border-border bg-elevated">
        {!watchStarted ? (
          <button
            type="button"
            onClick={() => setWatchStarted(true)}
            className="group flex aspect-video w-full items-center justify-center bg-black/50 transition-colors hover:bg-black/40"
            aria-label="Play video"
          >
            <div className="flex flex-col items-center gap-3">
              <div className="flex size-16 items-center justify-center rounded-full bg-primary/90 transition-transform group-hover:scale-105">
                <PlayCircle className="size-8 text-white" strokeWidth={1.5} />
              </div>
              <p className="text-sm font-medium text-white/80">Click to watch</p>
            </div>
          </button>
        ) : (
          <div className="aspect-video">
            <iframe
              src={`${activity.videoUrl}?autoplay=1`}
              title={activity.title}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}
      </div>

      {/* Mark complete */}
      <div className="mt-8 border-t border-border pt-6">
        {isDone || xpAwarded !== null ? (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-primary">
              <CheckCircle2 className="size-5" strokeWidth={2} />
              <span className="font-semibold">Video watched!</span>
              {xpAwarded !== null && (
                <span className="rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-mono">
                  +{xpAwarded} XP
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onComplete}
              className="ml-auto flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Next Activity
              <ArrowRight className="size-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleComplete}
            id="mark-video-complete"
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 active:scale-[0.99]"
          >
            <CheckCircle2 className="size-4" />
            Mark as Watched
          </button>
        )}
      </div>
    </div>
  );
}

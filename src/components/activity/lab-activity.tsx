import { useState, useCallback, useRef } from "react";
import type { LabActivity as TLabActivity, LabTask, VerificationCheck } from "@/lib/types/course";
import type { TaskVerificationRun } from "@/lib/types/user";
import { useUserStore } from "@/store/user-store";
import {
  CheckCircle2,
  ArrowRight,
  Circle,
  ChevronDown,
  ChevronUp,
  Play,
  Terminal,
  Lightbulb,
  Loader2,
  XCircle,
  Copy,
  Check,
  ShieldCheck,
  Zap,
  AlertTriangle,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { WorkspaceConnect } from "./workspace-connect";

type VerifyState = "idle" | "running" | "passed" | "failed";

type TaskState = {
  verifyState: VerifyState;
  lastRun?: TaskVerificationRun;
  hintsRevealed: number;
  selfReported: boolean;
};

type Props = {
  activity: TLabActivity;
  courseId: string;
  chapterId: string;
  onComplete: () => void;
};

export function LabActivityView({ activity, courseId, chapterId, onComplete }: Props) {
  const completeLab = useUserStore((s) => s.completeLab);
  const runTaskVerification = useUserStore((s) => s.runTaskVerification);
  const useLabHint = useUserStore((s) => s.useLabHint);
  const getActivityStatus = useUserStore((s) => s.getActivityStatus);
  const getLabAttempt = useUserStore((s) => s.getLabAttempt);

  const ap = getActivityStatus(activity.id);
  const alreadyDone = ap?.status === "completed";

  const [taskStates, setTaskStates] = useState<Record<string, TaskState>>(() =>
    Object.fromEntries(
      activity.tasks.map((t) => [t.id, { verifyState: "idle", hintsRevealed: 0, selfReported: false }]),
    ),
  );
  const [setupOpen, setSetupOpen] = useState(false);
  const [xpAwarded, setXpAwarded] = useState<number | null>(null);
  const [xpMultiplier, setXpMultiplier] = useState(1.0);
  const [verificationRuns, setVerificationRuns] = useState<TaskVerificationRun[]>([]);
  const [expandedTask, setExpandedTask] = useState<string | null>(activity.tasks[0]?.id ?? null);
  const allVerificationRunsRef = useRef<TaskVerificationRun[]>([]);

  const attempt = getLabAttempt(activity.id);
  const globalHintsUsed = attempt?.hintsUsed ?? 0;
  const currentMultiplier = attempt?.xpMultiplier ?? 1.0;

  const verifiedTaskIds = activity.tasks
    .filter((t) => {
      const state = taskStates[t.id];
      return alreadyDone || state?.verifyState === "passed" || state?.selfReported;
    })
    .map((t) => t.id);

  const allTasksVerified =
    alreadyDone || activity.tasks.every((t) => verifiedTaskIds.includes(t.id));

  const isDone = alreadyDone || xpAwarded !== null;

  function updateTaskState(taskId: string, patch: Partial<TaskState>) {
    setTaskStates((prev) => ({ ...prev, [taskId]: { ...prev[taskId]!, ...patch } }));
  }

  async function handleVerify(task: LabTask) {
    if (isDone) return;
    if (taskStates[task.id]?.verifyState === "running") return;

    updateTaskState(task.id, { verifyState: "running" });

    const checks: VerificationCheck[] =
      task.verificationChecks.length > 0
        ? task.verificationChecks
        : [
            {
              id: "manual-self-report",
              label: "Task self-reported",
              verificationType: "manual",
              simulatedDurationMs: 600,
              successEvidence: "Manually confirmed by learner",
            },
          ];

    try {
      const run = await runTaskVerification({
        activityId: activity.id,
        taskId: task.id,
        checks,
        hintsUsed: globalHintsUsed,
      });

      allVerificationRunsRef.current = [...allVerificationRunsRef.current, run];
      setVerificationRuns([...allVerificationRunsRef.current]);
      updateTaskState(task.id, { verifyState: run.passed ? "passed" : "failed", lastRun: run });
    } catch {
      updateTaskState(task.id, { verifyState: "failed" });
    }
  }

  function handleSelfReport(taskId: string) {
    updateTaskState(taskId, { selfReported: true, verifyState: "passed" });
  }

  function handleHint(taskId: string) {
    const count = useLabHint({ activityId: activity.id, taskId });
    updateTaskState(taskId, { hintsRevealed: count });
  }

  function handleComplete() {
    if (!allTasksVerified || isDone) return;
    const finalMultiplier = attempt?.xpMultiplier ?? 1.0;
    const { xpEvent } = completeLab({
      activityId: activity.id,
      chapterId,
      courseId,
      verifiedTasks: verifiedTaskIds,
      xpMultiplier: finalMultiplier,
      hintsUsed: globalHintsUsed,
      verificationRuns: allVerificationRunsRef.current,
    });
    setXpAwarded(xpEvent.xp);
    setXpMultiplier(finalMultiplier);
    setTimeout(() => onComplete(), 2000);
  }

  const passedCount = verifiedTaskIds.length;

  return (
    <div className="mx-auto max-w-2xl">
      {/* ── Header ── */}
      <div className="mb-5 flex items-center gap-2">
        <span className="rounded-md border border-orange-400/20 bg-orange-400/10 px-2 py-0.5 text-xs font-medium text-orange-400">
          ⚡ Lab
        </span>
        <span className="text-xs text-muted-foreground">~{activity.estimateMinutes} min</span>
        <div className="ml-auto flex items-center gap-2">
          {currentMultiplier < 1.0 && !isDone && (
            <span className="rounded-md border border-yellow-400/20 bg-yellow-400/10 px-2 py-0.5 text-xs font-mono text-yellow-400">
              ×{currentMultiplier} XP
            </span>
          )}
          <span className="text-xs text-muted-foreground">
            +{Math.round(activity.xp * (isDone ? xpMultiplier : currentMultiplier))} XP
          </span>
        </div>
      </div>

      <h1 className="mb-2 text-xl font-bold text-foreground">{activity.title}</h1>

      {/* ── Mission ── */}
      <div className="mb-5 rounded-xl border border-orange-400/20 bg-orange-400/5 p-4">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-orange-400">
          Mission
        </p>
        <p className="text-sm text-foreground leading-relaxed">{activity.mission}</p>
      </div>

      {/* ── OEH Workspace Connect (CLI) ── */}
      {activity.oehTaskId && (
        <div className="mb-5">
          <WorkspaceConnect
            taskId={activity.oehTaskId}
            taskType="lab"
            taskTitle={activity.title}
          />
        </div>
      )}

      {/* ── XP Multiplier Info ── */}
      {!isDone && (
        <div className="mb-5 rounded-xl border border-border bg-elevated/40 p-3">
          <div className="flex items-start gap-2">
            <Info className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">Proof-of-skill system:</span>{" "}
                Each task must be verified. Using hints reduces your XP multiplier:{" "}
                <span className="font-mono text-primary">No hints = ×1.0</span>{" "}
                →{" "}
                <span className="font-mono text-yellow-400">Solution = ×0.5</span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── Setup (collapsible) ── */}
      {activity.setup && (
        <div className="mb-5 overflow-hidden rounded-xl border border-border bg-elevated">
          <button
            type="button"
            onClick={() => setSetupOpen((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-foreground transition-colors hover:bg-elevated/80"
          >
            <span>Lab Setup Instructions</span>
            {setupOpen ? (
              <ChevronUp className="size-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="size-4 text-muted-foreground" />
            )}
          </button>
          {setupOpen && (
            <div className="border-t border-border px-4 py-4">
              <SetupContent content={activity.setup} />
            </div>
          )}
        </div>
      )}

      {/* ── Tasks ── */}
      <div className="mb-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Tasks</h2>
          <span className="text-xs text-muted-foreground">
            {isDone ? activity.tasks.length : passedCount}/{activity.tasks.length} verified
          </span>
        </div>

        {/* Progress bar */}
        <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-border">
          <div
            className="h-full rounded-full bg-orange-400 transition-[width] duration-500"
            style={{ width: `${isDone ? 100 : (passedCount / activity.tasks.length) * 100}%` }}
          />
        </div>

        <div className="space-y-3">
          {activity.tasks.map((task, idx) => {
            const state = taskStates[task.id]!;
            const isExpanded = expandedTask === task.id && !isDone;
            const taskVerified = isDone || state.verifyState === "passed" || state.selfReported;

            return (
              <TaskCard
                key={task.id}
                task={task}
                idx={idx}
                state={state}
                isExpanded={isExpanded}
                taskVerified={taskVerified}
                isDone={isDone}
                hintsRevealed={state.hintsRevealed}
                onExpand={() => setExpandedTask(isExpanded ? null : task.id)}
                onVerify={() => handleVerify(task)}
                onSelfReport={() => handleSelfReport(task.id)}
                onHint={() => handleHint(task.id)}
              />
            );
          })}
        </div>
      </div>

      {/* ── Complete / Done ── */}
      <div className="border-t border-border pt-6">
        {isDone ? (
          <div className="rounded-xl border border-orange-400/20 bg-orange-400/5 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-orange-400/30 bg-orange-400/10">
                <ShieldCheck className="size-5 text-orange-400" strokeWidth={2} />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">Lab Verified & Complete!</p>
                {xpAwarded !== null && (
                  <p className="text-xs text-muted-foreground">
                    +{xpAwarded} XP
                    {xpMultiplier < 1.0 && (
                      <span className="ml-1 text-yellow-400">(×{xpMultiplier} — hints used)</span>
                    )}
                    {xpMultiplier === 1.0 && (
                      <span className="ml-1 text-primary"> — independent solve! 🎯</span>
                    )}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onComplete}
                className="ml-auto flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Next
                <ArrowRight className="size-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {!allTasksVerified && (
              <p className="text-center text-xs text-muted-foreground">
                Verify all tasks to complete the lab
              </p>
            )}
            <button
              type="button"
              onClick={handleComplete}
              disabled={!allTasksVerified}
              id="complete-lab"
              className={cn(
                "flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all",
                allTasksVerified
                  ? "bg-orange-500 text-white hover:bg-orange-500/90 active:scale-[0.99]"
                  : "cursor-not-allowed border border-border text-muted-foreground",
              )}
            >
              <ShieldCheck className="size-4" />
              {allTasksVerified ? "Submit Lab" : `Verify all ${activity.tasks.length} tasks first`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Task Card ────────────────────────────────────────────────────────────────

type TaskCardProps = {
  task: LabTask;
  idx: number;
  state: TaskState;
  isExpanded: boolean;
  taskVerified: boolean;
  isDone: boolean;
  hintsRevealed: number;
  onExpand: () => void;
  onVerify: () => void;
  onSelfReport: () => void;
  onHint: () => void;
};

function TaskCard({
  task,
  idx,
  state,
  isExpanded,
  taskVerified,
  isDone,
  hintsRevealed,
  onExpand,
  onVerify,
  onSelfReport,
  onHint,
}: TaskCardProps) {
  const verifyState = state.verifyState;

  const borderColor = taskVerified
    ? "border-orange-400/30"
    : verifyState === "failed"
      ? "border-red-500/30"
      : "border-border";

  const bgColor = taskVerified
    ? "bg-orange-400/5"
    : verifyState === "failed"
      ? "bg-red-500/5"
      : "bg-elevated";

  return (
    <div className={cn("overflow-hidden rounded-xl border transition-all", borderColor, bgColor)}>
      {/* Task header — always visible */}
      <button
        type="button"
        onClick={onExpand}
        disabled={isDone}
        className="flex w-full items-start gap-3 px-4 py-3.5 text-left"
      >
        {/* Status icon */}
        <div className="mt-0.5 shrink-0">
          {verifyState === "running" ? (
            <Loader2 className="size-5 animate-spin text-orange-400" />
          ) : taskVerified ? (
            <div className="flex size-5 items-center justify-center rounded-full border-2 border-orange-400 bg-orange-400">
              <Check className="size-3 text-white" strokeWidth={3} />
            </div>
          ) : verifyState === "failed" ? (
            <XCircle className="size-5 text-red-400" />
          ) : (
            <div className="flex size-5 items-center justify-center rounded-full border-2 border-border">
              <span className="text-xs font-bold text-muted-foreground">{idx + 1}</span>
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "text-sm font-semibold",
              taskVerified ? "text-muted-foreground line-through" : "text-foreground",
            )}
          >
            {task.title}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {task.description}
          </p>
          {task.concept && (
            <span className="mt-1.5 inline-flex items-center rounded-md border border-primary/20 bg-primary/5 px-1.5 py-0.5 text-xs text-primary">
              {task.concept}
            </span>
          )}
        </div>

        <div className="shrink-0">
          {!isDone && (
            isExpanded ? (
              <ChevronUp className="size-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="size-4 text-muted-foreground" />
            )
          )}
        </div>
      </button>

      {/* Expanded content */}
      {isExpanded && (
        <div className="border-t border-border px-4 py-4 space-y-4">
          {/* Commands */}
          {task.commands && task.commands.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                <Terminal className="size-3.5" />
                Commands to run
              </p>
              <div className="space-y-1.5">
                {task.commands.map((cmd, i) => (
                  <CommandLine key={i} command={cmd} />
                ))}
              </div>
            </div>
          )}

          {/* Verification checks status */}
          {state.lastRun && (
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">
                Last verification run
              </p>
              <div className="space-y-1.5">
                {state.lastRun.checkResults.map((result) => {
                  const check = task.verificationChecks.find((c) => c.id === result.checkId);
                  return (
                    <div
                      key={result.checkId}
                      className={cn(
                        "flex items-start gap-2.5 rounded-lg border px-3 py-2 text-xs",
                        result.status === "passed"
                          ? "border-green-500/20 bg-green-500/5 text-green-400"
                          : "border-red-500/20 bg-red-500/5 text-red-400",
                      )}
                    >
                      {result.status === "passed" ? (
                        <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" />
                      ) : (
                        <XCircle className="mt-0.5 size-3.5 shrink-0" />
                      )}
                      <div>
                        <p className="font-medium">{check?.label ?? result.checkId}</p>
                        {result.evidence && (
                          <p className="mt-0.5 font-mono text-xs opacity-80">{result.evidence}</p>
                        )}
                        {result.failureMessage && result.status === "failed" && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            💡 {result.failureMessage}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Hints */}
          {task.hints && task.hints.length > 0 && (
            <div>
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  <Lightbulb className="size-3.5" />
                  Hints
                  {hintsRevealed > 0 && (
                    <span className="rounded-md bg-yellow-400/10 px-1.5 py-0.5 text-xs text-yellow-400">
                      {hintsRevealed}/{task.hints.length} used (XP reduced)
                    </span>
                  )}
                </p>
                {hintsRevealed < task.hints.length && (
                  <button
                    type="button"
                    onClick={onHint}
                    className="rounded-md border border-yellow-400/20 bg-yellow-400/10 px-2 py-1 text-xs font-medium text-yellow-400 transition-colors hover:bg-yellow-400/20"
                  >
                    {hintsRevealed === 0 ? "Get a hint" : "Next hint"} (−XP)
                  </button>
                )}
              </div>
              {Array.from({ length: hintsRevealed }, (_, i) => (
                <div
                  key={i}
                  className="mt-2 rounded-lg border border-yellow-400/15 bg-yellow-400/5 px-3 py-2"
                >
                  <p className="text-xs font-semibold text-yellow-400">
                    Hint {i + 1}
                    {i === task.hints!.length - 1 && " — Solution"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                    {task.hints![i]}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-2 pt-1">
            {/* HTTP checks can auto-verify; others need self-report fallback */}
            {task.verificationChecks.some((c) => c.verificationType === "http_check") ? (
              <button
                type="button"
                onClick={onVerify}
                disabled={verifyState === "running"}
                className={cn(
                  "flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all",
                  verifyState === "running"
                    ? "cursor-wait border border-orange-400/30 bg-orange-400/10 text-orange-400"
                    : "bg-orange-500 text-white hover:bg-orange-500/90 active:scale-[0.98]",
                )}
              >
                {verifyState === "running" ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <Play className="size-4" />
                    Run Verification
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={onSelfReport}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-elevated px-4 py-2.5 text-sm font-semibold text-foreground transition-all hover:border-border-strong hover:bg-elevated/80 active:scale-[0.98]"
              >
                <CheckCircle2 className="size-4 text-orange-400" />
                Mark as Done
              </button>
            )}
          </div>

          {/* Failed state warning */}
          {verifyState === "failed" && !taskVerified && (
            <div className="flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-red-400" />
              <p className="text-xs text-red-400">
                Some checks failed. Review the errors above, fix the issue, then run verification
                again.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Command Line ─────────────────────────────────────────────────────────────

function CommandLine({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);

  const isComment = command.startsWith("#");
  const isEmpty = command.trim() === "";

  if (isEmpty) return <div className="h-1" />;
  if (isComment)
    return <p className="text-xs text-muted-foreground/60 font-mono">{command}</p>;

  async function copy() {
    await navigator.clipboard.writeText(command);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="group relative flex items-start gap-2 rounded-lg border border-border bg-background px-3 py-2.5">
      <span className="mr-1 font-mono text-xs text-primary/60 select-none">$</span>
      <pre className="flex-1 overflow-x-auto font-mono text-xs text-foreground leading-relaxed whitespace-pre-wrap break-all">
        {command.replace(/^\$ /, "")}
      </pre>
      <button
        type="button"
        onClick={copy}
        className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
        title="Copy command"
      >
        {copied ? (
          <Check className="size-3.5 text-green-400" />
        ) : (
          <Copy className="size-3.5 text-muted-foreground hover:text-foreground" />
        )}
      </button>
    </div>
  );
}

// ─── Setup Content ────────────────────────────────────────────────────────────

function SetupContent({ content }: { content: string }) {
  const lines = content.split("\n");
  return (
    <div className="space-y-2 text-xs text-muted-foreground">
      {lines.map((line, i) => {
        if (line.startsWith("```")) return null;
        if (line.startsWith("## "))
          return (
            <p key={i} className="font-semibold text-foreground mt-2">
              {line.slice(3)}
            </p>
          );
        if (line.startsWith("### "))
          return (
            <p key={i} className="font-medium text-foreground mt-1.5">
              {line.slice(4)}
            </p>
          );
        if (line.trim().startsWith("# "))
          return (
            <p key={i} className="font-semibold text-foreground">
              {line.trim().slice(2)}
            </p>
          );
        if (
          line.trim().startsWith("ollama") ||
          line.trim().startsWith("curl") ||
          line.trim().startsWith("$") ||
          line.trim().startsWith("brew")
        ) {
          return (
            <pre
              key={i}
              className="rounded border border-border bg-background px-3 py-2 font-mono text-xs text-primary overflow-x-auto"
            >
              {line.trim()}
            </pre>
          );
        }
        if (line.trim() === "") return <div key={i} className="h-1" />;
        return <p key={i}>{line}</p>;
      })}
    </div>
  );
}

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

  const activeTaskObj = activity.tasks.find((t) => t.id === expandedTask) ?? activity.tasks[0]!;
  const activeTaskState = taskStates[activeTaskObj.id]!;

  const [activeConsoleTab, setActiveConsoleTab] = useState<"verify" | "terminal" | "mentor">("verify");
  const [mentorInput, setMentorInput] = useState("");
  const [mentorChat, setMentorChat] = useState<Array<{ role: "user" | "assistant"; text: string }>>([
    {
      role: "assistant",
      text: `Hello! I'm your OEH AI Mentor for "${activity.title}". Ask me any diagnostic question about your code, test failures, or TTFT measurements!`,
    },
  ]);
  const [isAskingMentor, setIsAskingMentor] = useState(false);

  async function handleAskMentor() {
    if (!mentorInput.trim() || isAskingMentor) return;
    const userQ = mentorInput.trim();
    setMentorInput("");
    setMentorChat((prev) => [...prev, { role: "user", text: userQ }]);
    setIsAskingMentor(true);

    try {
      const res = await fetch("http://localhost:8787/api/mentor/help", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task_id: activity.oehTaskId ?? activity.id,
          task_title: activity.title,
          user_prompt: userQ,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { guidance: string };
        setMentorChat((prev) => [...prev, { role: "assistant", text: data.guidance }]);
      } else {
        setMentorChat((prev) => [
          ...prev,
          {
            role: "assistant",
            text: `💡 Mentor Hint: Check your local service processes and run 'oeh verify' in your terminal.`,
          },
        ]);
      }
    } catch {
      setMentorChat((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `💡 Mentor Hint: Ensure your service is active on localhost. Run 'oeh doctor' to check dependencies.`,
        },
      ]);
    } finally {
      setIsAskingMentor(false);
    }
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-2 py-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ─── LEFT PANEL: Learn & Task Progression (col-span-6) ─── */}
        <div className="lg:col-span-6 space-y-4">
          {/* Header info */}
          <div className="flex items-center gap-2">
            <span className="rounded-md border border-orange-400/20 bg-orange-400/10 px-2 py-0.5 text-xs font-semibold text-orange-400">
              ⚡ Lab
            </span>
            <span className="text-xs text-muted-foreground">~{activity.estimateMinutes} min</span>
            <div className="ml-auto flex items-center gap-2">
              {currentMultiplier < 1.0 && !isDone && (
                <span className="rounded-md border border-yellow-400/20 bg-yellow-400/10 px-2 py-0.5 text-xs font-mono text-yellow-400">
                  ×{currentMultiplier} XP
                </span>
              )}
              <span className="text-xs font-medium text-foreground">
                +{Math.round(activity.xp * (isDone ? xpMultiplier : currentMultiplier))} XP
              </span>
            </div>
          </div>

          <h1 className="text-xl font-bold tracking-tight text-foreground">{activity.title}</h1>

          {/* Mission brief */}
          <div className="rounded-xl border border-orange-500/20 bg-orange-500/5 p-3.5">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-orange-400">
              Mission
            </p>
            <p className="text-xs text-foreground/90 leading-relaxed">{activity.mission}</p>
          </div>

          {/* Task Stepper Selector */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Task Progression ({passedCount}/{activity.tasks.length})
              </span>
              <span className="text-xs font-mono text-primary">
                {Math.round((passedCount / activity.tasks.length) * 100)}% Complete
              </span>
            </div>

            {/* Stepper buttons */}
            <div className="flex gap-2 border-b border-border pb-2 overflow-x-auto">
              {activity.tasks.map((task, idx) => {
                const state = taskStates[task.id]!;
                const taskVerified = isDone || state.verifyState === "passed" || state.selfReported;
                const isActive = activeTaskObj.id === task.id;

                return (
                  <button
                    key={task.id}
                    onClick={() => setExpandedTask(task.id)}
                    className={cn(
                      "flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-all shrink-0",
                      isActive
                        ? "border border-primary/40 bg-primary/10 text-primary font-semibold"
                        : taskVerified
                        ? "border border-green-500/20 bg-green-500/5 text-green-400"
                        : "border border-border bg-elevated text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {taskVerified ? (
                      <CheckCircle2 className="size-3.5 text-green-400 shrink-0" />
                    ) : (
                      <Circle className="size-3.5 shrink-0" />
                    )}
                    <span>
                      {idx + 1}. {task.title.length > 18 ? task.title.slice(0, 18) + "…" : task.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Task Card */}
          <div className="rounded-xl border border-border bg-elevated p-4 space-y-4">
            <div>
              <span className="rounded bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                Task {activity.tasks.findIndex((t) => t.id === activeTaskObj.id) + 1} of {activity.tasks.length}
              </span>
              <h3 className="mt-1.5 text-base font-bold text-foreground">{activeTaskObj.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                {activeTaskObj.description}
              </p>
            </div>

            {/* Commands to run */}
            {activeTaskObj.commands && activeTaskObj.commands.length > 0 && (
              <div>
                <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  <Terminal className="size-3.5 text-primary" />
                  Commands to run
                </p>
                <div className="space-y-1.5">
                  {activeTaskObj.commands.map((cmd, i) => (
                    <CommandLine key={i} command={cmd} />
                  ))}
                </div>
              </div>
            )}

            {/* Hint Ladder */}
            {activeTaskObj.hints && activeTaskObj.hints.length > 0 && (
              <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-xs font-semibold text-yellow-400">
                    <Lightbulb className="size-3.5" />
                    Hint Ladder
                    {activeTaskState.hintsRevealed > 0 && (
                      <span className="ml-1 text-[10px] text-muted-foreground">
                        ({activeTaskState.hintsRevealed}/{activeTaskObj.hints.length} revealed)
                      </span>
                    )}
                  </span>
                  {activeTaskState.hintsRevealed < activeTaskObj.hints.length && (
                    <button
                      type="button"
                      onClick={() => handleHint(activeTaskObj.id)}
                      className="rounded bg-yellow-500/20 px-2 py-0.5 text-[11px] font-semibold text-yellow-400 hover:bg-yellow-500/30 transition-colors"
                    >
                      {activeTaskState.hintsRevealed === 0 ? "Get Hint" : "Next Hint"} (−XP)
                    </button>
                  )}
                </div>
                {Array.from({ length: activeTaskState.hintsRevealed }, (_, i) => (
                  <div key={i} className="rounded border border-yellow-500/20 bg-background p-2 text-xs text-muted-foreground">
                    <span className="font-semibold text-yellow-400">Hint {i + 1}: </span>
                    {activeTaskObj.hints![i]}
                  </div>
                ))}
              </div>
            )}

            {/* Task Action Bar */}
            <div className="pt-2 flex items-center justify-between border-t border-border">
              <button
                type="button"
                onClick={() => handleVerify(activeTaskObj)}
                disabled={activeTaskState.verifyState === "running" || isDone}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all",
                  activeTaskState.verifyState === "running"
                    ? "bg-orange-500/20 text-orange-400 cursor-wait"
                    : "bg-orange-500 text-white hover:bg-orange-500/90 active:scale-[0.98]",
                )}
              >
                {activeTaskState.verifyState === "running" ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Verifying Task...
                  </>
                ) : (
                  <>
                    <Play className="size-3.5" />
                    Verify Task {activity.tasks.findIndex((t) => t.id === activeTaskObj.id) + 1}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleSelfReport(activeTaskObj.id)}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors underline underline-offset-2"
              >
                Mark Task Done
              </button>
            </div>
          </div>

          {/* Complete Lab Action */}
          {isDone ? (
            <div className="flex items-center justify-between rounded-xl border border-green-500/20 bg-green-500/5 p-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-5 text-green-400" />
                <div>
                  <p className="text-xs font-bold text-foreground">Lab Complete!</p>
                  <p className="text-[11px] text-muted-foreground">+{xpAwarded} XP awarded</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onComplete}
                className="flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Next Activity <ArrowRight className="size-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleComplete}
              disabled={!allTasksVerified}
              className={cn(
                "flex h-10 w-full items-center justify-center gap-2 rounded-xl text-xs font-semibold transition-all",
                allTasksVerified
                  ? "bg-primary text-primary-foreground hover:bg-primary/90"
                  : "cursor-not-allowed border border-border text-muted-foreground bg-elevated/40",
              )}
            >
              <ShieldCheck className="size-4" />
              {allTasksVerified ? "Submit & Complete Lab" : `Verify all ${activity.tasks.length} tasks to complete`}
            </button>
          )}
        </div>

        {/* ─── RIGHT PANEL: Engineering Console & Verification (col-span-6) ─── */}
        <div className="lg:col-span-6 flex flex-col rounded-xl border border-border bg-elevated overflow-hidden min-h-[550px]">
          {/* Console Tab Header */}
          <div className="flex items-center border-b border-border bg-background px-3">
            <button
              onClick={() => setActiveConsoleTab("verify")}
              className={cn(
                "flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition-all",
                activeConsoleTab === "verify"
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              <ShieldCheck className="size-4" />
              VERIFY
            </button>
            <button
              onClick={() => setActiveConsoleTab("terminal")}
              className={cn(
                "flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition-all",
                activeConsoleTab === "terminal"
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              <Terminal className="size-4" />
              TERMINAL
            </button>
            <button
              onClick={() => setActiveConsoleTab("mentor")}
              className={cn(
                "flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition-all",
                activeConsoleTab === "mentor"
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              <Zap className="size-4" />
              AI MENTOR
            </button>
          </div>

          {/* Console Tab Content */}
          <div className="flex-1 p-4 overflow-y-auto">
            {/* ── VERIFY TAB ── */}
            {activeConsoleTab === "verify" && (
              <div className="space-y-4">
                {/* OEH Task Workspace Connect */}
                {activity.oehTaskId && (
                  <WorkspaceConnect
                    taskId={activity.oehTaskId}
                    taskType="lab"
                    taskTitle={activity.title}
                  />
                )}

                {/* Proof of skill rule */}
                <div className="rounded-lg border border-border bg-background p-3 flex items-start gap-2.5">
                  <Info className="size-4 text-muted-foreground shrink-0 mt-0.5" />
                  <div className="text-xs text-muted-foreground leading-relaxed">
                    <span className="font-semibold text-foreground">Proof-of-Skill:</span> Run checks locally via OEH CLI (<code className="font-mono text-primary">oeh verify</code>) or platform.
                  </div>
                </div>

                {/* Live verification checks status */}
                {activeTaskState.lastRun && (
                  <div className="space-y-2 border-t border-border pt-3">
                    <p className="text-xs font-semibold text-muted-foreground">Last Verification Run</p>
                    <div className="space-y-1.5">
                      {activeTaskState.lastRun.checkResults.map((res) => (
                        <div
                          key={res.checkId}
                          className={cn(
                            "flex items-center justify-between rounded-lg border px-3 py-2 text-xs",
                            res.status === "passed"
                              ? "border-green-500/20 bg-green-500/5 text-green-400"
                              : "border-red-500/20 bg-red-500/5 text-red-400",
                          )}
                        >
                          <div className="flex items-center gap-2">
                            {res.status === "passed" ? (
                              <CheckCircle2 className="size-4 text-green-400" />
                            ) : (
                              <XCircle className="size-4 text-red-400" />
                            )}
                            <span className="font-medium">{res.checkId}</span>
                          </div>
                          <span className="font-mono text-[11px]">{res.evidence || res.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── TERMINAL TAB ── */}
            {activeConsoleTab === "terminal" && (
              <div className="space-y-3 font-mono text-xs">
                <div className="rounded-lg border border-border bg-[#0d0d0d] p-3 text-muted-foreground space-y-2">
                  <p className="text-primary font-semibold"># OEH CLI Cheatsheet</p>
                  <p>1. Start task workspace:</p>
                  <code className="block text-foreground bg-background p-2 rounded">oeh task start {activity.oehTaskId ?? "ie-ch03-lab-001"}</code>
                  <p>2. Verify local checks:</p>
                  <code className="block text-foreground bg-background p-2 rounded">oeh verify</code>
                  <p>3. Submit to platform:</p>
                  <code className="block text-foreground bg-background p-2 rounded">oeh submit</code>
                  <p>4. Ask AI Mentor for help:</p>
                  <code className="block text-foreground bg-background p-2 rounded">oeh mentor</code>
                </div>
              </div>
            )}

            {/* ── AI MENTOR TAB ── */}
            {activeConsoleTab === "mentor" && (
              <div className="flex flex-col h-full space-y-3 min-h-[380px]">
                <div className="flex-1 space-y-2 overflow-y-auto max-h-[340px] pr-1">
                  {mentorChat.map((msg, i) => (
                    <div
                      key={i}
                      className={cn(
                        "rounded-xl p-3 text-xs leading-relaxed max-w-[85%]",
                        msg.role === "user"
                          ? "ml-auto bg-primary text-primary-foreground font-medium"
                          : "mr-auto border border-border bg-background text-foreground",
                      )}
                    >
                      {msg.text}
                    </div>
                  ))}
                  {isAskingMentor && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Loader2 className="size-3.5 animate-spin" />
                      Consulting AI Mentor...
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 border-t border-border pt-2">
                  <input
                    value={mentorInput}
                    onChange={(e) => setMentorInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && void handleAskMentor()}
                    placeholder="Ask AI Mentor a question about this task..."
                    className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                  />
                  <button
                    onClick={() => void handleAskMentor()}
                    disabled={isAskingMentor || !mentorInput.trim()}
                    className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                  >
                    Ask
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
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

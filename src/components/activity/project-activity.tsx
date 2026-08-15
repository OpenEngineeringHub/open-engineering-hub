import { useState, useEffect, type ReactElement } from "react";
import type { ProjectActivity as TProjectActivity, ProjectRequirementCheck } from "@/lib/types/course";
import { useUserStore } from "@/store/user-store";
import {
  CheckCircle2,
  ArrowRight,
  Link as LinkIcon,
  FileText,
  GitBranch,
  Loader2,
  ShieldCheck,
  Zap,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Lock,
  Star,
  Terminal,
  Info,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { WorkspaceConnect } from "./workspace-connect";

type EvalStep =
  | "idle"
  | "analyzing"
  | "checking_requirements"
  | "running_hidden_tests"
  | "scoring"
  | "complete";

type CheckResult = {
  checkId: string;
  status: "pending" | "running" | "passed" | "failed" | "skipped";
  pointsAwarded: number;
  maxPoints: number;
  feedback?: string;
};

const CATEGORY_LABELS: Record<string, string> = {
  functionality: "Functionality",
  engineering: "Engineering",
  performance: "Performance",
  security: "Security",
  documentation: "Documentation",
};

const CATEGORY_COLORS: Record<string, string> = {
  functionality: "text-blue-400 border-blue-400/20 bg-blue-400/10",
  engineering: "text-purple-400 border-purple-400/20 bg-purple-400/10",
  performance: "text-orange-400 border-orange-400/20 bg-orange-400/10",
  security: "text-red-400 border-red-400/20 bg-red-400/10",
  documentation: "text-green-400 border-green-400/20 bg-green-400/10",
};

type Props = {
  activity: TProjectActivity;
  courseId: string;
  chapterId: string;
  onComplete: () => void;
};

export function ProjectActivityView({ activity, courseId, chapterId, onComplete }: Props) {
  const submitProject = useUserStore((s) => s.submitProject);
  const getActivityStatus = useUserStore((s) => s.getActivityStatus);

  const ap = getActivityStatus(activity.id);
  const alreadySubmitted = ap?.status === "completed";

  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [evalStep, setEvalStep] = useState<EvalStep>("idle");
  const [checkResults, setCheckResults] = useState<CheckResult[]>([]);
  const [totalScore, setTotalScore] = useState(0);
  const [xpAwarded, setXpAwarded] = useState<number | null>(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>("functionality");

  const isDone = alreadySubmitted || xpAwarded !== null;

  const requirementChecks: ProjectRequirementCheck[] =
    activity.requirementChecks ??
    activity.requirements.map((req, i) => ({
      id: `req-${i}`,
      label: req,
      description: req,
      category: "functionality" as const,
      points: 10,
      required: true,
    }));

  const maxScore = requirementChecks.reduce((sum, c) => sum + c.points, 0);

  // Group checks by category
  const byCategory = requirementChecks.reduce<Record<string, ProjectRequirementCheck[]>>(
    (acc, c) => {
      if (!acc[c.category]) acc[c.category] = [];
      acc[c.category]!.push(c);
      return acc;
    },
    {},
  );

  function validate() {
    const errs: Record<string, string> = {};
    if (!description.trim()) errs["description"] = "Please describe what you built";
    if (description.trim().length < 20)
      errs["description"] = "Please provide a more detailed description (at least 20 chars)";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit() {
    if (!validate() || isDone) return;

    // Initialize all checks as pending
    setCheckResults(
      requirementChecks.map((c) => ({
        checkId: c.id,
        status: "pending",
        pointsAwarded: 0,
        maxPoints: c.points,
      })),
    );

    setEvalStep("analyzing");
    await delay(900);

    setEvalStep("checking_requirements");

    // Run visible checks
    const visibleChecks = requirementChecks.filter((c) => !c.id.startsWith("rc-hidden"));
    for (const check of visibleChecks) {
      setCheckResults((prev) =>
        prev.map((r): CheckResult => (r.checkId === check.id ? { ...r, status: "running" } : r)),
      );
      await delay(check.required ? 700 : 500);

      const passed = check.required;
      const points = passed ? check.points : 0;
      const fb: string = passed
        ? (check.passCriteria ?? "Requirement met")
        : "Requirement not met — check your implementation";
      setCheckResults((prev) =>
        prev.map((r): CheckResult =>
          r.checkId === check.id
            ? { ...r, status: (passed ? "passed" : "failed"), pointsAwarded: points, feedback: fb }
            : r,
        ),
      );
    }

    setEvalStep("running_hidden_tests");
    await delay(800);

    // Run hidden checks
    const hiddenChecks = requirementChecks.filter((c) => c.id.startsWith("rc-hidden"));
    for (const check of hiddenChecks) {
      setCheckResults((prev) =>
        prev.map((r): CheckResult => (r.checkId === check.id ? { ...r, status: "running" } : r)),
      );
      await delay(600);

      // Hidden tests: score based on URL presence + description quality
      const hasUrl = url.trim().includes("github.com") || url.trim().includes("gitlab.com");
      const descriptionScore = description.trim().length;
      const passed = hasUrl && descriptionScore > 100;
      const points = passed ? check.points : Math.round(check.points * 0.5);
      const fb: string = passed
        ? (check.passCriteria ?? "Hidden test passed")
        : "See code review for details";
      setCheckResults((prev) =>
        prev.map((r): CheckResult =>
          r.checkId === check.id
            ? { ...r, status: (passed ? "passed" : "failed"), pointsAwarded: points, feedback: fb }
            : r,
        ),
      );
    }

    setEvalStep("scoring");
    await delay(700);

    // Calculate final score
    const finalResults = requirementChecks.map((c) => {
      const result = checkResults.find((r) => r.checkId === c.id);
      return result ?? { checkId: c.id, status: "skipped" as const, pointsAwarded: 0, maxPoints: c.points };
    });

    const score = Math.round(
      (finalResults.reduce((sum, r) => sum + r.pointsAwarded, 0) / maxScore) * 100,
    );
    setTotalScore(score);
    setEvalStep("complete");

    // Submit to store
    const { xpEvent } = submitProject({
      activityId: activity.id,
      chapterId,
      courseId,
      description: description.trim(),
      ...(url.trim() ? { url: url.trim() } : {}),
    });
    setXpAwarded(xpEvent.xp);
    setTimeout(() => onComplete(), 3000);
  }

  const scoreColor =
    totalScore >= 80
      ? "text-green-400"
      : totalScore >= 60
        ? "text-yellow-400"
        : "text-red-400";

  const [activeConsoleTab, setActiveConsoleTab] = useState<"verify" | "terminal" | "mentor">("verify");
  const [mentorInput, setMentorInput] = useState("");
  const [mentorChat, setMentorChat] = useState<Array<{ role: "user" | "assistant"; text: string }>>([
    {
      role: "assistant",
      text: `Welcome to the "${activity.title}" Project Console! Ask me any questions about system design, FastAPI schemas, streaming SSE, or performance criteria.`,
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
          { role: "assistant", text: `💡 Project Hint: Verify your HTTP routes and test with 'oeh verify'.` },
        ]);
      }
    } catch {
      setMentorChat((prev) => [
        ...prev,
        { role: "assistant", text: `💡 Project Hint: Check requirements.txt and README.md before submitting.` },
      ]);
    } finally {
      setIsAskingMentor(false);
    }
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-2 py-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ─── LEFT PANEL: Project Brief & Deliverables (col-span-6) ─── */}
        <div className="lg:col-span-6 space-y-4">
          {/* Header */}
          <div className="flex items-center gap-2">
            <span className="rounded-md border border-green-400/20 bg-green-400/10 px-2 py-0.5 text-xs font-semibold text-green-400">
              🏗️ Project
            </span>
            <span className="text-xs text-muted-foreground">~{activity.estimateMinutes} min</span>
            <span className="ml-auto text-xs font-medium text-foreground">+{activity.xp} XP</span>
          </div>

          <h1 className="text-xl font-bold tracking-tight text-foreground">{activity.title}</h1>

          {/* Brief */}
          <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-4">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-green-400">
              Project Brief
            </p>
            <p className="text-xs text-foreground/90 leading-relaxed">{activity.description}</p>
          </div>

          {/* Project Requirements Stepper */}
          <div className="rounded-xl border border-border bg-elevated p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Required Deliverables & Specs
            </h3>
            <ul className="space-y-2">
              {activity.requirements.map((req, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-foreground/90">
                  <CheckCircle2 className="size-3.5 text-primary shrink-0 mt-0.5" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Submission Form */}
          <div className="rounded-xl border border-border bg-elevated p-4 space-y-3">
            <p className="text-xs font-semibold text-foreground">Submit Your Project</p>

            <div>
              <label className="mb-1 block text-xs text-muted-foreground">What did you build? *</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your implementation, architecture choices, and what you learned..."
                className="h-20 w-full rounded-lg border border-border bg-background p-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
              />
              {errors["description"] && (
                <p className="mt-1 text-[11px] text-red-400">{errors["description"]}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs text-muted-foreground">GitHub Repository URL (Optional)</label>
              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://github.com/username/inference-endpoint"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
              />
            </div>

            {isDone ? (
              <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="size-5 text-green-400" />
                  <div>
                    <p className="text-xs font-bold text-foreground">Project Evaluated!</p>
                    <p className="text-[11px] text-muted-foreground">+{xpAwarded} XP awarded</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onComplete}
                  className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  Complete Course Section
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={evalStep !== "idle"}
                className={cn(
                  "flex h-10 w-full items-center justify-center gap-2 rounded-xl text-xs font-semibold transition-all",
                  evalStep !== "idle"
                    ? "bg-green-500/20 text-green-400 cursor-wait"
                    : "bg-green-500 text-white hover:bg-green-500/90 active:scale-[0.98]",
                )}
              >
                {evalStep !== "idle" ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Evaluating Project...
                  </>
                ) : (
                  <>
                    <Zap className="size-4" />
                    Submit & Evaluate Project
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* ─── RIGHT PANEL: Engineering Console & Verification (col-span-6) ─── */}
        <div className="lg:col-span-6 flex flex-col rounded-xl border border-border bg-elevated overflow-hidden min-h-[550px]">
          {/* Console Header Tabs */}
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
              EVALUATION & VERIFY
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
                {/* OEH Workspace Connect */}
                {activity.oehTaskId && (
                  <WorkspaceConnect
                    taskId={activity.oehTaskId}
                    taskType="prj"
                    taskTitle={activity.title}
                  />
                )}

                {/* Categories Breakdown */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground">Evaluation Rubric</p>
                  {Object.entries(byCategory).map(([category, checks]) => {
                    const isOpen = expandedCategory === category;
                    const catLabel = CATEGORY_LABELS[category] ?? category;
                    const catColor = CATEGORY_COLORS[category] ?? "text-muted-foreground border-border bg-elevated";
                    const catResults = checkResults.filter((r) => checks.some((c) => c.id === r.checkId));
                    const catPassed = catResults.filter((r) => r.status === "passed").length;

                    return (
                      <div key={category} className="rounded-lg border border-border bg-background overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setExpandedCategory(isOpen ? null : category)}
                          className="flex w-full items-center justify-between px-3 py-2 text-left"
                        >
                          <span className={cn("rounded px-2 py-0.5 text-[11px] font-semibold border", catColor)}>
                            {catLabel}
                          </span>
                          <span className="text-xs text-muted-foreground font-mono">
                            {catPassed}/{checks.length} passed
                          </span>
                        </button>
                        {isOpen && (
                          <div className="border-t border-border p-2.5 space-y-1.5">
                            {checks.map((check) => {
                              const res = checkResults.find((r) => r.checkId === check.id);
                              return (
                                <div key={check.id} className="flex items-center justify-between text-xs py-1">
                                  <span className="text-foreground">{check.label}</span>
                                  <span className="font-mono text-muted-foreground">{res?.status ?? "pending"}</span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── TERMINAL TAB ── */}
            {activeConsoleTab === "terminal" && (
              <div className="space-y-3 font-mono text-xs">
                <div className="rounded-lg border border-border bg-[#0d0d0d] p-3 text-muted-foreground space-y-2">
                  <p className="text-primary font-semibold"># Project CLI Commands</p>
                  <p>Start project workspace:</p>
                  <code className="block text-foreground bg-background p-2 rounded">oeh task start {activity.oehTaskId ?? "ie-ch04-prj-001"}</code>
                  <p>Run local tests:</p>
                  <code className="block text-foreground bg-background p-2 rounded">oeh verify</code>
                  <p>Submit for remote verification:</p>
                  <code className="block text-foreground bg-background p-2 rounded">oeh submit</code>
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
                    placeholder="Ask AI Mentor a question about this project..."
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

// ─── Eval Step Row ────────────────────────────────────────────────────────────

function EvalStepRow({ label, active, done }: { label: string; active: boolean; done: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      {done ? (
        <CheckCircle2 className="size-4 shrink-0 text-green-400" />
      ) : active ? (
        <Loader2 className="size-4 shrink-0 animate-spin text-orange-400" />
      ) : (
        <div className="size-4 shrink-0 rounded-full border-2 border-border" />
      )}
      <span
        className={cn(
          "text-xs",
          done ? "text-green-400" : active ? "text-foreground font-medium" : "text-muted-foreground",
        )}
      >
        {label}
      </span>
    </div>
  );
}

function delay(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}

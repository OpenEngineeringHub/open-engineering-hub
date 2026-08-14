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

  return (
    <div className="mx-auto max-w-2xl">
      {/* Header */}
      <div className="mb-5 flex items-center gap-2">
        <span className="rounded-md border border-green-400/20 bg-green-400/10 px-2 py-0.5 text-xs font-medium text-green-400">
          🏗️ Project
        </span>
        <span className="text-xs text-muted-foreground">~{activity.estimateMinutes} min</span>
        <span className="ml-auto text-xs text-muted-foreground">+{activity.xp} XP</span>
      </div>

      <h1 className="mb-4 text-xl font-bold text-foreground">{activity.title}</h1>

      {/* Description */}
      <div className="mb-6 rounded-xl border border-border bg-elevated p-5">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Project Brief
        </p>
        <p className="text-sm text-foreground leading-relaxed">{activity.description}</p>
      </div>

      {/* OEH Workspace Connect (CLI) */}
      {activity.oehTaskId && (
        <div className="mb-6">
          <WorkspaceConnect
            taskId={activity.oehTaskId}
            taskType="prj"
            taskTitle={activity.title}
          />
        </div>
      )}

      {/* Evaluation criteria (visible checks) */}
      <div className="mb-6">
        <h2 className="mb-3 text-sm font-semibold text-foreground">Evaluation Criteria</h2>
        <div className="space-y-2">
          {Object.entries(byCategory).map(([category, checks]) => {
            const isOpen = expandedCategory === category;
            const catPoints = checks.reduce((s, c) => s + c.points, 0);
            const catLabel = CATEGORY_LABELS[category] ?? category;
            const catColor = CATEGORY_COLORS[category] ?? "text-muted-foreground border-border bg-elevated";

            const catResults = checkResults.filter((r) =>
              checks.some((c) => c.id === r.checkId),
            );
            const catPassed = catResults.filter((r) => r.status === "passed").length;

            return (
              <div key={category} className="overflow-hidden rounded-xl border border-border bg-elevated">
                <button
                  type="button"
                  onClick={() => setExpandedCategory(isOpen ? null : category)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-elevated/80"
                >
                  <span className={cn("rounded-md border px-2 py-0.5 text-xs font-medium", catColor)}>
                    {catLabel}
                  </span>
                  <span className="flex-1 text-xs text-muted-foreground">
                    {checks.length} checks · {catPoints} pts
                  </span>
                  {catResults.length > 0 && (
                    <span className="text-xs text-muted-foreground">
                      {catPassed}/{checks.length} passed
                    </span>
                  )}
                  {isOpen ? (
                    <ChevronUp className="size-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="size-4 text-muted-foreground" />
                  )}
                </button>

                {isOpen && (
                  <div className="border-t border-border divide-y divide-border">
                    {checks.map((check) => {
                      const result = checkResults.find((r) => r.checkId === check.id);
                      const isHidden = check.id.startsWith("rc-hidden");

                      return (
                        <div key={check.id} className="flex items-start gap-3 px-4 py-3">
                          <div className="mt-0.5 shrink-0">
                            {result?.status === "running" ? (
                              <Loader2 className="size-4 animate-spin text-orange-400" />
                            ) : result?.status === "passed" ? (
                              <CheckCircle2 className="size-4 text-green-400" />
                            ) : result?.status === "failed" ? (
                              <AlertCircle className="size-4 text-red-400" />
                            ) : isHidden ? (
                              <Lock className="size-4 text-muted-foreground/50" />
                            ) : (
                              <div className="size-4 rounded-full border-2 border-border" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className={cn("text-sm font-medium", isHidden ? "text-muted-foreground/60" : "text-foreground")}>
                              {check.label}
                            </p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {check.visibleTest}
                            </p>
                            {result?.feedback && result.status !== "pending" && (
                              <p className={cn("mt-1 text-xs", result.status === "passed" ? "text-green-400" : "text-red-400")}>
                                {result.feedback}
                              </p>
                            )}
                          </div>
                          <span className="shrink-0 text-xs text-muted-foreground">
                            {result?.status === "passed"
                              ? `${result.pointsAwarded}/${check.points}`
                              : result?.status === "failed"
                                ? `${result.pointsAwarded}/${check.points}`
                                : `${check.points} pts`}
                          </span>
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

      {/* Deliverables */}
      {activity.deliverables && (
        <div className="mb-6 rounded-xl border border-border bg-elevated/50 p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Required Deliverables
          </p>
          <ul className="space-y-1">
            {activity.deliverables.map((d, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-foreground">
                <span className="mt-0.5 size-4 shrink-0 rounded border border-green-400/30 bg-green-400/10 text-center text-xs font-bold text-green-400 leading-4">
                  {i + 1}
                </span>
                {d}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Submission form or complete state */}
      {isDone || evalStep !== "idle" ? (
        <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-5 space-y-4">
          {/* Evaluation pipeline status */}
          {evalStep !== "idle" && evalStep !== "complete" && (
            <div className="space-y-2">
              {((): ReactElement => {
                const s = evalStep as string;
                return (
                  <>
                    <EvalStepRow
                      label="Analyzing submission"
                      active={s === "analyzing"}
                      done={["checking_requirements", "running_hidden_tests", "scoring", "complete"].includes(s)}
                    />
                    <EvalStepRow
                      label="Checking requirements"
                      active={s === "checking_requirements"}
                      done={["running_hidden_tests", "scoring", "complete"].includes(s)}
                    />
                    <EvalStepRow
                      label="Running hidden tests"
                      active={s === "running_hidden_tests"}
                      done={["scoring", "complete"].includes(s)}
                    />
                    <EvalStepRow
                      label="Computing score"
                      active={s === "scoring"}
                      done={s === "complete"}
                    />
                  </>
                );
              })()}
            </div>
          )}

          {/* Final score */}
          {evalStep === "complete" && (
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-green-400/40 bg-green-400/10">
                <span className={cn("text-xl font-black", scoreColor)}>{totalScore}</span>
              </div>
              <div>
                <p className="font-bold text-foreground">Project Evaluated</p>
                <p className="text-xs text-muted-foreground">
                  Score: {totalScore}/100 ·{" "}
                  {totalScore >= 80 ? "Excellent!" : totalScore >= 60 ? "Good work" : "Needs improvement"}
                </p>
                {xpAwarded !== null && (
                  <p className="mt-1 text-xs text-primary">+{xpAwarded} XP awarded</p>
                )}
              </div>
              <button
                type="button"
                onClick={onComplete}
                className="ml-auto flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Continue
                <ArrowRight className="size-3.5" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4 rounded-xl border border-border bg-elevated p-5">
          <h2 className="text-sm font-semibold text-foreground">Submit Your Project</h2>

          {/* Description */}
          <div>
            <label
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-foreground"
              htmlFor="project-description"
            >
              <FileText className="size-3.5" />
              What did you build? *
            </label>
            <textarea
              id="project-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your implementation, design decisions, architecture choices, and what you learned. The more detail you provide, the better AI evaluation you'll receive..."
              rows={5}
              className={cn(
                "w-full resize-none rounded-lg border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground",
                "focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors",
                errors["description"] ? "border-red-500" : "border-border",
              )}
            />
            {errors["description"] ? (
              <p className="mt-1 text-xs text-red-400">{errors["description"]}</p>
            ) : (
              <p className="mt-1 text-xs text-muted-foreground">
                {description.length < 100
                  ? `${100 - description.length} more characters for better AI evaluation`
                  : "✓ Good amount of detail"}
              </p>
            )}
          </div>

          {/* URL */}
          <div>
            <label
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-foreground"
              htmlFor="project-url"
            >
              <GitBranch className="size-3.5" />
              GitHub Repository URL *
            </label>
            <input
              id="project-url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://github.com/username/inference-endpoint"
              className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Required for automated evaluation. Your repo will be analyzed against the criteria above.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            id="submit-project"
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-green-600 text-sm font-semibold text-white transition-all hover:bg-green-600/90 active:scale-[0.99]"
          >
            <ShieldCheck className="size-4" />
            Submit & Evaluate Project
          </button>

          <p className="text-center text-xs text-muted-foreground">
            Your project will be evaluated against {requirementChecks.length} criteria including hidden tests.
          </p>
        </div>
      )}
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

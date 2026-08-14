import { useState } from "react";
import type { QuizActivity as TQuizActivity } from "@/lib/types/course";
import { useUserStore } from "@/store/user-store";
import { CheckCircle2, XCircle, ArrowRight, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  activity: TQuizActivity;
  courseId: string;
  chapterId: string;
  onComplete: () => void;
};

type QuizState = "unanswered" | "submitted" | "passed" | "failed";

export function QuizActivityView({ activity, courseId, chapterId, onComplete }: Props) {
  const submitQuiz = useUserStore((s) => s.submitQuiz);
  const getActivityStatus = useUserStore((s) => s.getActivityStatus);

  const ap = getActivityStatus(activity.id);
  const alreadyPassed = ap?.status === "completed";

  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizState, setQuizState] = useState<QuizState>(alreadyPassed ? "passed" : "unanswered");
  const [result, setResult] = useState<{
    score: number;
    passed: boolean;
    xp: number;
    correctAnswers: number[];
  } | null>(
    alreadyPassed
      ? {
          score: ap.score ?? 1,
          passed: true,
          xp: 0,
          correctAnswers: activity.questions.map((q) => q.correctIndex),
        }
      : null,
  );

  const allAnswered = activity.questions.every((q) => selectedAnswers[q.id] !== undefined);

  function handleSelect(questionId: string, optionIdx: number) {
    if (quizState !== "unanswered") return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  }

  function handleSubmit() {
    if (!allAnswered) return;

    const answers = activity.questions.map((q) => selectedAnswers[q.id] ?? -1);
    const correctCount = activity.questions.filter(
      (q, i) => selectedAnswers[q.id] === q.correctIndex,
    ).length;
    const score = correctCount / activity.questions.length;
    const passed = score >= activity.passThreshold;

    const { xpEvent } = submitQuiz({
      activityId: activity.id,
      chapterId,
      courseId,
      answers,
      score,
      passed,
    });

    setResult({
      score,
      passed,
      xp: xpEvent.xp,
      correctAnswers: activity.questions.map((q) => q.correctIndex),
    });
    setQuizState(passed ? "passed" : "failed");
  }

  function handleRetry() {
    setSelectedAnswers({});
    setQuizState("unanswered");
    setResult(null);
  }

  return (
    <div className="mx-auto max-w-2xl">
      {/* Header */}
      <div className="mb-6 flex items-center gap-2">
        <span className="rounded-md border border-yellow-400/20 bg-yellow-400/10 px-2 py-0.5 text-xs font-medium text-yellow-400">
          🧠 Quiz
        </span>
        <span className="text-xs text-muted-foreground">
          {activity.questions.length} questions · Pass at {Math.round(activity.passThreshold * 100)}
          %
        </span>
        <span className="ml-auto text-xs text-muted-foreground">+{activity.xp} XP</span>
      </div>

      <h1 className="mb-6 text-xl font-bold text-foreground">{activity.title}</h1>

      {/* Result banner */}
      {result && (
        <div
          className={cn(
            "mb-6 flex items-center gap-3 rounded-xl border p-4",
            result.passed
              ? "border-green-500/30 bg-green-500/10"
              : "border-red-500/30 bg-red-500/10",
          )}
        >
          {result.passed ? (
            <CheckCircle2 className="size-5 shrink-0 text-green-400" strokeWidth={2} />
          ) : (
            <XCircle className="size-5 shrink-0 text-red-400" strokeWidth={2} />
          )}
          <div className="flex-1">
            <p
              className={cn(
                "text-sm font-semibold",
                result.passed ? "text-green-300" : "text-red-300",
              )}
            >
              {result.passed ? "Quiz Passed!" : "Not quite — try again"}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Score: {Math.round(result.score * 100)}% ·{" "}
              {Math.round(result.score * activity.questions.length)}/{activity.questions.length}{" "}
              correct
              {result.passed && result.xp > 0 && ` · +${result.xp} XP`}
            </p>
          </div>
          {!result.passed && (
            <button
              type="button"
              onClick={handleRetry}
              className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <RotateCcw className="size-3" />
              Retry
            </button>
          )}
          {result.passed && (
            <button
              type="button"
              onClick={onComplete}
              className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Continue
              <ArrowRight className="size-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Questions */}
      <div className="space-y-6">
        {activity.questions.map((question, qIdx) => {
          const selected = selectedAnswers[question.id];
          const submitted = quizState !== "unanswered";
          const isCorrect = submitted && selected === question.correctIndex;
          const isWrong = submitted && selected !== undefined && selected !== question.correctIndex;

          return (
            <div key={question.id} className="rounded-xl border border-border bg-elevated p-5">
              {/* Question */}
              <p className="mb-4 text-sm font-semibold text-foreground">
                <span className="mr-2 font-mono text-muted-foreground">{qIdx + 1}.</span>
                {question.text}
              </p>

              {/* Options */}
              <div className="space-y-2">
                {question.options.map((option, optIdx) => {
                  const isSelected = selected === optIdx;
                  const isTheCorrect = result?.correctAnswers[qIdx] === optIdx;
                  const showCorrect = submitted && isTheCorrect;
                  const showWrong = submitted && isSelected && !isTheCorrect;

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelect(question.id, optIdx)}
                      disabled={submitted}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-lg border p-3 text-left text-sm transition-all",
                        !submitted &&
                          !isSelected &&
                          "border-border bg-background hover:border-border-strong hover:bg-elevated",
                        !submitted && isSelected && "border-primary bg-primary/10",
                        submitted &&
                          showCorrect &&
                          "border-green-500/50 bg-green-500/10 text-green-300",
                        submitted && showWrong && "border-red-500/50 bg-red-500/10 text-red-300",
                        submitted &&
                          !showCorrect &&
                          !showWrong &&
                          "border-border bg-background opacity-50",
                        submitted && "cursor-default",
                      )}
                    >
                      {/* Radio indicator */}
                      <span
                        className={cn(
                          "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border-2",
                          !submitted && isSelected ? "border-primary bg-primary" : "border-current",
                          submitted && showCorrect && "border-green-400 bg-green-400",
                          submitted && showWrong && "border-red-400 bg-red-400",
                        )}
                      >
                        {((submitted && isTheCorrect) || (!submitted && isSelected)) && (
                          <span className="size-1.5 rounded-full bg-white" />
                        )}
                      </span>
                      <span className="flex-1">{option}</span>
                      {submitted && showCorrect && (
                        <CheckCircle2
                          className="mt-0.5 size-4 shrink-0 text-green-400"
                          strokeWidth={2}
                        />
                      )}
                      {submitted && showWrong && (
                        <XCircle className="mt-0.5 size-4 shrink-0 text-red-400" strokeWidth={2} />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation */}
              {submitted && question.explanation && (
                <div className="mt-3 rounded-lg border border-border bg-background/50 p-3">
                  <p className="text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">Explanation: </span>
                    {question.explanation}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Submit */}
      {quizState === "unanswered" && (
        <div className="mt-6 border-t border-border pt-6">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              {Object.keys(selectedAnswers).length}/{activity.questions.length} answered
            </p>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!allAnswered}
              id="submit-quiz"
              className={cn(
                "flex h-10 items-center gap-2 rounded-lg px-6 text-sm font-semibold transition-all",
                allAnswered
                  ? "bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.99]"
                  : "cursor-not-allowed border border-border text-muted-foreground",
              )}
            >
              Submit Quiz
              <ArrowRight className="size-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

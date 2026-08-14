import { useState } from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useFocusable } from "./lesson-focus";
import { lessonQuestions } from "@/lib/content/lessons";

/** Scenario-driven checkpoint. Submit, then reveal reasoning. */
export function Quiz() {
  return (
    <div className="grid gap-10">
      {lessonQuestions.map((q) => (
        <Question key={q.id} q={q} />
      ))}
    </div>
  );
}

function Question({ q }: { q: (typeof lessonQuestions)[number] }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const focusable = useFocusable({ kind: "quiz", id: q.id, label: q.prompt });

  return (
    <div {...focusable}>
      <p className="type-label text-muted-foreground">{q.scenario}</p>
      <p className="mt-2 type-doc-body text-foreground">{q.prompt}</p>

      <div className="mt-4 grid gap-1" role="radiogroup" aria-label={q.prompt}>
        {q.options.map((o, i) => {
          const correct = submitted && i === q.answer;
          const wrong = submitted && picked === i && i !== q.answer;
          return (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={picked === i}
              onClick={() => !submitted && setPicked(i)}
              className={cn(
                "flex items-center gap-3 rounded-control border px-3 py-2 text-left type-doc-body transition-colors duration-150",
                !submitted && picked === i && "border-primary/60 bg-primary/5 text-foreground",
                !submitted &&
                  picked !== i &&
                  "border-border hover:border-border-strong hover:bg-elevated/60",
                correct && "border-primary/60 bg-primary/10 text-primary",
                wrong && "border-danger/60 bg-danger/10 text-danger",
              )}
            >
              <span className="shrink-0 type-cli text-muted-foreground">
                {String.fromCharCode(65 + i)}
              </span>
              <span className="min-w-0 flex-1">{o}</span>
              {correct && <Check className="size-4 shrink-0" strokeWidth={2.2} />}
              {wrong && <X className="size-4 shrink-0" strokeWidth={2.2} />}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={picked === null || submitted}
          onClick={() => setSubmitted(true)}
          className="inline-flex h-8 items-center rounded-control bg-primary px-3 type-button text-primary-foreground transition-opacity duration-150 disabled:opacity-40"
        >
          Submit
        </button>
        {submitted && (
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setPicked(null);
            }}
            className="type-caption underline-offset-4 hover:underline"
          >
            Reset
          </button>
        )}
      </div>

      {submitted && (
        <p className="mt-4 border-l-2 border-l-border pl-4 type-doc-body">{q.explanation}</p>
      )}
    </div>
  );
}

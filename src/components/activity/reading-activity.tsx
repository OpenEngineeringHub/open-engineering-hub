import { useState } from "react";
import type { ReadingActivity as TReadingActivity } from "@/lib/types/course";
import { useUserStore } from "@/store/user-store";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  activity: TReadingActivity;
  courseId: string;
  chapterId: string;
  onComplete: () => void;
};

export function ReadingActivityView({ activity, courseId, chapterId, onComplete }: Props) {
  const getActivityStatus = useUserStore((s) => s.getActivityStatus);
  const completeReading = useUserStore((s) => s.completeReading);
  const [completing, setCompleting] = useState(false);
  const [xpAwarded, setXpAwarded] = useState<number | null>(null);

  const ap = getActivityStatus(activity.id);
  const isDone = ap?.status === "completed";

  function handleComplete() {
    if (isDone || completing) return;
    setCompleting(true);
    const xpEvent = completeReading({ activityId: activity.id, chapterId, courseId });
    setXpAwarded(xpEvent.xp);
    setTimeout(() => {
      onComplete();
    }, 1200);
  }

  return (
    <div className="mx-auto max-w-2xl">
      {/* Header */}
      <div className="mb-6 flex items-center gap-2">
        <span className="rounded-md border border-blue-400/20 bg-blue-400/10 px-2 py-0.5 text-xs font-medium text-blue-400">
          📖 Reading
        </span>
        <span className="text-xs text-muted-foreground">~{activity.estimateMinutes} min</span>
        <span className="ml-auto text-xs text-muted-foreground">+{activity.xp} XP</span>
      </div>

      <h1 className="mb-6 text-xl font-bold text-foreground">{activity.title}</h1>

      {/* Content rendered as simple markdown-like content */}
      <div className="prose-custom space-y-4 text-sm leading-relaxed text-foreground">
        <MarkdownContent content={activity.content} />
      </div>

      {/* Complete button */}
      <div className="mt-10 border-t border-border pt-6">
        {isDone || xpAwarded !== null ? (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-primary">
              <CheckCircle2 className="size-5" strokeWidth={2} />
              <span className="font-semibold">Reading complete!</span>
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
            id="mark-reading-complete"
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 active:scale-[0.99]"
          >
            <CheckCircle2 className="size-4" />
            Mark as Complete
          </button>
        )}
      </div>
    </div>
  );
}

/** Very simple markdown renderer — handles headings, bold, code, lists, tables */
function MarkdownContent({ content }: { content: string }) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i]!;

    if (line.startsWith("```")) {
      // Code block
      const lang = line.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i]!.startsWith("```")) {
        codeLines.push(lines[i]!);
        i++;
      }
      elements.push(
        <pre
          key={i}
          className="my-4 overflow-x-auto rounded-lg border border-border bg-elevated px-4 py-3 font-mono text-xs text-foreground"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>,
      );
    } else if (line.startsWith("## ")) {
      elements.push(
        <h2 key={i} className="mt-6 mb-3 text-base font-semibold text-foreground">
          {renderInline(line.slice(3))}
        </h2>,
      );
    } else if (line.startsWith("### ")) {
      elements.push(
        <h3 key={i} className="mt-4 mb-2 text-sm font-semibold text-foreground">
          {renderInline(line.slice(4))}
        </h3>,
      );
    } else if (line.startsWith("---")) {
      elements.push(<hr key={i} className="my-6 border-border" />);
    } else if (line.startsWith("| ")) {
      // Table
      const tableLines: string[] = [line];
      i++;
      while (i < lines.length && lines[i]!.startsWith("|")) {
        tableLines.push(lines[i]!);
        i++;
      }
      elements.push(<SimpleTable key={i} lines={tableLines} />);
      continue;
    } else if (line.match(/^[-*] /)) {
      // Unordered list
      const listItems: string[] = [line.slice(2)];
      i++;
      while (i < lines.length && lines[i]!.match(/^[-*] /)) {
        listItems.push(lines[i]!.slice(2));
        i++;
      }
      elements.push(
        <ul key={i} className="my-3 space-y-1.5 pl-4">
          {listItems.map((item, j) => (
            <li key={j} className="flex items-start gap-2 text-sm text-foreground">
              <span className="mt-1.5 size-1 shrink-0 rounded-full bg-primary" />
              {renderInline(item)}
            </li>
          ))}
        </ul>,
      );
      continue;
    } else if (line.trim() === "") {
      // empty line — skip
    } else {
      elements.push(
        <p key={i} className="my-2 text-sm leading-relaxed text-foreground/90">
          {renderInline(line)}
        </p>,
      );
    }

    i++;
  }

  return <>{elements}</>;
}

function SimpleTable({ lines }: { lines: string[] }) {
  const rows = lines.map((l) =>
    l
      .split("|")
      .slice(1, -1)
      .map((cell) => cell.trim()),
  );
  const header = rows[0] ?? [];
  const body = rows.slice(2); // skip separator row

  return (
    <div className="my-4 overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-border bg-elevated/50">
            {header.map((cell, j) => (
              <th key={j} className="px-3 py-2 text-left font-semibold text-foreground">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, i) => (
            <tr key={i} className="border-b border-border last:border-0">
              {row.map((cell, j) => (
                <td key={j} className="px-3 py-2 text-muted-foreground">
                  {renderInline(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function renderInline(text: string): React.ReactNode {
  // Bold: **text**
  // Code: `text`
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded border border-border bg-elevated px-1 py-0.5 font-mono text-xs text-primary"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

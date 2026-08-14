import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Extremely small heuristic tokenizer — good enough for a lab editor surface. */
const KEYWORDS = new Set([
  "from",
  "import",
  "as",
  "def",
  "return",
  "if",
  "else",
  "elif",
  "for",
  "while",
  "class",
  "None",
  "True",
  "False",
  "and",
  "or",
  "not",
  "in",
  "is",
  "try",
  "except",
  "with",
  "lambda",
  "pass",
  "raise",
  "yield",
  "async",
  "await",
]);

function tokenizeLine(line: string, key: string) {
  const nodes: ReactNode[] = [];
  const re =
    /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d[\d_.]*\b)|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|(.)/g;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(line))) {
    const [, comment, str, num, word, space, other] = m;
    const k = `${key}-${i++}`;
    if (comment)
      nodes.push(
        <span key={k} className="text-muted-foreground/70">
          {comment}
        </span>,
      );
    else if (str)
      nodes.push(
        <span key={k} className="text-primary">
          {str}
        </span>,
      );
    else if (num)
      nodes.push(
        <span key={k} className="text-accent">
          {num}
        </span>,
      );
    else if (word)
      nodes.push(
        <span key={k} className={KEYWORDS.has(word) ? "text-info" : "text-terminal-foreground/90"}>
          {word}
        </span>,
      );
    else if (space) nodes.push(space);
    else if (other) nodes.push(other);
  }
  return nodes;
}

export function CodePane({ code, className }: { code: string; className?: string | undefined }) {
  const lines = code.split("\n");
  return (
    <div className={cn("flex min-w-0 font-mono", className)}>
      <div
        aria-hidden
        className="select-none border-r border-border/60 px-3 py-3 text-right type-cli text-terminal-foreground/30"
      >
        {lines.map((_, i) => (
          <div key={i} className="leading-6">
            {i + 1}
          </div>
        ))}
      </div>
      <pre className="min-w-0 flex-1 overflow-x-auto px-4 py-3">
        <code className="type-cli whitespace-pre leading-6">
          {lines.map((line, i) => (
            <div key={i}>{tokenizeLine(line, String(i))}</div>
          ))}
        </code>
      </pre>
    </div>
  );
}

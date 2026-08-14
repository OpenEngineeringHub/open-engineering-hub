import { useState, type ReactNode } from "react";
import {
  Check,
  ChevronRight,
  CircleDot,
  Copy,
  Download,
  Maximize2,
  Search,
  SplitSquareHorizontal,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { labFiles, type LabFile } from "@/lib/content/lab-workspace";
import { useLab } from "./lab-context";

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

function tokenize(line: string) {
  const nodes: ReactNode[] = [];
  const re =
    /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d[\d_.]*\b)|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|(.)/g;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(line))) {
    const [, comment, str, num, word, space, other] = m;
    const k = i++;
    if (comment)
      nodes.push(
        <span key={k} className="text-terminal-foreground/40">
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
    else nodes.push(<span key={k}>{space ?? other}</span>);
  }
  return nodes;
}

function fileOf(path: string): LabFile {
  return labFiles.find((f) => f.path === path) ?? labFiles[0]!;
}

/** VS Code-class editor surface: tabs, breadcrumbs, gutter, minimap, diagnostics. */
export function LabEditor() {
  const { openFiles, activeFile, openFile, closeFile, layout, toggle, setMode } = useLab();
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const file = fileOf(activeFile);

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-terminal">
      {/* Tab strip */}
      <div className="flex h-9 shrink-0 items-center border-b border-border/60 bg-surface/40">
        <div className="scroll-region flex min-w-0 flex-1 items-stretch overflow-x-auto">
          {openFiles.map((p) => {
            const f = fileOf(p);
            const active = p === activeFile;
            return (
              <div
                key={p}
                className={cn(
                  "group flex shrink-0 items-center gap-2 border-r border-border/60 px-3 type-cli transition-colors duration-150",
                  active
                    ? "bg-terminal text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <button type="button" onClick={() => openFile(p)} className="max-w-[16ch] truncate">
                  {f.path}
                </button>
                {f.git === "modified" && (
                  <CircleDot className="size-2.5 shrink-0 text-warning" strokeWidth={3} />
                )}
                <button
                  type="button"
                  aria-label={`Close ${f.path}`}
                  onClick={() => closeFile(p)}
                  className="rounded p-0.5 opacity-0 transition-opacity duration-150 hover:bg-elevated group-hover:opacity-100"
                >
                  <X className="size-3" strokeWidth={2} />
                </button>
              </div>
            );
          })}
        </div>
        <div className="flex shrink-0 items-center gap-0.5 px-2">
          <IconBtn label="Find" onClick={() => setSearchOpen((s) => !s)} icon={Search} />
          <IconBtn
            label="Split editor"
            onClick={() => toggle("split")}
            icon={SplitSquareHorizontal}
            active={layout.split}
          />
          <IconBtn
            label="Copy file"
            onClick={() => void navigator.clipboard?.writeText(file.code)}
            icon={Copy}
          />
          <IconBtn label="Download" onClick={() => undefined} icon={Download} />
          <IconBtn label="Fullscreen" onClick={() => toggle("inspector")} icon={Maximize2} />
        </div>
      </div>

      {/* Breadcrumbs */}
      <div className="flex h-7 shrink-0 items-center gap-1 border-b border-border/40 px-3 type-caption">
        <span>{file.dir}</span>
        <ChevronRight className="size-3" strokeWidth={2} />
        <span className="text-foreground/80">{file.path}</span>
        <ChevronRight className="size-3" strokeWidth={2} />
        <span>{file.language}</span>
        <span className="ml-auto type-cli text-muted-foreground">
          {file.diagnostics?.length ?? 0} problems
        </span>
      </div>

      {searchOpen && (
        <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border/60 bg-surface/40 px-3">
          <Search className="size-3.5 shrink-0 text-muted-foreground" strokeWidth={1.9} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find in file"
            aria-label="Find in file"
            className="min-w-0 flex-1 bg-transparent type-cli text-foreground outline-none placeholder:text-muted-foreground"
          />
          <input
            placeholder="Replace"
            aria-label="Replace"
            className="hidden min-w-0 flex-1 bg-transparent type-cli text-foreground outline-none placeholder:text-muted-foreground sm:block"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close find"
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="size-3.5" strokeWidth={2} />
          </button>
        </div>
      )}

      <div className={cn("flex min-h-0 flex-1", layout.split && "divide-x divide-border/60")}>
        <EditorPane file={file} query={query} onFocus={() => setMode("code")} />
        {layout.split && (
          <EditorPane
            file={fileOf(openFiles.find((p) => p !== activeFile) ?? "config.json")}
            query=""
            onFocus={() => setMode("code")}
          />
        )}
      </div>

      {/* Status strip */}
      <div className="flex h-6 shrink-0 items-center gap-4 border-t border-border/60 bg-surface/40 px-3 type-cli text-muted-foreground">
        <span>Ln 21, Col 4</span>
        <span>Spaces: 4</span>
        <span>UTF-8</span>
        <span>{file.language}</span>
        <span className="ml-auto flex items-center gap-1 text-primary">
          <Check className="size-3" strokeWidth={2.5} /> env ready
        </span>
      </div>
    </div>
  );
}

function EditorPane({
  file,
  query,
  onFocus,
}: {
  file: LabFile;
  query: string;
  onFocus: () => void;
}) {
  const lines = file.code.split("\n");
  const diag = new Map((file.diagnostics ?? []).map((d) => [d.line, d]));
  const inline = new Map((file.inline ?? []).map((d) => [d.line, d.result]));

  return (
    <div className="relative flex min-w-0 flex-1" onMouseEnter={onFocus} onFocusCapture={onFocus}>
      <div className="scroll-region min-w-0 flex-1 py-2 font-mono">
        {lines.map((line, i) => {
          const n = i + 1;
          const d = diag.get(n);
          const hit = query.length > 1 && line.toLowerCase().includes(query.toLowerCase());
          return (
            <div key={n}>
              <div
                className={cn(
                  "group flex items-start gap-3 px-3 leading-6",
                  hit && "bg-warning/10",
                  d?.level === "error" && "bg-danger/8",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "w-9 shrink-0 select-none text-right type-cli",
                    d ? "text-foreground/60" : "text-terminal-foreground/25",
                  )}
                >
                  {n}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "mt-1.5 h-4 w-0.5 shrink-0 rounded-full",
                    file.git === "modified" && n > 10 && n < 16
                      ? "bg-warning/70"
                      : "bg-transparent",
                    file.git === "added" && "bg-primary/60",
                  )}
                />
                <code className="min-w-0 flex-1 whitespace-pre type-cli">
                  {tokenize(line)}
                  {inline.has(n) && (
                    <span className="ml-4 rounded bg-elevated/40 px-1.5 type-cli text-accent/80">
                      {inline.get(n)}
                    </span>
                  )}
                </code>
              </div>
              {d && (
                <p
                  className={cn(
                    "ml-[4.25rem] mr-3 border-l-2 py-0.5 pl-2 type-caption",
                    d.level === "error"
                      ? "border-danger text-danger"
                      : "border-warning text-warning",
                  )}
                >
                  {d.message}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Minimap */}
      <div
        aria-hidden
        className="hidden w-14 shrink-0 border-l border-border/40 px-1.5 py-2 xl:block"
      >
        {lines.map((line, i) => (
          <div
            key={i}
            className="mb-[2px] h-[2px] rounded-full bg-terminal-foreground/20"
            style={{ width: `${Math.min(100, line.trim().length * 2.2)}%` }}
          />
        ))}
      </div>
    </div>
  );
}

function IconBtn({
  label,
  icon: Icon,
  onClick,
  active,
}: {
  label: string;
  icon: typeof Search;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active ?? false}
      onClick={onClick}
      className={cn(
        "rounded-md p-1.5 transition-colors duration-150",
        active
          ? "bg-elevated text-foreground"
          : "text-muted-foreground hover:bg-elevated hover:text-foreground",
      )}
    >
      <Icon className="size-3.5" strokeWidth={1.9} />
    </button>
  );
}

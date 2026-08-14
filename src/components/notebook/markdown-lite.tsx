import { Fragment } from "react";
import { cn } from "@/lib/utils";

/** A small, dependency-free renderer for the note format used in this app. */
export function MarkdownLite({ text }: { text: string }) {
  const blocks = splitBlocks(text);
  return (
    <div className="grid gap-4">
      {blocks.map((block, i) => (
        <Fragment key={i}>{renderBlock(block)}</Fragment>
      ))}
    </div>
  );
}

type Block =
  | { type: "code"; lang: string; code: string }
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "quote"; text: string }
  | { type: "table"; rows: string[][] }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "para"; text: string };

function splitBlocks(text: string): Block[] {
  const lines = text.split("\n");
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i] ?? "";
    if (line.trim() === "") {
      i++;
      continue;
    }
    if (line.startsWith("```")) {
      const lang = line.slice(3).trim();
      const code: string[] = [];
      i++;
      while (i < lines.length && !(lines[i] ?? "").startsWith("```")) {
        code.push(lines[i] ?? "");
        i++;
      }
      i++;
      blocks.push({ type: "code", lang, code: code.join("\n") });
      continue;
    }
    if (line.startsWith("## ")) {
      blocks.push({ type: "heading", level: 2, text: line.slice(3) });
      i++;
      continue;
    }
    if (line.startsWith("### ")) {
      blocks.push({ type: "heading", level: 3, text: line.slice(4) });
      i++;
      continue;
    }
    if (line.startsWith("> ")) {
      const quote: string[] = [];
      while (i < lines.length && (lines[i] ?? "").startsWith(">")) {
        quote.push((lines[i] ?? "").replace(/^>\s?/, ""));
        i++;
      }
      blocks.push({ type: "quote", text: quote.join(" ") });
      continue;
    }
    if (line.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && (lines[i] ?? "").startsWith("|")) {
        const cells = (lines[i] ?? "")
          .split("|")
          .slice(1, -1)
          .map((c) => c.trim());
        if (!cells.every((c) => /^-+$/.test(c))) rows.push(cells);
        i++;
      }
      blocks.push({ type: "table", rows });
      continue;
    }
    if (/^\d+\.\s/.test(line) || line.startsWith("- ")) {
      const ordered = /^\d+\.\s/.test(line);
      const items: string[] = [];
      while (
        i < lines.length &&
        ((ordered && /^\d+\.\s/.test(lines[i] ?? "")) ||
          (!ordered && (lines[i] ?? "").startsWith("- ")))
      ) {
        items.push((lines[i] ?? "").replace(/^\d+\.\s/, "").replace(/^-\s/, ""));
        i++;
      }
      blocks.push({ type: "list", ordered, items });
      continue;
    }
    const para: string[] = [];
    while (
      i < lines.length &&
      (lines[i] ?? "").trim() !== "" &&
      !(lines[i] ?? "").startsWith("```")
    ) {
      para.push(lines[i] ?? "");
      i++;
    }
    blocks.push({ type: "para", text: para.join(" ") });
  }
  return blocks;
}

function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[\[[^\]]+\]\])/g);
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
        <code key={i} className="type-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("[[") && part.endsWith("]]")) {
      return (
        <a key={i} href="#" className="text-primary underline-offset-2 hover:underline">
          {part.slice(2, -2)}
        </a>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function renderBlock(block: Block) {
  switch (block.type) {
    case "code":
      return (
        <pre className="overflow-x-auto rounded-control border border-border bg-terminal px-3 py-3">
          <code className="type-code whitespace-pre text-terminal-foreground/90">{block.code}</code>
        </pre>
      );
    case "heading":
      return block.level === 2 ? (
        <h2 className="mt-2 type-h2 text-foreground">{renderInline(block.text)}</h2>
      ) : (
        <h3 className="mt-1 type-h3 text-foreground">{renderInline(block.text)}</h3>
      );
    case "quote":
      return (
        <p className="border-l-2 border-l-border-strong pl-4 type-prose text-muted-foreground">
          {renderInline(block.text)}
        </p>
      );
    case "table": {
      const [head, ...rows] = block.rows;
      return (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] border-collapse type-body">
            {head && (
              <thead>
                <tr className="border-b border-border">
                  {head.map((c, i) => (
                    <th key={i} className="px-2 py-1.5 text-left type-caption">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b border-border/60">
                  {row.map((c, j) => (
                    <td key={j} className="px-2 py-1.5">
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case "list":
      return block.ordered ? (
        <ol className="grid gap-1.5 pl-1 type-prose">
          {block.items.map((item, i) => (
            <li key={i} className="flex gap-2">
              <span className="type-cli text-muted-foreground">{i + 1}</span>
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ol>
      ) : (
        <ul className="grid gap-1.5 pl-1 type-prose">
          {block.items.map((item, i) => (
            <li key={i} className={cn("flex gap-2")}>
              <span className="mt-2 size-1 shrink-0 rounded-full bg-muted-foreground" />
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      );
    case "para":
      return <p className="type-prose">{renderInline(block.text)}</p>;
  }
}

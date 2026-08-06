export function StatusBar({
  wordCount,
  charCount,
  tags,
  saved,
}: {
  wordCount: number;
  charCount: number;
  tags: string[];
  saved: string;
}) {
  return (
    <div className="flex shrink-0 items-center gap-4 overflow-x-auto border-t border-border bg-surface px-4 py-1.5 type-cli text-muted-foreground">
      <span>{wordCount} words</span>
      <span aria-hidden>·</span>
      <span>{charCount} chars</span>
      <span aria-hidden>·</span>
      <span>saved {saved}</span>
      {tags.length > 0 && (
        <>
          <span aria-hidden>·</span>
          <span className="min-w-0 truncate">{tags.map((t) => `#${t}`).join(" ")}</span>
        </>
      )}
    </div>
  );
}

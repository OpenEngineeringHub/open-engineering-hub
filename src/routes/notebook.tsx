import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FileText, Files, Link2 } from "lucide-react";
import { Workbench } from "@/components/layout/page";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { FilesPane } from "@/components/notebook/files-pane";
import { NotePane } from "@/components/notebook/note-pane";
import { LinksPane } from "@/components/notebook/links-pane";
import { StatusBar } from "@/components/notebook/status-bar";
import { notes } from "@/lib/content/notebook";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/notebook")({
  head: () => ({
    meta: [
      { title: "Notebook — Open Engineering Hub" },
      {
        name: "description",
        content:
          "An Obsidian-style notebook: folders, tags, backlinks and a markdown editor for notes captured from lessons and labs.",
      },
      { property: "og:title", content: "Notebook — Open Engineering Hub" },
      {
        property: "og:description",
        content: "Browse, edit and link notes across daily logs, lesson notes and lab notebooks.",
      },
    ],
  }),
  component: NotebookPage,
});

type MobilePane = "files" | "note" | "links";

function NotebookPage() {
  const [activeId, setActiveId] = useState(notes[0]!.id);
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [mode, setMode] = useState<"preview" | "edit">("preview");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [mobilePane, setMobilePane] = useState<MobilePane>("note");

  const note = useMemo(() => notes.find((n) => n.id === activeId) ?? notes[0]!, [activeId]);
  const draft = drafts[note.id] ?? note.body;

  const selectNote = (id: string) => {
    setActiveId(id);
    setMode("preview");
    setMobilePane("note");
  };

  const setDraft = (v: string) => setDrafts((d) => ({ ...d, [note.id]: v }));

  const wordCount = draft.trim() === "" ? 0 : draft.trim().split(/\s+/).length;
  const charCount = draft.length;

  return (
    <Workbench>
      <div className="min-h-0 flex-1 lg:hidden">
        <div className="flex h-full min-h-0 flex-col">
          <div className="flex shrink-0 items-center gap-1 border-b border-border bg-surface p-1.5">
            {(
              [
                ["files", "Files", Files],
                ["note", "Note", FileText],
                ["links", "Links", Link2],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                aria-pressed={mobilePane === id}
                onClick={() => setMobilePane(id)}
                className={cn(
                  "inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-control type-nav transition-colors duration-150",
                  mobilePane === id
                    ? "bg-elevated text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-3.5" strokeWidth={1.75} />
                {label}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1">
            {mobilePane === "files" && (
              <FilesPane
                activeId={note.id}
                onSelect={selectNote}
                search={search}
                onSearch={setSearch}
                activeTag={activeTag}
                onTag={setActiveTag}
              />
            )}
            {mobilePane === "note" && (
              <NotePane note={note} mode={mode} onMode={setMode} draft={draft} onDraft={setDraft} />
            )}
            {mobilePane === "links" && <LinksPane note={note} />}
          </div>
        </div>
      </div>

      <div className="hidden min-h-0 flex-1 lg:flex">
        <ResizablePanelGroup orientation="horizontal" className="min-h-0 flex-1">
          <ResizablePanel defaultSize={22} minSize={16} maxSize={32}>
            <FilesPane
              activeId={note.id}
              onSelect={selectNote}
              search={search}
              onSearch={setSearch}
              activeTag={activeTag}
              onTag={setActiveTag}
            />
          </ResizablePanel>
          <ResizableHandle />
          <ResizablePanel defaultSize={56} minSize={35}>
            <NotePane note={note} mode={mode} onMode={setMode} draft={draft} onDraft={setDraft} />
          </ResizablePanel>
          <ResizableHandle />
          <ResizablePanel defaultSize={22} minSize={16} maxSize={30}>
            <LinksPane note={note} />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      <StatusBar
        wordCount={wordCount}
        charCount={charCount}
        tags={note.tags}
        saved={note.updated}
      />
    </Workbench>
  );
}

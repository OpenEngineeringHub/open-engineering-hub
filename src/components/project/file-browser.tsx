import { useState } from "react";
import { ChevronDown, File, Folder, GitBranch } from "lucide-react";
import { fileTree, activeProject } from "@/lib/content/projects";
import { cn } from "@/lib/utils";

export function FileBrowser() {
  const [branch, setBranch] = useState(activeProject.branch);
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        <label className="flex h-8 items-center gap-2 rounded-control border border-border bg-surface px-2.5">
          <GitBranch className="size-3.5 text-muted-foreground" strokeWidth={1.75} />
          <select
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            className="bg-transparent type-cli text-foreground outline-none"
          >
            {activeProject.branches.map((b) => (
              <option key={b.name} value={b.name} className="bg-surface">
                {b.name}
              </option>
            ))}
          </select>
          <ChevronDown className="size-3.5 text-muted-foreground" strokeWidth={1.75} />
        </label>
        <span className="type-caption">
          {activeProject.files.length} changed files on {branch}
        </span>
      </div>

      <div className="mt-3">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-border px-2 py-1.5 sm:grid-cols-[minmax(0,220px)_minmax(0,1fr)_auto]">
          <span className="type-caption">Name</span>
          <span className="hidden type-caption sm:block">Last commit</span>
          <span className="type-caption">Updated</span>
        </div>
        <ul>
          {fileTree.map((f) => (
            <li
              key={f.path}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-border px-2 py-2 transition-colors duration-150 hover:bg-elevated sm:grid-cols-[minmax(0,220px)_minmax(0,1fr)_auto]"
            >
              <span className="flex min-w-0 items-center gap-2">
                {f.type === "dir" ? (
                  <Folder className="size-3.5 shrink-0 text-info" strokeWidth={1.75} />
                ) : (
                  <File className="size-3.5 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                )}
                <span className="truncate type-cli text-foreground">{f.path}</span>
              </span>
              <span className={cn("hidden min-w-0 truncate type-caption sm:block")}>
                {f.message}
              </span>
              <span className="shrink-0 type-cli text-muted-foreground">{f.time}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { continueProjects } from "@/lib/workspace-state";

export function ContinueProjects() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {continueProjects.map((p) => (
        <article
          key={p.id}
          className="group flex flex-col rounded-card border border-border bg-surface p-6 elevation-raised transition-[transform,border-color,box-shadow] duration-[170ms] ease-[var(--ease-standard)] hover:-translate-y-0.5 hover:border-border-strong hover:elevation-overlay"
        >
          <h3 className="type-title text-foreground">{p.title}</h3>
          <p className="mt-1 type-caption">{p.summary}</p>

          <div className="mt-5 h-0.5 w-full rounded-full bg-border">
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500 ease-[var(--ease-standard)]"
              style={{ width: `${p.completion}%` }}
            />
          </div>

          <div className="mt-2 flex items-center justify-between type-cli text-muted-foreground">
            <span className="text-foreground">{p.completion}%</span>
            <span>{p.remaining}</span>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="type-caption">Edited {p.lastEdited}</span>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1 type-button text-muted-foreground transition-colors duration-150 hover:text-primary"
            >
              Resume
              <ArrowRight className="size-3.5" strokeWidth={2} />
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}

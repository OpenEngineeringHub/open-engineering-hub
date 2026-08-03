import { Link } from "@tanstack/react-router";
import { researchFeed } from "@/lib/workspace-state";
import { ModuleSurface } from "@/components/workspace/module";

export function ResearchFeed() {
  return (
    <ModuleSurface className="divide-y divide-border overflow-hidden">
      {researchFeed.map((item) => (
        <Link
          key={item.id}
          to="/research"
          className="block px-4 py-3.5 transition-colors duration-150 hover:bg-elevated"
        >
          <p className="type-cli text-research">{item.source}</p>
          <p className="mt-1 type-body text-foreground">{item.title}</p>
          <p className="mt-1 type-caption">{item.meta}</p>
        </Link>
      ))}
    </ModuleSurface>
  );
}

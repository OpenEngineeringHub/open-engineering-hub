import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SettingRow({
  title,
  id,
  description,
  control,
  className,
}: {
  title: string;
  id: string;
  description?: string | undefined;
  control: ReactNode;
  className?: string | undefined;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-3 border-b border-border py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-6",
        className,
      )}
    >
      <div className="min-w-0">
        <p className="type-nav text-foreground">{title}</p>
        <p className="mt-0.5 type-cli text-muted-foreground">{id}</p>
        {description && <p className="mt-1 type-caption">{description}</p>}
      </div>
      <div className="min-w-0 sm:w-64 sm:shrink-0">{control}</div>
    </div>
  );
}

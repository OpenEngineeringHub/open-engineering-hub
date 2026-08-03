import { cn } from "@/lib/utils";

/**
 * Brand mark — a stylized node graph: three connected build stages.
 * Pure vector, inherits currentColor, no raster assets.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      role="img"
      aria-label="Open Engineering Hub"
      className={cn("text-primary", className)}
    >
      <path
        d="M6 7.5 12 4l6 3.5v9L12 20l-6-3.5v-9Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
        opacity="0.55"
      />
      <path
        d="M9.5 12h5M12 9.5v5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
    </svg>
  );
}

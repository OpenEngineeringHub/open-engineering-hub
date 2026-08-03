import { Link } from "@tanstack/react-router";
import { Bell, Command, Menu, Moon, Search, Sun, User } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { useTheme } from "@/hooks/use-theme";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Logo } from "@/components/brand/logo";
import { MobileNavSheet } from "@/components/shell/mobile-nav";

export function TopNav() {
  const setCommandPaletteOpen = useAppStore((s) => s.setCommandPaletteOpen);
  const { theme, toggleTheme } = useTheme();

  return (
    <header
      className="z-30 flex shrink-0 items-center gap-3 border-b border-border bg-surface px-3"
      style={{ height: "var(--shell-topbar-height)" }}
    >
      <MobileNavSheet
        trigger={
          <button
            type="button"
            aria-label="Open navigation"
            className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground md:hidden"
          >
            <Menu className="size-4" strokeWidth={1.75} />
          </button>
        }
      />

      <Link to="/" className="flex min-w-0 items-center gap-2 rounded-lg pr-2">
        <Logo className="size-5 shrink-0" />
        <span className="truncate type-nav font-semibold tracking-tight">
          Open Engineering Hub
        </span>
      </Link>

      <div className="flex min-w-0 flex-1 justify-center">
        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          className="group flex h-8 w-full max-w-md items-center gap-2 rounded-control border border-border bg-background px-3 text-left transition-colors duration-150 hover:border-border-strong"
        >
          <Search className="size-3.5 shrink-0 text-muted-foreground" strokeWidth={1.75} />
          <span className="min-w-0 flex-1 truncate type-caption">
            Search lessons, labs, commands…
          </span>
          <kbd className="hidden shrink-0 items-center gap-0.5 rounded-sm border border-border px-1.5 py-0.5 type-cli text-muted-foreground sm:inline-flex">
            <Command className="size-3" strokeWidth={2} />K
          </kbd>
        </button>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <IconAction
          label="Command palette"
          onClick={() => setCommandPaletteOpen(true)}
          icon={Command}
        />
        <IconAction label="Notifications" icon={Bell} />
        <IconAction
          label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          onClick={toggleTheme}
          icon={theme === "dark" ? Sun : Moon}
        />
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label="Profile"
              className="ml-1 inline-flex size-8 items-center justify-center rounded-full border border-border bg-elevated text-muted-foreground transition-colors duration-150 hover:text-foreground"
            >
              <User className="size-4" strokeWidth={1.75} />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom">Profile</TooltipContent>
        </Tooltip>
      </div>
    </header>
  );
}

function IconAction({
  label,
  onClick,
  icon: Icon,
}: {
  label: string;
  onClick?: () => void;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          onClick={onClick}
          className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground"
        >
          <Icon className="size-4" strokeWidth={1.75} />
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  );
}

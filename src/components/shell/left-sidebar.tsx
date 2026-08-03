import { Link, useRouterState } from "@tanstack/react-router";
import { PanelLeft, Terminal as TerminalIcon, PanelRight } from "lucide-react";
import { navGroups } from "@/lib/navigation";
import { useAppStore } from "@/store/app-store";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function LeftSidebar() {
  const collapsed = useAppStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const toggleTerminal = useAppStore((s) => s.toggleTerminal);
  const toggleContextPanel = useAppStore((s) => s.toggleContextPanel);
  const pathname = useRouterState({ select: (r) => r.location.pathname });

  return (
    <nav
      aria-label="Primary"
      data-collapsed={collapsed}
      className="hidden h-full shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 ease-[var(--ease-standard)] md:flex"
      style={{
        width: collapsed
          ? "var(--shell-sidebar-width-collapsed)"
          : "var(--shell-sidebar-width)",
      }}
    >
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-2 py-4">
        {navGroups.map((group, i) => (
          <div key={group.id} className={cn(i > 0 && "mt-6")}>
            <div
              className={cn(
                "px-2 pb-2 type-label transition-opacity duration-150",
                collapsed && "pointer-events-none opacity-0",
              )}
              aria-hidden={collapsed}
            >
              {group.label}
            </div>
            <ul className="flex flex-col gap-1">
              {group.items.map((item) => {
                const active =
                  item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
                return (
                  <li key={item.to}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Link
                          to={item.to}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "group relative flex h-9 items-center gap-3 rounded-lg px-2 type-nav text-sidebar-foreground",
                            "transition-colors duration-150 ease-[var(--ease-standard)]",
                            "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                            active &&
                              "bg-sidebar-accent text-sidebar-accent-foreground",
                          )}
                        >
                          <span
                            aria-hidden
                            className={cn(
                              "absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-primary transition-opacity duration-150",
                              active ? "opacity-100" : "opacity-0",
                            )}
                          />
                          <item.icon
                            className={cn(
                              "size-4 shrink-0 transition-colors duration-150",
                              active ? "text-primary" : "text-muted-foreground",
                              "group-hover:text-foreground",
                            )}
                            strokeWidth={1.75}
                          />
                          <span
                            className={cn(
                              "truncate transition-opacity duration-150",
                              collapsed && "pointer-events-none opacity-0",
                            )}
                          >
                            {item.label}
                          </span>
                        </Link>
                      </TooltipTrigger>
                      {collapsed && (
                        <TooltipContent side="right">{item.label}</TooltipContent>
                      )}
                    </Tooltip>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-1 border-t border-sidebar-border p-2">
        <SidebarAction
          label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={toggleSidebar}
          icon={PanelLeft}
        />
        {!collapsed && (
          <>
            <SidebarAction
              label="Toggle terminal"
              onClick={toggleTerminal}
              icon={TerminalIcon}
            />
            <SidebarAction
              label="Toggle context panel"
              onClick={toggleContextPanel}
              icon={PanelRight}
            />
          </>
        )}
      </div>
    </nav>
  );
}

function SidebarAction({
  label,
  onClick,
  icon: Icon,
}: {
  label: string;
  onClick: () => void;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          onClick={onClick}
          className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 hover:bg-sidebar-accent hover:text-foreground"
        >
          <Icon className="size-4" strokeWidth={1.75} />
        </button>
      </TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );
}

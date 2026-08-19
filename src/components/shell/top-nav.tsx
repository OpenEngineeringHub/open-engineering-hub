import { useState, useRef, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/lib/supabase";
import {
  Bell,
  Command,
  Menu,
  Moon,
  Search,
  Sun,
  User,
  Cloud,
  CloudCheck,
  Zap,
  Flame,
  Award,
  BookOpen,
  Settings,
  LogOut,
  ChevronRight,
  Bookmark,
  Download,
  FileText,
  Key,
  ArrowRight,
  Trophy,
  Target,
} from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { useUserStore, xpToNextLevel } from "@/store/user-store";
import { useTheme } from "@/hooks/use-theme";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Logo } from "@/components/brand/logo";
import { MobileNavSheet } from "@/components/shell/mobile-nav";
import { cn } from "@/lib/utils";

const notifications = [
  {
    id: "1",
    type: "success",
    title: "Lab validated ✓",
    desc: "KV Cache Lab passed all checks",
    time: "2m ago",
  },
  {
    id: "2",
    type: "info",
    title: "New reply",
    desc: "someone replied to your question",
    time: "14m ago",
  },
  {
    id: "3",
    type: "achievement",
    title: "Achievement unlocked",
    desc: "100 Terminal Hours",
    time: "1h ago",
  },
  {
    id: "4",
    type: "update",
    title: "Course updated",
    desc: "Inference Engineering: 3 new lessons",
    time: "3h ago",
  },
  {
    id: "5",
    type: "warning",
    title: "Weekly challenge closes",
    desc: "2 days remaining — submit now",
    time: "5h ago",
  },
];

const recentActivity = [
  { label: "Finished Lab: SSE Streaming", time: "Today" },
  { label: "Read: PagedAttention", time: "Yesterday" },
  { label: "Completed: Networking Module", time: "3 days ago" },
];

export function TopNav() {
  const setCommandPaletteOpen = useAppStore((s) => s.setCommandPaletteOpen);
  const { theme, toggleTheme } = useTheme();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Real user data
  const profile = useUserStore((s) => s.profile);
  const getTotalXP = useUserStore((s) => s.getTotalXP);
  const getLevel = useUserStore((s) => s.getLevel);
  const enrollments = useUserStore((s) => s.enrollments);
  const clearProfile = useUserStore((s) => s.clearProfile);

  const totalXP = getTotalXP();
  const level = getLevel();
  const { current: levelStart, next: levelEnd } = xpToNextLevel(totalXP);
  const levelProgress =
    levelEnd > levelStart ? ((totalXP - levelStart) / (levelEnd - levelStart)) * 100 : 100;
  const activeEnrollment = enrollments.find((e) => e.status === "active");

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <header
      className="z-30 flex shrink-0 items-center gap-3 border-b border-border bg-surface px-3"
      style={{ height: "var(--shell-topbar-height)" }}
    >
      {/* Desktop sidebar toggle button */}
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label="Toggle Navigation Drawer"
            onClick={() => useAppStore.getState().toggleSidebar()}
            className="hidden md:inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground"
          >
            <Menu className="size-4" strokeWidth={1.75} />
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom">Toggle Menu (☰)</TooltipContent>
      </Tooltip>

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
        <span className="truncate type-nav font-semibold tracking-tight">Open Engineering Hub</span>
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
        {/* Sync status */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label="Sync status"
              className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground"
            >
              <CloudCheck className="size-4 text-primary" strokeWidth={1.75} />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom">All changes synced</TooltipContent>
        </Tooltip>

        {/* AI status */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label="AI Mentor status"
              className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground"
            >
              <span className="relative flex items-center justify-center">
                <Zap className="size-4" strokeWidth={1.75} />
                <span className="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-primary ring-1 ring-surface" />
              </span>
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom">AI Mentor — Ready</TooltipContent>
        </Tooltip>

        {/* Command palette */}
        <IconAction
          label="Command palette (⌘K)"
          onClick={() => setCommandPaletteOpen(true)}
          icon={Command}
        />

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                className="relative inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground"
              >
                <Bell className="size-4" strokeWidth={1.75} />
                <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-primary" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Notifications</TooltipContent>
          </Tooltip>

          {notifOpen && (
            <div className="absolute right-0 top-full z-50 mt-1.5 w-80 rounded-xl border border-border bg-popover shadow-overlay">
              <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
                <span className="type-nav text-foreground">Notifications</span>
                <button type="button" className="type-caption text-primary hover:underline">
                  Mark all read
                </button>
              </div>
              <ul className="max-h-80 overflow-y-auto">
                {notifications.map((n) => (
                  <li
                    key={n.id}
                    className="flex gap-3 border-b border-border/50 px-4 py-3 last:border-0 hover:bg-elevated transition-colors duration-150 cursor-pointer"
                  >
                    <span
                      className={cn(
                        "mt-0.5 size-2 shrink-0 rounded-full",
                        n.type === "success"
                          ? "bg-primary"
                          : n.type === "achievement"
                            ? "bg-warning"
                            : n.type === "warning"
                              ? "bg-danger"
                              : "bg-info",
                      )}
                    />
                    <span className="min-w-0">
                      <span className="block type-nav text-foreground">{n.title}</span>
                      <span className="block type-caption">{n.desc}</span>
                      <span className="block mt-0.5 type-cli text-muted-foreground/60">
                        {n.time}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Theme toggle */}
        <IconAction
          label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          onClick={toggleTheme}
          icon={theme === "dark" ? Sun : Moon}
        />

        {/* Profile / Workspace Hub */}
        <div ref={profileRef} className="relative ml-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label="Profile & Workspace"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className={cn(
                  "inline-flex size-8 items-center justify-center rounded-full border transition-colors duration-150",
                  profileOpen
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-elevated text-muted-foreground hover:text-foreground",
                )}
              >
                <User className="size-4" strokeWidth={1.75} />
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Profile & Workspace</TooltipContent>
          </Tooltip>

          {profileOpen && (
            <div className="absolute right-0 top-full z-50 mt-1.5 w-72 rounded-xl border border-border bg-popover shadow-overlay">
              {/* User identity */}
              <div className="border-b border-border p-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                    <User className="size-5" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0">
                    <p className="type-nav text-foreground font-medium">
                      {profile?.name ?? "Engineer"}
                    </p>
                    <p className="type-caption">@{profile?.username ?? "user"}</p>
                  </div>
                </div>
                {/* Level + XP bar */}
                <div className="mt-3">
                  <div className="flex items-center justify-between type-cli text-muted-foreground mb-1">
                    <span className="flex items-center gap-1">
                      <Trophy className="size-3 text-warning" strokeWidth={1.75} />
                      Level {level}
                    </span>
                    <span>{totalXP.toLocaleString()} XP</span>
                  </div>
                  <div className="h-1 w-full overflow-hidden rounded-full bg-border">
                    <div
                      className="h-full rounded-full bg-primary transition-[width] duration-500"
                      style={{ width: `${levelProgress}%` }}
                    />
                  </div>
                </div>
                {/* Continue button */}
                {activeEnrollment && (
                  <Link
                    to="/courses/$courseId/path"
                    params={{ courseId: activeEnrollment.courseId }}
                    className="mt-3 flex items-center justify-between rounded-lg border border-primary/30 bg-primary/8 px-3 py-2 transition-colors duration-150 hover:bg-primary/15"
                    onClick={() => setProfileOpen(false)}
                  >
                    <div>
                      <p className="type-cli text-primary">Continue Learning</p>
                      <p className="type-caption">View your course path</p>
                    </div>
                    <ArrowRight className="size-4 text-primary" strokeWidth={1.75} />
                  </Link>
                )}
              </div>

              {/* Today's goal */}
              <div className="border-b border-border px-4 py-3">
                <p className="type-label mb-2 flex items-center gap-1.5">
                  <Target className="size-3.5" strokeWidth={1.75} />
                  Today's Goal
                </p>
                <div className="flex items-center gap-2">
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-border">
                    <div
                      className="h-full rounded-full bg-accent transition-[width] duration-500"
                      style={{ width: "60%" }}
                    />
                  </div>
                  <span className="shrink-0 type-cli text-muted-foreground">3/5 done</span>
                </div>
              </div>

              {/* Recent activity */}
              <div className="border-b border-border px-4 py-3">
                <p className="type-label mb-2 flex items-center gap-1.5">
                  <Flame className="size-3.5 text-warning" strokeWidth={1.75} />
                  <span>12-day streak</span>
                </p>
                <ul className="space-y-1">
                  {recentActivity.slice(0, 2).map((a) => (
                    <li key={a.label} className="flex items-center justify-between gap-2">
                      <span className="min-w-0 truncate type-caption">{a.label}</span>
                      <span className="shrink-0 type-cli text-muted-foreground/60">{a.time}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Menu items */}
              <ul className="py-1.5">
                {[
                  { icon: User, label: "View Profile", to: "/progress" },
                  { icon: Award, label: "Achievements", to: "/progress" },
                  { icon: BookOpen, label: "Bookmarks", to: "/research" },
                  { icon: Download, label: "Certificates", to: "/progress" },
                  { icon: FileText, label: "My Notes", to: "/notebook" },
                  { icon: Key, label: "API Keys", to: "/settings" },
                  { icon: Settings, label: "Settings", to: "/settings" },
                ].map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      onClick={() => setProfileOpen(false)}
                      className="flex w-full items-center gap-2.5 px-4 py-2 type-nav text-muted-foreground transition-colors duration-150 hover:bg-elevated hover:text-foreground"
                    >
                      <item.icon className="size-4 shrink-0" strokeWidth={1.75} />
                      <span className="flex-1">{item.label}</span>
                      <ChevronRight
                        className="size-3.5 text-muted-foreground/40"
                        strokeWidth={1.75}
                      />
                    </Link>
                  </li>
                ))}
              </ul>

              {/* Sign out */}
              <div className="border-t border-border py-1.5">
                <button
                  type="button"
                  onClick={async () => {
                    await supabase.auth.signOut();
                    clearProfile();
                    setProfileOpen(false);
                    window.location.href = "/auth/login";
                  }}
                  className="flex w-full items-center gap-2.5 px-4 py-2 type-nav text-danger transition-colors duration-150 hover:bg-danger/10"
                >
                  <LogOut className="size-4 shrink-0" strokeWidth={1.75} />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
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

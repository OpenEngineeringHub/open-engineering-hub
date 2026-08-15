import { useMemo, useState, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Search,
  Palette,
  Code2,
  Terminal,
  Keyboard,
  Bot,
  BookOpen,
  Bell,
  Eye,
  Lock,
  User,
  CreditCard,
  Key,
  Wrench,
  Braces,
  ChevronRight,
  RotateCcw,
  Download,
  Upload,
  Layers,
  Zap,
  Monitor,
} from "lucide-react";
import { SettingRow } from "@/components/settings/setting-row";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAppStore, TERMINAL_MIN_HEIGHT, TERMINAL_MAX_HEIGHT } from "@/store/app-store";
import { useUserStore } from "@/store/user-store";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Open Engineering Hub" },
      {
        name: "description",
        content:
          "VS Code-style workspace configuration: appearance, editor, terminal, AI mentor, learning, and more.",
      },
      { property: "og:title", content: "Settings — Open Engineering Hub" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: SettingsPage,
});

type SettingDef = {
  id: string;
  title: string;
  description?: string;
  render: () => ReactNode;
  keywords?: string;
};

type Category = {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  settings: SettingDef[];
};

function useLocalSetting<T>(initial: T) {
  return useState<T>(initial);
}

const workspaceProfiles = [
  { id: "inference", label: "Inference Engineering", desc: "Rust, vLLM, serving focus" },
  { id: "cuda", label: "CUDA Development", desc: "GPU kernels, profiling" },
  { id: "research", label: "Research Mode", desc: "Wide layout, paper-first" },
  { id: "presentation", label: "Presentation", desc: "Large font, minimal UI" },
  { id: "minimal", label: "Minimal", desc: "Clean, distraction-free" },
];

function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed);
  const setSidebarCollapsed = useAppStore((s) => s.setSidebarCollapsed);
  const contextPanelOpen = useAppStore((s) => s.contextPanelOpen);
  const toggleContextPanel = useAppStore((s) => s.toggleContextPanel);
  const terminalOpen = useAppStore((s) => s.terminalOpen);
  const setTerminalOpen = useAppStore((s) => s.setTerminalOpen);
  const terminalHeight = useAppStore((s) => s.terminalHeight);
  const setTerminalHeight = useAppStore((s) => s.setTerminalHeight);

  // Local settings state
  const [fontSize, setFontSize] = useLocalSetting(14);
  const [fontFamily, setFontFamily] = useLocalSetting("JetBrains Mono");
  const [tabSize, setTabSize] = useLocalSetting(2);
  const [minimap, setMinimap] = useLocalSetting(true);
  const [wordWrap, setWordWrap] = useLocalSetting(false);
  const [formatOnSave, setFormatOnSave] = useLocalSetting(true);
  const [autoSave, setAutoSave] = useLocalSetting(true);
  const [cursorBlink, setCursorBlink] = useLocalSetting(true);
  const [ligatures, setLigatures] = useLocalSetting(true);
  const [lineNumbers, setLineNumbers] = useLocalSetting(true);
  const [bracketPair, setBracketPair] = useLocalSetting(true);
  const [stickyScroll, setStickyScroll] = useLocalSetting(true);

  const [shell, setShell] = useLocalSetting("zsh");
  const [termFontSize, setTermFontSize] = useLocalSetting(13);
  const [scrollback, setScrollback] = useLocalSetting(5000);
  const [copyOnSelect, setCopyOnSelect] = useLocalSetting(false);
  const [gpuRendering, setGpuRendering] = useLocalSetting(true);
  const [persistSessions, setPersistSessions] = useLocalSetting(true);

  const [autoExplain, setAutoExplain] = useLocalSetting(true);
  const [autoHint, setAutoHint] = useLocalSetting(true);
  const [mentorDifficulty, setMentorDifficulty] = useLocalSetting("balanced");
  const [mentorVerbose, setMentorVerbose] = useLocalSetting(false);
  const [mentorLanguage, setMentorLanguage] = useLocalSetting("English");
  const [showReferences, setShowReferences] = useLocalSetting(true);

  const [dailyGoal, setDailyGoal] = useLocalSetting(30);
  const [weeklyGoal, setWeeklyGoal] = useLocalSetting(5);
  const [streakFreeze, setStreakFreeze] = useLocalSetting(false);
  const [readingSpeed, setReadingSpeed] = useLocalSetting(250);
  const [focusMode, setFocusMode] = useLocalSetting(false);
  const [studyReminder, setStudyReminder] = useLocalSetting(true);
  const [autodifficulty, setAutodifficulty] = useLocalSetting("intermediate");
  const [showHidden, setShowHidden] = useLocalSetting(false);

  const [desktopNotif, setDesktopNotif] = useLocalSetting(true);
  const [emailNotif, setEmailNotif] = useLocalSetting(true);
  const [weeklyDigest, setWeeklyDigest] = useLocalSetting(false);
  const [achievementNotif, setAchievementNotif] = useLocalSetting(true);
  const [mentionNotif, setMentionNotif] = useLocalSetting(true);

  const [highContrast, setHighContrast] = useLocalSetting(false);
  const [reducedMotion, setReducedMotion] = useLocalSetting(false);
  const [largeText, setLargeText] = useLocalSetting(false);
  const [focusHighlight, setFocusHighlight] = useLocalSetting(true);

  const [publicProfile, setPublicProfile] = useLocalSetting(true);
  const [shareProgress, setShareProgress] = useLocalSetting(true);
  const [telemetry, setTelemetry] = useLocalSetting(true);

  const [githubToken, setGithubToken] = useLocalSetting("");
  const [openaiKey, setOpenaiKey] = useLocalSetting("");
  const [openrouterKey, setOpenrouterKey] = useLocalSetting("");
  const [hfToken, setHfToken] = useLocalSetting("");

  const [experimental, setExperimental] = useLocalSetting(false);
  const [developerMode, setDeveloperMode] = useLocalSetting(false);
  const [debugMode, setDebugMode] = useLocalSetting(false);

  const [cliTokenLabel, setCliTokenLabel] = useState("My Machine");
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const generateCliToken = useUserStore((s) => s.generateCliToken);
  const revokeCliToken = useUserStore((s) => s.revokeCliToken);
  const cliTokens = useUserStore((s) => s.cliTokens);

  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("appearance");
  const [activeProfile, setActiveProfile] = useState("inference");

  const categories: Category[] = useMemo(
    () => [
      {
        id: "appearance",
        label: "Appearance",
        icon: Palette,
        settings: [
          {
            id: "theme",
            title: "Color theme",
            description: "Switch between dark, light, and AMOLED.",
            keywords: "theme dark light amoled appearance color",
            render: () => (
              <Select value={theme} onValueChange={(v) => setTheme(v as "dark" | "light")}>
                <SelectTrigger className="h-9 w-40 rounded-control border-border bg-background type-nav">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dark">Dark</SelectItem>
                  <SelectItem value="light">Light</SelectItem>
                </SelectContent>
              </Select>
            ),
          },
          {
            id: "sidebar.collapsed",
            title: "Collapse sidebar",
            description: "Start with the primary sidebar collapsed.",
            keywords: "sidebar collapse nav",
            render: () => (
              <Switch
                checked={sidebarCollapsed}
                onCheckedChange={setSidebarCollapsed}
                aria-label="Collapse sidebar"
              />
            ),
          },
          {
            id: "context.visible",
            title: "Show context panel",
            description: "Show the right-hand context panel by default.",
            keywords: "context panel right",
            render: () => (
              <Switch
                checked={contextPanelOpen}
                onCheckedChange={toggleContextPanel}
                aria-label="Show context panel"
              />
            ),
          },
          {
            id: "density",
            title: "Interface density",
            description: "Compact reduces spacing, comfortable adds breathing room.",
            keywords: "density compact comfortable",
            render: () => (
              <Select defaultValue="comfortable">
                <SelectTrigger className="h-9 w-40 rounded-control border-border bg-background type-nav">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="compact">Compact</SelectItem>
                  <SelectItem value="comfortable">Comfortable</SelectItem>
                  <SelectItem value="spacious">Spacious</SelectItem>
                </SelectContent>
              </Select>
            ),
          },
          {
            id: "animations",
            title: "Interface animations",
            description: "Enable smooth transitions and micro-animations.",
            keywords: "animations motion transitions",
            render: () => <Switch defaultChecked aria-label="Enable animations" />,
          },
          {
            id: "blur",
            title: "Background blur",
            description: "Apply blur effects to overlays and panels.",
            keywords: "blur glass background",
            render: () => <Switch defaultChecked aria-label="Background blur" />,
          },
        ],
      },
      {
        id: "editor",
        label: "Editor",
        icon: Code2,
        settings: [
          {
            id: "editor.fontSize",
            title: "Font size",
            description: "Editor text size in pixels.",
            keywords: "font size text",
            render: () => (
              <div className="flex items-center gap-3">
                <Slider
                  min={11}
                  max={20}
                  step={1}
                  value={[fontSize]}
                  onValueChange={([v]) => setFontSize(v ?? fontSize)}
                  className="w-32"
                />
                <span className="w-8 shrink-0 type-cli text-muted-foreground">{fontSize}px</span>
              </div>
            ),
          },
          {
            id: "editor.fontFamily",
            title: "Font family",
            keywords: "font family mono",
            render: () => (
              <Select value={fontFamily} onValueChange={setFontFamily}>
                <SelectTrigger className="h-9 w-48 rounded-control border-border bg-background type-nav">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="JetBrains Mono">JetBrains Mono</SelectItem>
                  <SelectItem value="Fira Code">Fira Code</SelectItem>
                  <SelectItem value="IBM Plex Mono">IBM Plex Mono</SelectItem>
                  <SelectItem value="Cascadia Code">Cascadia Code</SelectItem>
                </SelectContent>
              </Select>
            ),
          },
          {
            id: "editor.ligatures",
            title: "Font ligatures",
            description: "Render code ligatures (→, !=, etc.)",
            keywords: "ligatures font arrows",
            render: () => (
              <Switch
                checked={ligatures}
                onCheckedChange={setLigatures}
                aria-label="Font ligatures"
              />
            ),
          },
          {
            id: "editor.lineNumbers",
            title: "Line numbers",
            keywords: "line numbers gutter",
            render: () => (
              <Switch
                checked={lineNumbers}
                onCheckedChange={setLineNumbers}
                aria-label="Line numbers"
              />
            ),
          },
          {
            id: "editor.wordWrap",
            title: "Word wrap",
            description: "Wrap long lines instead of scrolling.",
            keywords: "word wrap line",
            render: () => (
              <Switch checked={wordWrap} onCheckedChange={setWordWrap} aria-label="Word wrap" />
            ),
          },
          {
            id: "editor.minimap",
            title: "Minimap",
            description: "Show a code minimap on the right edge.",
            keywords: "minimap overview",
            render: () => (
              <Switch checked={minimap} onCheckedChange={setMinimap} aria-label="Minimap" />
            ),
          },
          {
            id: "editor.tabSize",
            title: "Tab size",
            keywords: "tab size indent spaces",
            render: () => (
              <div className="flex items-center gap-3">
                <Slider
                  min={2}
                  max={8}
                  step={2}
                  value={[tabSize]}
                  onValueChange={([v]) => setTabSize(v ?? tabSize)}
                  className="w-32"
                />
                <span className="w-6 shrink-0 type-cli text-muted-foreground">{tabSize}</span>
              </div>
            ),
          },
          {
            id: "editor.formatOnSave",
            title: "Format on save",
            description: "Run Prettier / rustfmt on save.",
            keywords: "format save auto",
            render: () => (
              <Switch
                checked={formatOnSave}
                onCheckedChange={setFormatOnSave}
                aria-label="Format on save"
              />
            ),
          },
          {
            id: "editor.autoSave",
            title: "Auto save",
            description: "Auto-save after 1 second of inactivity.",
            keywords: "auto save",
            render: () => (
              <Switch checked={autoSave} onCheckedChange={setAutoSave} aria-label="Auto save" />
            ),
          },
          {
            id: "editor.bracketPair",
            title: "Bracket pair colorization",
            keywords: "bracket pair colors",
            render: () => (
              <Switch
                checked={bracketPair}
                onCheckedChange={setBracketPair}
                aria-label="Bracket pairs"
              />
            ),
          },
          {
            id: "editor.stickyScroll",
            title: "Sticky scroll",
            description: "Pin scope headers as you scroll.",
            keywords: "sticky scroll scope",
            render: () => (
              <Switch
                checked={stickyScroll}
                onCheckedChange={setStickyScroll}
                aria-label="Sticky scroll"
              />
            ),
          },
          {
            id: "editor.cursorBlink",
            title: "Cursor blink",
            keywords: "cursor blink animation",
            render: () => (
              <Switch
                checked={cursorBlink}
                onCheckedChange={setCursorBlink}
                aria-label="Cursor blink"
              />
            ),
          },
        ],
      },
      {
        id: "terminal",
        label: "Terminal",
        icon: Terminal,
        settings: [
          {
            id: "terminal.shell",
            title: "Default shell",
            keywords: "shell zsh bash fish powershell",
            render: () => (
              <Select value={shell} onValueChange={setShell}>
                <SelectTrigger className="h-9 w-40 rounded-control border-border bg-background type-nav">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="zsh">zsh</SelectItem>
                  <SelectItem value="bash">bash</SelectItem>
                  <SelectItem value="fish">fish</SelectItem>
                  <SelectItem value="powershell">PowerShell</SelectItem>
                </SelectContent>
              </Select>
            ),
          },
          {
            id: "terminal.fontSize",
            title: "Terminal font size",
            keywords: "terminal font size text",
            render: () => (
              <div className="flex items-center gap-3">
                <Slider
                  min={10}
                  max={18}
                  step={1}
                  value={[termFontSize]}
                  onValueChange={([v]) => setTermFontSize(v ?? termFontSize)}
                  className="w-32"
                />
                <span className="w-8 shrink-0 type-cli text-muted-foreground">
                  {termFontSize}px
                </span>
              </div>
            ),
          },
          {
            id: "terminal.scrollback",
            title: "Scrollback lines",
            description: "Lines to keep in terminal history.",
            keywords: "scrollback history buffer",
            render: () => (
              <div className="flex items-center gap-3">
                <Slider
                  min={1000}
                  max={50000}
                  step={1000}
                  value={[scrollback]}
                  onValueChange={([v]) => setScrollback(v ?? scrollback)}
                  className="w-32"
                />
                <span className="shrink-0 type-cli text-muted-foreground">
                  {scrollback.toLocaleString()}
                </span>
              </div>
            ),
          },
          {
            id: "terminal.copyOnSelect",
            title: "Copy on select",
            description: "Auto-copy selected terminal text.",
            keywords: "copy select clipboard",
            render: () => (
              <Switch
                checked={copyOnSelect}
                onCheckedChange={setCopyOnSelect}
                aria-label="Copy on select"
              />
            ),
          },
          {
            id: "terminal.gpu",
            title: "GPU rendering",
            description: "Use WebGL for terminal rendering.",
            keywords: "gpu webgl acceleration",
            render: () => (
              <Switch
                checked={gpuRendering}
                onCheckedChange={setGpuRendering}
                aria-label="GPU rendering"
              />
            ),
          },
          {
            id: "terminal.persist",
            title: "Persistent sessions",
            description: "Restore terminal state on reload.",
            keywords: "persistent session restore",
            render: () => (
              <Switch
                checked={persistSessions}
                onCheckedChange={setPersistSessions}
                aria-label="Persistent sessions"
              />
            ),
          },
          {
            id: "terminal.height",
            title: "Terminal height",
            description: "Default panel height in pixels.",
            keywords: "terminal height panel size",
            render: () => (
              <div className="flex items-center gap-3">
                <Slider
                  min={TERMINAL_MIN_HEIGHT}
                  max={TERMINAL_MAX_HEIGHT}
                  step={20}
                  value={[terminalHeight]}
                  onValueChange={([v]) => setTerminalHeight(v ?? terminalHeight)}
                  className="w-32"
                />
                <span className="w-12 shrink-0 type-cli text-muted-foreground">
                  {terminalHeight}px
                </span>
              </div>
            ),
          },
        ],
      },
      {
        id: "keyboard",
        label: "Keyboard",
        icon: Keyboard,
        settings: [
          {
            id: "key.commandPalette",
            title: "Command palette",
            keywords: "keyboard shortcut command palette",
            render: () => (
              <kbd className="rounded-md border border-border bg-elevated px-2 py-1 type-cli">
                ⌘ K
              </kbd>
            ),
          },
          {
            id: "key.quickOpen",
            title: "Quick open",
            keywords: "keyboard shortcut quick open file",
            render: () => (
              <kbd className="rounded-md border border-border bg-elevated px-2 py-1 type-cli">
                ⌘ P
              </kbd>
            ),
          },
          {
            id: "key.toggleTerminal",
            title: "Toggle terminal",
            keywords: "keyboard terminal shortcut",
            render: () => (
              <kbd className="rounded-md border border-border bg-elevated px-2 py-1 type-cli">
                Ctrl `
              </kbd>
            ),
          },
          {
            id: "key.labs",
            title: "Go to Labs",
            keywords: "keyboard labs shortcut",
            render: () => (
              <kbd className="rounded-md border border-border bg-elevated px-2 py-1 type-cli">
                ⌘ ⇧ L
              </kbd>
            ),
          },
          {
            id: "key.research",
            title: "Go to Research",
            keywords: "keyboard research shortcut",
            render: () => (
              <kbd className="rounded-md border border-border bg-elevated px-2 py-1 type-cli">
                ⌘ ⇧ R
              </kbd>
            ),
          },
          {
            id: "key.save",
            title: "Save",
            keywords: "keyboard save shortcut",
            render: () => (
              <kbd className="rounded-md border border-border bg-elevated px-2 py-1 type-cli">
                ⌘ S
              </kbd>
            ),
          },
          {
            id: "key.help",
            title: "Shortcut help",
            keywords: "keyboard help shortcuts list",
            render: () => (
              <kbd className="rounded-md border border-border bg-elevated px-2 py-1 type-cli">
                ?
              </kbd>
            ),
          },
        ],
      },
      {
        id: "mentor",
        label: "AI Mentor",
        icon: Bot,
        settings: [
          {
            id: "mentor.autoExplain",
            title: "Auto-explain errors",
            description: "Automatically explain terminal errors with AI.",
            keywords: "ai mentor error explain auto",
            render: () => (
              <Switch
                checked={autoExplain}
                onCheckedChange={setAutoExplain}
                aria-label="Auto explain errors"
              />
            ),
          },
          {
            id: "mentor.autoHint",
            title: "Auto hints",
            description: "Show contextual hints during labs and projects.",
            keywords: "ai mentor hints suggestions",
            render: () => (
              <Switch checked={autoHint} onCheckedChange={setAutoHint} aria-label="Auto hints" />
            ),
          },
          {
            id: "mentor.difficulty",
            title: "Explanation difficulty",
            description: "How deep AI explanations go.",
            keywords: "ai mentor difficulty level",
            render: () => (
              <Select value={mentorDifficulty} onValueChange={setMentorDifficulty}>
                <SelectTrigger className="h-9 w-44 rounded-control border-border bg-background type-nav">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="simple">Simple</SelectItem>
                  <SelectItem value="balanced">Balanced</SelectItem>
                  <SelectItem value="deep">Deep (Researcher)</SelectItem>
                </SelectContent>
              </Select>
            ),
          },
          {
            id: "mentor.verbose",
            title: "Verbose mode",
            description: "Include reasoning and references in explanations.",
            keywords: "ai mentor verbose long",
            render: () => (
              <Switch
                checked={mentorVerbose}
                onCheckedChange={setMentorVerbose}
                aria-label="Verbose mode"
              />
            ),
          },
          {
            id: "mentor.references",
            title: "Show references",
            description: "Link explanations to papers and docs.",
            keywords: "ai mentor references papers docs",
            render: () => (
              <Switch
                checked={showReferences}
                onCheckedChange={setShowReferences}
                aria-label="Show references"
              />
            ),
          },
          {
            id: "mentor.language",
            title: "Language",
            description: "Language for AI explanations.",
            keywords: "ai mentor language",
            render: () => (
              <Select value={mentorLanguage} onValueChange={setMentorLanguage}>
                <SelectTrigger className="h-9 w-40 rounded-control border-border bg-background type-nav">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="English">English</SelectItem>
                  <SelectItem value="Hindi">Hindi</SelectItem>
                  <SelectItem value="Spanish">Spanish</SelectItem>
                </SelectContent>
              </Select>
            ),
          },
        ],
      },
      {
        id: "learning",
        label: "Learning",
        icon: BookOpen,
        settings: [
          {
            id: "learning.dailyGoal",
            title: "Daily goal (minutes)",
            description: "Target study time per day.",
            keywords: "daily goal minutes learning study",
            render: () => (
              <div className="flex items-center gap-3">
                <Slider
                  min={15}
                  max={240}
                  step={15}
                  value={[dailyGoal]}
                  onValueChange={([v]) => setDailyGoal(v ?? dailyGoal)}
                  className="w-32"
                />
                <span className="w-12 shrink-0 type-cli text-muted-foreground">{dailyGoal}m</span>
              </div>
            ),
          },
          {
            id: "learning.weeklyGoal",
            title: "Weekly goal (lessons)",
            description: "Lessons to complete per week.",
            keywords: "weekly goal lessons learning",
            render: () => (
              <div className="flex items-center gap-3">
                <Slider
                  min={1}
                  max={20}
                  step={1}
                  value={[weeklyGoal]}
                  onValueChange={([v]) => setWeeklyGoal(v ?? weeklyGoal)}
                  className="w-32"
                />
                <span className="w-6 shrink-0 type-cli text-muted-foreground">{weeklyGoal}</span>
              </div>
            ),
          },
          {
            id: "learning.readingSpeed",
            title: "Reading speed (WPM)",
            description: "Used to estimate reading time.",
            keywords: "reading speed wpm",
            render: () => (
              <div className="flex items-center gap-3">
                <Slider
                  min={100}
                  max={600}
                  step={25}
                  value={[readingSpeed]}
                  onValueChange={([v]) => setReadingSpeed(v ?? readingSpeed)}
                  className="w-32"
                />
                <span className="w-16 shrink-0 type-cli text-muted-foreground">
                  {readingSpeed} wpm
                </span>
              </div>
            ),
          },
          {
            id: "learning.streakFreeze",
            title: "Streak freeze",
            description: "Protect your streak on missed days (uses freeze token).",
            keywords: "streak freeze miss day",
            render: () => (
              <Switch
                checked={streakFreeze}
                onCheckedChange={setStreakFreeze}
                aria-label="Streak freeze"
              />
            ),
          },
          {
            id: "learning.difficulty",
            title: "Default difficulty",
            keywords: "difficulty level beginner intermediate advanced",
            render: () => (
              <Select value={autodifficulty} onValueChange={setAutodifficulty}>
                <SelectTrigger className="h-9 w-44 rounded-control border-border bg-background type-nav">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            ),
          },
          {
            id: "learning.focusMode",
            title: "Focus mode",
            description: "Hide distractions during study sessions.",
            keywords: "focus mode distraction",
            render: () => (
              <Switch checked={focusMode} onCheckedChange={setFocusMode} aria-label="Focus mode" />
            ),
          },
          {
            id: "learning.studyReminder",
            title: "Study reminder",
            description: "Daily push notification at your goal time.",
            keywords: "reminder study notification daily",
            render: () => (
              <Switch
                checked={studyReminder}
                onCheckedChange={setStudyReminder}
                aria-label="Study reminder"
              />
            ),
          },
          {
            id: "learning.showHidden",
            title: "Show hidden lessons",
            description: "Reveal advanced lessons not yet unlocked.",
            keywords: "hidden lessons show unlock",
            render: () => (
              <Switch
                checked={showHidden}
                onCheckedChange={setShowHidden}
                aria-label="Show hidden lessons"
              />
            ),
          },
        ],
      },
      {
        id: "notifications",
        label: "Notifications",
        icon: Bell,
        settings: [
          {
            id: "notif.desktop",
            title: "Desktop notifications",
            keywords: "desktop notifications push browser",
            render: () => (
              <Switch
                checked={desktopNotif}
                onCheckedChange={setDesktopNotif}
                aria-label="Desktop notifications"
              />
            ),
          },
          {
            id: "notif.email",
            title: "Email notifications",
            keywords: "email notifications",
            render: () => (
              <Switch
                checked={emailNotif}
                onCheckedChange={setEmailNotif}
                aria-label="Email notifications"
              />
            ),
          },
          {
            id: "notif.digest",
            title: "Weekly digest",
            description: "Weekly summary of progress and community highlights.",
            keywords: "weekly digest summary email",
            render: () => (
              <Switch
                checked={weeklyDigest}
                onCheckedChange={setWeeklyDigest}
                aria-label="Weekly digest"
              />
            ),
          },
          {
            id: "notif.achievements",
            title: "Achievement alerts",
            keywords: "achievements badges notifications",
            render: () => (
              <Switch
                checked={achievementNotif}
                onCheckedChange={setAchievementNotif}
                aria-label="Achievement alerts"
              />
            ),
          },
          {
            id: "notif.mentions",
            title: "Mentions & replies",
            keywords: "mentions replies community notifications",
            render: () => (
              <Switch
                checked={mentionNotif}
                onCheckedChange={setMentionNotif}
                aria-label="Mentions"
              />
            ),
          },
          {
            id: "notif.projects",
            title: "Project updates",
            keywords: "project updates notifications",
            render: () => <Switch defaultChecked aria-label="Project updates" />,
          },
          {
            id: "notif.research",
            title: "New research papers",
            keywords: "research papers notifications new",
            render: () => <Switch defaultChecked aria-label="Research notifications" />,
          },
        ],
      },
      {
        id: "accessibility",
        label: "Accessibility",
        icon: Eye,
        settings: [
          {
            id: "a11y.contrast",
            title: "High contrast",
            description: "Increase contrast ratios throughout the UI.",
            keywords: "high contrast accessibility",
            render: () => (
              <Switch
                checked={highContrast}
                onCheckedChange={setHighContrast}
                aria-label="High contrast"
              />
            ),
          },
          {
            id: "a11y.motion",
            title: "Reduced motion",
            description: "Minimize animations and transitions.",
            keywords: "reduced motion animation accessibility",
            render: () => (
              <Switch
                checked={reducedMotion}
                onCheckedChange={setReducedMotion}
                aria-label="Reduced motion"
              />
            ),
          },
          {
            id: "a11y.largeText",
            title: "Large text",
            description: "Increase base font size across the UI.",
            keywords: "large text accessibility font size",
            render: () => (
              <Switch checked={largeText} onCheckedChange={setLargeText} aria-label="Large text" />
            ),
          },
          {
            id: "a11y.focusHighlight",
            title: "Focus highlight",
            description: "Show visible focus ring on all interactive elements.",
            keywords: "focus highlight ring keyboard navigation",
            render: () => (
              <Switch
                checked={focusHighlight}
                onCheckedChange={setFocusHighlight}
                aria-label="Focus highlight"
              />
            ),
          },
          {
            id: "a11y.keyboard",
            title: "Keyboard navigation",
            description: "Full keyboard control for all workspace features.",
            keywords: "keyboard navigation shortcut accessibility",
            render: () => <Switch defaultChecked aria-label="Keyboard navigation" />,
          },
        ],
      },
      {
        id: "privacy",
        label: "Privacy",
        icon: Lock,
        settings: [
          {
            id: "privacy.publicProfile",
            title: "Public profile",
            description: "Allow others to view your engineering profile.",
            keywords: "public profile privacy",
            render: () => (
              <Switch
                checked={publicProfile}
                onCheckedChange={setPublicProfile}
                aria-label="Public profile"
              />
            ),
          },
          {
            id: "privacy.shareProgress",
            title: "Share progress",
            description: "Show progress stats on your public profile.",
            keywords: "share progress privacy",
            render: () => (
              <Switch
                checked={shareProgress}
                onCheckedChange={setShareProgress}
                aria-label="Share progress"
              />
            ),
          },
          {
            id: "privacy.telemetry",
            title: "Usage analytics",
            description: "Help improve OEH by sending anonymous usage data.",
            keywords: "telemetry analytics privacy data",
            render: () => (
              <Switch checked={telemetry} onCheckedChange={setTelemetry} aria-label="Telemetry" />
            ),
          },
          {
            id: "privacy.export",
            title: "Export my data",
            description: "Download all your data as JSON.",
            keywords: "export data download privacy",
            render: () => (
              <button
                type="button"
                className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 type-nav text-muted-foreground hover:bg-elevated hover:text-foreground transition-colors duration-150"
              >
                <Download className="size-3.5" strokeWidth={1.75} />
                Export
              </button>
            ),
          },
        ],
      },
      {
        id: "account",
        label: "Account",
        icon: User,
        settings: [
          {
            id: "account.username",
            title: "Username",
            keywords: "username handle account",
            render: () => <Input defaultValue="you@oeh" className="h-9 w-48 type-nav" />,
          },
          {
            id: "account.email",
            title: "Email",
            keywords: "email account",
            render: () => (
              <Input defaultValue="you@example.com" type="email" className="h-9 w-48 type-nav" />
            ),
          },
          {
            id: "account.bio",
            title: "Bio",
            keywords: "bio account profile",
            render: () => (
              <Input defaultValue="Inference Engineering @ OEH" className="h-9 w-64 type-nav" />
            ),
          },
          {
            id: "account.connected",
            title: "Connected accounts",
            description: "GitHub, Google, and other OAuth providers.",
            keywords: "connected accounts github google oauth",
            render: () => (
              <div className="flex flex-wrap gap-1.5">
                {["GitHub", "Google"].map((p) => (
                  <span
                    key={p}
                    className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 type-cli text-primary"
                  >
                    {p} ✓
                  </span>
                ))}
              </div>
            ),
          },
        ],
      },
      {
        id: "api",
        label: "API Keys",
        icon: Key,
        settings: [
          {
            id: "api.github",
            title: "GitHub token",
            description: "For repo sync and project management.",
            keywords: "github token api key",
            render: () => (
              <Input
                value={githubToken}
                onChange={(e) => setGithubToken(e.target.value)}
                placeholder="ghp_xxxx…"
                type="password"
                className="h-9 w-56 type-cli font-mono"
              />
            ),
          },
          {
            id: "api.openai",
            title: "OpenAI key",
            description: "Used for AI mentor explanations.",
            keywords: "openai api key gpt",
            render: () => (
              <Input
                value={openaiKey}
                onChange={(e) => setOpenaiKey(e.target.value)}
                placeholder="sk-xxxx…"
                type="password"
                className="h-9 w-56 type-cli font-mono"
              />
            ),
          },
          {
            id: "api.openrouter",
            title: "OpenRouter key",
            description: "Fallback for open-source model access.",
            keywords: "openrouter api key llm",
            render: () => (
              <Input
                value={openrouterKey}
                onChange={(e) => setOpenrouterKey(e.target.value)}
                placeholder="or-xxxx…"
                type="password"
                className="h-9 w-56 type-cli font-mono"
              />
            ),
          },
          {
            id: "api.hf",
            title: "HuggingFace token",
            description: "For model downloads and dataset access.",
            keywords: "huggingface token hf api",
            render: () => (
              <Input
                value={hfToken}
                onChange={(e) => setHfToken(e.target.value)}
                placeholder="hf_xxxx…"
                type="password"
                className="h-9 w-56 type-cli font-mono"
              />
            ),
          },
          {
            id: "api.local",
            title: "Local model endpoint",
            description: "Ollama / vLLM local server URL.",
            keywords: "local model ollama vllm endpoint",
            render: () => (
              <Input defaultValue="http://localhost:8080" className="h-9 w-56 type-cli font-mono" />
            ),
          },
        ],
      },
      {
        id: "cli",
        label: "CLI & Workspace",
        icon: Terminal,
        settings: [
          {
            id: "cli.token",
            title: "CLI Authentication Token",
            description: "Generate a token to authenticate the OEH CLI on your machine. Paste it into 'oeh login'.",
            keywords: "cli token workspace oeh login authentication",
            render: () => (
              <div className="w-full space-y-4">
                {/* 1-Line CLI Install instructions */}
                <div className="rounded-xl border border-border bg-background p-3.5 space-y-2.5">
                  <p className="text-xs font-semibold text-foreground">1-Line CLI Installer (No Go needed)</p>
                  <div className="space-y-2">
                    <div>
                      <p className="text-[10px] text-muted-foreground mb-1">Windows (PowerShell)</p>
                      <code className="block rounded bg-muted/60 px-2 py-1 font-mono text-[11px] text-foreground select-all">
                        irm https://install.openengineering.dev/windows.ps1 | iex
                      </code>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground mb-1">macOS / Linux (Bash/Zsh)</p>
                      <code className="block rounded bg-muted/60 px-2 py-1 font-mono text-[11px] text-foreground select-all">
                        curl -fsSL https://install.openengineering.dev | sh
                      </code>
                    </div>
                  </div>
                </div>

                {/* Token generator */}
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <label className="mb-1.5 block text-xs text-muted-foreground">Label (device name)</label>
                    <Input
                      value={cliTokenLabel}
                      onChange={(e) => setCliTokenLabel(e.target.value)}
                      placeholder="My MacBook / WSL Machine"
                      className="h-9 w-full type-cli"
                    />
                  </div>
                  <button
                    onClick={() => {
                      const t = generateCliToken(cliTokenLabel || "My Machine");
                      setCopiedToken(t.token);
                      void navigator.clipboard.writeText(t.token);
                    }}
                    className="h-9 shrink-0 rounded-control border border-primary/30 bg-primary/10 px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary/20"
                  >
                    Generate &amp; Copy
                  </button>
                </div>

                {copiedToken && (
                  <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-3">
                    <p className="mb-1 text-xs font-medium text-green-400">Token generated and copied! Run this:</p>
                    <code className="block rounded bg-background px-2 py-1.5 font-mono text-xs text-foreground">
                      oeh login --token {copiedToken}
                    </code>
                    <p className="mt-1.5 text-xs text-muted-foreground">Store this safely. You won't see it again.</p>
                  </div>
                )}

                {/* Active tokens list */}
                {cliTokens.filter((t) => t.active).length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground">Active tokens</p>
                    {cliTokens.filter((t) => t.active).map((t) => (
                      <div key={t.id} className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2">
                        <div>
                          <p className="text-xs font-medium text-foreground">{t.label}</p>
                          <p className="text-[10px] text-muted-foreground">
                            Created {new Date(t.createdAt).toLocaleDateString()}
                            {t.lastUsedAt ? ` · Last used ${new Date(t.lastUsedAt).toLocaleDateString()}` : " · Never used"}
                          </p>
                        </div>
                        <button
                          onClick={() => revokeCliToken(t.id)}
                          className="rounded px-2 py-1 text-xs text-red-400 transition-colors hover:bg-red-400/10"
                        >
                          Revoke
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ),
          },
          {
            id: "cli.install",
            title: "Install OEH CLI",
            description: "Install the Go-based CLI on your local machine.",
            keywords: "cli install go oeh workspace",
            render: () => (
              <div className="space-y-2">
                <div className="rounded-lg border border-border bg-[#0d0d0d] px-3 py-2.5 font-mono text-xs text-foreground/90">
                  go install github.com/open-engineering-hub/oeh-cli@latest
                </div>
                <p className="text-xs text-muted-foreground">
                  Requires Go 1.22+. After install, run{" "}
                  <code className="rounded bg-border px-1 font-mono text-xs">oeh doctor</code>{" "}
                  to verify your environment.
                </p>
              </div>
            ),
          },
          {
            id: "cli.codespaces",
            title: "GitHub Codespaces Mode",
            description: "Open labs directly in a browser-based Linux environment. Uses your GitHub account's free Codespaces quota (120h/month).",
            keywords: "codespaces github browser linux workspace cloud",
            render: () => (
              <a
                href="https://codespaces.new?template_repository=open-engineering-hub/oeh-workspace"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 items-center gap-2 rounded-control border border-border bg-elevated px-3 text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                Open Codespace Template
              </a>
            ),
          },
        ],
      },
      {
        id: "advanced",
        label: "Advanced",
        icon: Wrench,
        settings: [
          {
            id: "adv.experimental",
            title: "Experimental features",
            description: "Enable beta features that may be unstable.",
            keywords: "experimental features beta",
            render: () => (
              <Switch
                checked={experimental}
                onCheckedChange={setExperimental}
                aria-label="Experimental features"
              />
            ),
          },
          {
            id: "adv.devMode",
            title: "Developer mode",
            description: "Show debug panels and workspace JSON.",
            keywords: "developer mode debug",
            render: () => (
              <Switch
                checked={developerMode}
                onCheckedChange={setDeveloperMode}
                aria-label="Developer mode"
              />
            ),
          },
          {
            id: "adv.debug",
            title: "Debug logging",
            description: "Log verbose output to the browser console.",
            keywords: "debug logging console",
            render: () => (
              <Switch
                checked={debugMode}
                onCheckedChange={setDebugMode}
                aria-label="Debug logging"
              />
            ),
          },
          {
            id: "adv.reset",
            title: "Reset workspace",
            description: "Clear all local settings and return to defaults.",
            keywords: "reset workspace clear defaults",
            render: () => (
              <button
                type="button"
                className="flex items-center gap-1.5 rounded-lg border border-danger/40 px-3 py-1.5 type-nav text-danger hover:bg-danger/10 transition-colors duration-150"
              >
                <RotateCcw className="size-3.5" strokeWidth={1.75} />
                Reset
              </button>
            ),
          },
          {
            id: "adv.export",
            title: "Export settings",
            description: "Download all settings as a JSON file.",
            keywords: "export settings json",
            render: () => (
              <button
                type="button"
                className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 type-nav text-muted-foreground hover:bg-elevated hover:text-foreground transition-colors duration-150"
              >
                <Upload className="size-3.5" strokeWidth={1.75} />
                Export
              </button>
            ),
          },
          {
            id: "adv.import",
            title: "Import settings",
            description: "Load settings from a JSON file.",
            keywords: "import settings json",
            render: () => (
              <button
                type="button"
                className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 type-nav text-muted-foreground hover:bg-elevated hover:text-foreground transition-colors duration-150"
              >
                <Download className="size-3.5" strokeWidth={1.75} />
                Import
              </button>
            ),
          },
        ],
      },
    ],
    [
      theme,
      sidebarCollapsed,
      contextPanelOpen,
      terminalHeight,
      fontSize,
      fontFamily,
      tabSize,
      minimap,
      wordWrap,
      formatOnSave,
      autoSave,
      cursorBlink,
      ligatures,
      lineNumbers,
      bracketPair,
      stickyScroll,
      shell,
      termFontSize,
      scrollback,
      copyOnSelect,
      gpuRendering,
      persistSessions,
      autoExplain,
      autoHint,
      mentorDifficulty,
      mentorVerbose,
      mentorLanguage,
      showReferences,
      dailyGoal,
      weeklyGoal,
      readingSpeed,
      streakFreeze,
      focusMode,
      studyReminder,
      autodifficulty,
      showHidden,
      desktopNotif,
      emailNotif,
      weeklyDigest,
      achievementNotif,
      mentionNotif,
      highContrast,
      reducedMotion,
      largeText,
      focusHighlight,
      publicProfile,
      shareProgress,
      telemetry,
      githubToken,
      openaiKey,
      openrouterKey,
      hfToken,
      experimental,
      developerMode,
      debugMode,
    ],
  );

  // Search filtering
  const matchedCategories = useMemo(() => {
    if (!query.trim()) return categories;
    const q = query.toLowerCase();
    return categories
      .map((cat) => ({
        ...cat,
        settings: cat.settings.filter(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            s.description?.toLowerCase().includes(q) ||
            s.keywords?.toLowerCase().includes(q),
        ),
      }))
      .filter((cat) => cat.settings.length > 0);
  }, [categories, query]);

  const activeMatchedCat = query.trim()
    ? matchedCategories
    : matchedCategories.filter((c) => c.id === activeCategory);

  return (
    <div className="flex h-full min-h-0">
      {/* LEFT SIDEBAR — Categories */}
      <aside className="hidden w-52 shrink-0 flex-col border-r border-border bg-sidebar lg:flex">
        {/* Title */}
        <div className="border-b border-border px-4 py-3">
          <h1 className="type-heading text-foreground">Settings</h1>
          <p className="type-caption mt-0.5">Workspace configuration</p>
        </div>

        {/* Search */}
        <div className="border-b border-border p-3">
          <label className="flex h-8 items-center gap-2 rounded-lg border border-border bg-background px-2.5">
            <Search className="size-3.5 shrink-0 text-muted-foreground" strokeWidth={1.75} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search settings…"
              className="min-w-0 flex-1 bg-transparent type-caption text-foreground outline-none placeholder:text-muted-foreground"
              aria-label="Search settings"
            />
          </label>
        </div>

        {/* Category nav */}
        <nav className="flex-1 overflow-y-auto py-1">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id && !query.trim();
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setActiveCategory(cat.id);
                  setQuery("");
                }}
                className={cn(
                  "flex w-full items-center gap-2.5 px-4 py-2 text-left type-nav transition-colors duration-150",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
                )}
              >
                <cat.icon className="size-4 shrink-0" strokeWidth={1.75} />
                <span className="truncate">{cat.label}</span>
                <ChevronRight
                  className={cn(
                    "ml-auto size-3 shrink-0 text-muted-foreground/40 transition-opacity",
                    isActive ? "opacity-100" : "opacity-0",
                  )}
                  strokeWidth={1.75}
                />
              </button>
            );
          })}
        </nav>
      </aside>

      {/* MAIN SETTINGS PANEL */}
      <div className="flex min-w-0 flex-1">
        <div className="min-w-0 flex-1 overflow-y-auto px-6 py-6">
          {/* Workspace Profiles */}
          {(activeCategory === "appearance" ||
            query.toLowerCase().includes("profile") ||
            query.toLowerCase().includes("workspace")) &&
            !query.trim() && (
              <section className="mb-8">
                <h2 className="type-h2 text-foreground mb-1">Workspace Profiles</h2>
                <p className="type-caption mb-4">
                  Switch your entire workspace configuration in one click
                </p>
                <div className="flex flex-wrap gap-2">
                  {workspaceProfiles.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActiveProfile(p.id)}
                      className={cn(
                        "rounded-xl border px-4 py-3 text-left transition-colors duration-150",
                        activeProfile === p.id
                          ? "border-primary/50 bg-primary/10"
                          : "border-border bg-surface hover:bg-elevated",
                      )}
                    >
                      <p
                        className={cn(
                          "type-nav",
                          activeProfile === p.id ? "text-primary" : "text-foreground",
                        )}
                      >
                        {p.label}
                      </p>
                      <p className="mt-0.5 type-caption">{p.desc}</p>
                    </button>
                  ))}
                </div>
              </section>
            )}

          {/* Settings sections */}
          {activeMatchedCat.map((cat) => (
            <section key={cat.id} className="mb-8">
              {(query.trim() || matchedCategories.length > 1) && (
                <div className="mb-4 flex items-center gap-2 border-b border-border pb-2">
                  <cat.icon className="size-4 text-muted-foreground" strokeWidth={1.75} />
                  <h2 className="type-h2 text-foreground">{cat.label}</h2>
                </div>
              )}
              {!query.trim() && matchedCategories.length === 1 && (
                <h2 className="type-h2 text-foreground mb-4">{cat.label}</h2>
              )}
              <div className="divide-y divide-border rounded-xl border border-border overflow-hidden">
                {cat.settings.map((setting) => {
                  const titleWithHighlight = query.trim() ? setting.title : setting.title;
                  return (
                    <SettingRow
                      key={setting.id}
                      id={setting.id}
                      title={titleWithHighlight}
                      description={setting.description}
                      control={setting.render()}
                    />
                  );
                })}
              </div>
            </section>
          ))}

          {matchedCategories.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Search className="mb-3 size-8 text-muted-foreground/40" strokeWidth={1.5} />
              <p className="type-nav text-muted-foreground">No settings found for "{query}"</p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mt-2 type-caption text-primary hover:underline"
              >
                Clear search
              </button>
            </div>
          )}
        </div>

        {/* LIVE PREVIEW PANEL */}
        <aside className="hidden w-64 shrink-0 flex-col border-l border-border bg-surface xl:flex">
          <div className="border-b border-border px-4 py-2.5">
            <p className="type-nav text-foreground flex items-center gap-1.5">
              <Monitor className="size-4" strokeWidth={1.75} />
              Live Preview
            </p>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Mini theme preview */}
            <div>
              <p className="type-label mb-2">Theme</p>
              <div
                className="overflow-hidden rounded-lg border border-border"
                style={{
                  background:
                    theme === "dark" ? "oklch(0.205 0.012 262)" : "oklch(0.985 0.002 250)",
                  padding: "12px",
                }}
              >
                {/* Fake editor */}
                <div
                  className="mb-2 flex items-center gap-1.5 rounded-md px-2 py-1.5"
                  style={{
                    background: theme === "dark" ? "oklch(0.245 0.015 263)" : "oklch(1 0 0)",
                  }}
                >
                  <div
                    className="h-2 w-2 rounded-full"
                    style={{ background: "var(--color-primary)" }}
                  />
                  <div
                    className="h-1.5 flex-1 rounded-sm"
                    style={{ background: "var(--color-border)" }}
                  />
                </div>
                {[
                  "var(--color-primary)",
                  "var(--color-accent)",
                  "var(--color-research)",
                  "var(--color-warning)",
                ].map((c, i) => (
                  <div
                    key={i}
                    className="mb-1 h-1 rounded-sm"
                    style={{
                      background: `color-mix(in oklab, ${c} 70%, transparent)`,
                      width: `${60 + i * 10}%`,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Font preview */}
            <div>
              <p className="type-label mb-2">Font · {fontFamily}</p>
              <div className="rounded-lg border border-border bg-elevated px-3 py-2">
                <code
                  className="block text-xs text-foreground"
                  style={{
                    fontFamily: `${fontFamily}, monospace`,
                    fontSize: `${Math.max(10, fontSize - 2)}px`,
                  }}
                >
                  fn main() {"{"}
                  <br />
                  {"  "}println!("router");
                  <br />
                  {"}"}
                </code>
              </div>
            </div>

            {/* Terminal preview */}
            <div>
              <p className="type-label mb-2">Terminal</p>
              <div
                className="rounded-lg p-2"
                style={{
                  background: "var(--color-terminal)",
                  fontFamily: `${fontFamily}, monospace`,
                  fontSize: `${termFontSize}px`,
                }}
              >
                <div className="text-primary">$ cargo build</div>
                <div style={{ color: "var(--color-terminal-foreground)", opacity: 0.7 }}>
                  Finished in 2.4s
                </div>
                <div
                  className="flex items-center gap-1"
                  style={{ color: "var(--color-terminal-foreground)" }}
                >
                  ${" "}
                  <span
                    className="inline-block h-3 w-1.5 animate-pulse"
                    style={{ background: "var(--color-terminal-foreground)" }}
                  />
                </div>
              </div>
            </div>

            {/* Quick shortcuts */}
            <div>
              <p className="type-label mb-2">Keyboard</p>
              <div className="space-y-1">
                {[
                  { label: "Command Palette", key: "⌘K" },
                  { label: "Toggle Terminal", key: "Ctrl `" },
                  { label: "Labs", key: "⌘⇧L" },
                ].map((s) => (
                  <div key={s.label} className="flex items-center justify-between">
                    <span className="type-caption">{s.label}</span>
                    <kbd className="rounded border border-border bg-elevated px-1.5 py-0.5 type-cli">
                      {s.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

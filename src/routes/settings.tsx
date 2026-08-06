import { useMemo, useState, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { Page, PageHeader, Section, Stack } from "@/components/layout/page";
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
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Open Engineering Hub" },
      {
        name: "description",
        content: "Editor, terminal, keyboard and account preferences for Open Engineering Hub.",
      },
      { property: "og:title", content: "Settings — Open Engineering Hub" },
      {
        property: "og:description",
        content: "Editor, terminal, keyboard and account preferences for Open Engineering Hub.",
      },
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
  settings: SettingDef[];
};

function useLocalSetting<T>(initial: T) {
  return useState<T>(initial);
}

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

  const [fontSize, setFontSize] = useLocalSetting(14);
  const [fontFamily, setFontFamily] = useLocalSetting("JetBrains Mono");
  const [tabSize, setTabSize] = useLocalSetting(2);
  const [minimap, setMinimap] = useLocalSetting(true);
  const [wordWrap, setWordWrap] = useLocalSetting(false);
  const [formatOnSave, setFormatOnSave] = useLocalSetting(true);
  const [cursorBlink, setCursorBlink] = useLocalSetting(true);
  const [shell, setShell] = useLocalSetting("zsh");
  const [scrollback, setScrollback] = useLocalSetting(5000);
  const [bellStyle, setBellStyle] = useLocalSetting("visual");
  const [copyOnSelect, setCopyOnSelect] = useLocalSetting(false);
  const [commandPaletteKey, setCommandPaletteKey] = useLocalSetting("Cmd K");
  const [saveKey, setSaveKey] = useLocalSetting("Cmd S");
  const [toggleTerminalKey, setToggleTerminalKey] = useLocalSetting("Ctrl `");
  const [emailNotifications, setEmailNotifications] = useLocalSetting(true);
  const [discussionReplies, setDiscussionReplies] = useLocalSetting(true);
  const [weeklyDigest, setWeeklyDigest] = useLocalSetting(false);
  const [displayName, setDisplayName] = useLocalSetting("you@example.com");
  const [twoFactor, setTwoFactor] = useLocalSetting(false);
  const [telemetry, setTelemetry] = useLocalSetting(true);
  const [experimental, setExperimental] = useLocalSetting(false);
  const [hardwareAccel, setHardwareAccel] = useLocalSetting(true);

  const categories: Category[] = useMemo(
    () => [
      {
        id: "appearance",
        label: "Appearance",
        settings: [
          {
            id: "workbench.colorTheme",
            title: "Color theme",
            description: "Switch between dark and light UI.",
            keywords: "theme dark light appearance",
            render: () => (
              <Select value={theme} onValueChange={(v) => setTheme(v as "dark" | "light")}>
                <SelectTrigger className="h-9 rounded-control border-border bg-background type-nav">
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
            id: "workbench.sidebar.collapsed",
            title: "Collapse sidebar",
            description: "Start with the primary sidebar collapsed.",
            keywords: "sidebar collapse nav",
            render: () => (
              <Switch checked={sidebarCollapsed} onCheckedChange={setSidebarCollapsed} aria-label="Collapse sidebar" />
            ),
          },
          {
            id: "workbench.contextPanel.visible",
            title: "Show context panel",
            description: "Show the right-hand context panel by default.",
            keywords: "context panel right rail",
            render: () => (
              <Switch checked={contextPanelOpen} onCheckedChange={toggleContextPanel} aria-label="Show context panel" />
            ),
          },
        ],
      },
      {
        id: "editor",
        label: "Editor",
        settings: [
          {
            id: "editor.fontSize",
            title: "Font size",
            description: "Editor text size in pixels.",
            keywords: "font size text",
            render: () => (
              <div className="flex items-center gap-3">
                <Slider min={11} max={20} step={1} value={[fontSize]} onValueChange={([v]) => setFontSize(v ?? fontSize)} />
                <span className="w-8 shrink-0 type-cli text-muted-foreground">{fontSize}</span>
              </div>
            ),
          },
          {
            id: "editor.fontFamily",
            title: "Font family",
            keywords: "font family mono typeface",
            render: () => (
              <Select value={fontFamily} onValueChange={setFontFamily}>
                <SelectTrigger className="h-9 rounded-control border-border bg-background type-nav">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="JetBrains Mono">JetBrains Mono</SelectItem>
                  <SelectItem value="Fira Code">Fira Code</SelectItem>
                  <SelectItem value="IBM Plex Mono">IBM Plex Mono</SelectItem>
                </SelectContent>
              </Select>
            ),
          },
          {
            id: "editor.tabSize",
            title: "Tab size",
            keywords: "tab size indent",
            render: () => (
              <div className="flex items-center gap-3">
                <Slider min={2} max={8} step={2} value={[tabSize]} onValueChange={([v]) => setTabSize(v ?? tabSize)} />
                <span className="w-8 shrink-0 type-cli text-muted-foreground">{tabSize}</span>
              </div>
            ),
          },
          {
            id: "editor.minimap.enabled",
            title: "Minimap",
            description: "Show a code minimap on the right edge.",
            keywords: "minimap overview",
            render: () => <Switch checked={minimap} onCheckedChange={setMinimap} aria-label="Minimap" />,
          },
          {
            id: "editor.wordWrap",
            title: "Word wrap",
            keywords: "wrap line",
            render: () => <Switch checked={wordWrap} onCheckedChange={setWordWrap} aria-label="Word wrap" />,
          },
          {
            id: "editor.formatOnSave",
            title: "Format on save",
            keywords: "format prettier save",
            render: () => <Switch checked={formatOnSave} onCheckedChange={setFormatOnSave} aria-label="Format on save" />,
          },
          {
            id: "editor.cursorBlinking",
            title: "Cursor blinking",
            keywords: "cursor blink",
            render: () => <Switch checked={cursorBlink} onCheckedChange={setCursorBlink} aria-label="Cursor blinking" />,
          },
        ],
      },
      {
        id: "terminal",
        label: "Terminal",
        settings: [
          {
            id: "terminal.integrated.defaultProfile",
            title: "Default shell",
            keywords: "shell zsh bash fish",
            render: () => (
              <Select value={shell} onValueChange={setShell}>
                <SelectTrigger className="h-9 rounded-control border-border bg-background type-nav">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="zsh">zsh</SelectItem>
                  <SelectItem value="bash">bash</SelectItem>
                  <SelectItem value="fish">fish</SelectItem>
                </SelectContent>
              </Select>
            ),
          },
          {
            id: "terminal.integrated.visible",
            title: "Open terminal on launch",
            keywords: "terminal open panel",
            render: () => <Switch checked={terminalOpen} onCheckedChange={setTerminalOpen} aria-label="Open terminal on launch" />,
          },
          {
            id: "terminal.integrated.panelHeight",
            title: "Panel height",
            description: `${TERMINAL_MIN_HEIGHT}–${TERMINAL_MAX_HEIGHT}px`,
            keywords: "terminal height panel size",
            render: () => (
              <div className="flex items-center gap-3">
                <Slider
                  min={TERMINAL_MIN_HEIGHT}
                  max={TERMINAL_MAX_HEIGHT}
                  step={8}
                  value={[terminalHeight]}
                  onValueChange={([v]) => setTerminalHeight(v ?? terminalHeight)}
                />
                <span className="w-12 shrink-0 type-cli text-muted-foreground">{terminalHeight}px</span>
              </div>
            ),
          },
          {
            id: "terminal.integrated.scrollback",
            title: "Scrollback lines",
            keywords: "scrollback buffer history",
            render: () => (
              <Input
                type="number"
                value={scrollback}
                onChange={(e) => setScrollback(Number(e.target.value) || 0)}
                className="h-9 rounded-control"
              />
            ),
          },
          {
            id: "terminal.integrated.bellStyle",
            title: "Bell style",
            keywords: "bell sound",
            render: () => (
              <Select value={bellStyle} onValueChange={setBellStyle}>
                <SelectTrigger className="h-9 rounded-control border-border bg-background type-nav">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="visual">Visual</SelectItem>
                  <SelectItem value="sound">Sound</SelectItem>
                </SelectContent>
              </Select>
            ),
          },
          {
            id: "terminal.integrated.copyOnSelection",
            title: "Copy on selection",
            keywords: "copy select clipboard",
            render: () => <Switch checked={copyOnSelect} onCheckedChange={setCopyOnSelect} aria-label="Copy on selection" />,
          },
        ],
      },
      {
        id: "keyboard",
        label: "Keyboard",
        settings: [
          {
            id: "keybindings.commandPalette",
            title: "Command palette",
            keywords: "keybinding shortcut command palette",
            render: () => (
              <Input value={commandPaletteKey} onChange={(e) => setCommandPaletteKey(e.target.value)} className="h-9 rounded-control type-cli" />
            ),
          },
          {
            id: "keybindings.save",
            title: "Save",
            keywords: "keybinding shortcut save",
            render: () => <Input value={saveKey} onChange={(e) => setSaveKey(e.target.value)} className="h-9 rounded-control type-cli" />,
          },
          {
            id: "keybindings.toggleTerminal",
            title: "Toggle terminal",
            keywords: "keybinding shortcut terminal toggle",
            render: () => (
              <Input value={toggleTerminalKey} onChange={(e) => setToggleTerminalKey(e.target.value)} className="h-9 rounded-control type-cli" />
            ),
          },
        ],
      },
      {
        id: "notifications",
        label: "Notifications",
        settings: [
          {
            id: "notifications.email",
            title: "Email notifications",
            keywords: "notifications email",
            render: () => <Switch checked={emailNotifications} onCheckedChange={setEmailNotifications} aria-label="Email notifications" />,
          },
          {
            id: "notifications.discussionReplies",
            title: "Discussion replies",
            keywords: "notifications discussion replies",
            render: () => <Switch checked={discussionReplies} onCheckedChange={setDiscussionReplies} aria-label="Discussion replies" />,
          },
          {
            id: "notifications.weeklyDigest",
            title: "Weekly digest",
            keywords: "notifications digest weekly email",
            render: () => <Switch checked={weeklyDigest} onCheckedChange={setWeeklyDigest} aria-label="Weekly digest" />,
          },
        ],
      },
      {
        id: "account",
        label: "Account",
        settings: [
          {
            id: "account.email",
            title: "Account email",
            keywords: "account email profile",
            render: () => (
              <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="h-9 rounded-control" />
            ),
          },
          {
            id: "account.twoFactor",
            title: "Two-factor authentication",
            keywords: "account 2fa security",
            render: () => <Switch checked={twoFactor} onCheckedChange={setTwoFactor} aria-label="Two-factor authentication" />,
          },
        ],
      },
      {
        id: "advanced",
        label: "Advanced",
        settings: [
          {
            id: "telemetry.enabled",
            title: "Usage telemetry",
            keywords: "telemetry analytics privacy",
            render: () => <Switch checked={telemetry} onCheckedChange={setTelemetry} aria-label="Usage telemetry" />,
          },
          {
            id: "experimental.features",
            title: "Experimental features",
            keywords: "experimental beta features",
            render: () => <Switch checked={experimental} onCheckedChange={setExperimental} aria-label="Experimental features" />,
          },
          {
            id: "hardwareAcceleration.enabled",
            title: "Hardware acceleration",
            keywords: "gpu render hardware acceleration",
            render: () => <Switch checked={hardwareAccel} onCheckedChange={setHardwareAccel} aria-label="Hardware acceleration" />,
          },
        ],
      },
    ],
    [
      theme,
      setTheme,
      sidebarCollapsed,
      setSidebarCollapsed,
      contextPanelOpen,
      toggleContextPanel,
      terminalOpen,
      setTerminalOpen,
      terminalHeight,
      setTerminalHeight,
      fontSize,
      fontFamily,
      tabSize,
      minimap,
      wordWrap,
      formatOnSave,
      cursorBlink,
      shell,
      scrollback,
      bellStyle,
      copyOnSelect,
      commandPaletteKey,
      saveKey,
      toggleTerminalKey,
      emailNotifications,
      discussionReplies,
      weeklyDigest,
      displayName,
      twoFactor,
      telemetry,
      experimental,
      hardwareAccel,
    ],
  );

  const [activeCategory, setActiveCategory] = useState("appearance");
  const [query, setQuery] = useState("");

  const visibleCategories = useMemo(() => {
    if (!query.trim()) return categories;
    const q = query.toLowerCase();
    return categories
      .map((c) => ({
        ...c,
        settings: c.settings.filter(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            s.id.toLowerCase().includes(q) ||
            (s.keywords ?? "").toLowerCase().includes(q),
        ),
      }))
      .filter((c) => c.settings.length > 0);
  }, [categories, query]);

  return (
    <Page measure="dashboard">
      <Stack gap="section">
        <PageHeader
          eyebrow="Preferences"
          title="Settings"
          description="Configure the editor, terminal, keyboard and account preferences for this workspace."
        />

        <label className="flex h-10 max-w-md items-center gap-2 rounded-control border border-border bg-background px-3">
          <Search className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search settings"
            className="min-w-0 flex-1 bg-transparent type-nav text-foreground outline-none placeholder:text-muted-foreground"
          />
        </label>

        <div className="grid min-w-0 gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10">
          <nav aria-label="Setting categories" className="min-w-0 lg:sticky lg:top-4 lg:self-start">
            <ul className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:pb-0">
              {categories.map((c) => (
                <li key={c.id} className="shrink-0 lg:shrink">
                  <button
                    type="button"
                    onClick={() => setActiveCategory(c.id)}
                    aria-current={activeCategory === c.id}
                    className={cn(
                      "block w-full rounded-control px-3 py-2 text-left type-nav transition-colors duration-150",
                      activeCategory === c.id
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-elevated hover:text-foreground",
                    )}
                  >
                    {c.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0">
            <Stack gap="section">
              {(query.trim() ? visibleCategories : visibleCategories.filter((c) => c.id === activeCategory)).map(
                (c) => (
                  <Section key={c.id} title={c.label}>
                    <div>
                      {c.settings.map((s) => (
                        <SettingRow key={s.id} title={s.title} id={s.id} description={s.description} control={s.render()} />
                      ))}
                    </div>
                  </Section>
                ),
              )}
              {query.trim() && visibleCategories.length === 0 && (
                <p className="py-8 text-center type-caption">No settings match “{query}”.</p>
              )}
            </Stack>
          </div>
        </div>
      </Stack>
    </Page>
  );
}

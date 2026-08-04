import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type Theme = "dark" | "light";

export type TerminalTab = {
  id: string;
  title: string;
  /** Reserved: future xterm.js session binding. */
  sessionId?: string;
};

type AppState = {
  theme: Theme;
  sidebarCollapsed: boolean;
  contextPanelOpen: boolean;
  terminalOpen: boolean;
  terminalHeight: number;
  terminalTabs: TerminalTab[];
  activeTerminalTabId: string;
  commandPaletteOpen: boolean;

  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (v: boolean) => void;
  toggleContextPanel: () => void;
  toggleTerminal: () => void;
  setTerminalOpen: (v: boolean) => void;
  setTerminalHeight: (px: number) => void;
  addTerminalTab: () => void;
  closeTerminalTab: (id: string) => void;
  setActiveTerminalTab: (id: string) => void;
  setCommandPaletteOpen: (v: boolean) => void;
};

export const TERMINAL_MIN_HEIGHT = 128;
export const TERMINAL_MAX_HEIGHT = 640;

const clampHeight = (px: number) =>
  Math.min(TERMINAL_MAX_HEIGHT, Math.max(TERMINAL_MIN_HEIGHT, Math.round(px)));

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      theme: "dark",
      sidebarCollapsed: false,
      contextPanelOpen: true,
      terminalOpen: false,
      terminalHeight: 240,
      terminalTabs: [
        { id: "shell-1", title: "shell" },
        { id: "logs-1", title: "logs" },
        { id: "output-1", title: "output" },
        { id: "tests-1", title: "tests" },
      ],
      activeTerminalTabId: "shell-1",
      commandPaletteOpen: false,

      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set({ theme: get().theme === "dark" ? "light" : "dark" }),
      toggleSidebar: () => set({ sidebarCollapsed: !get().sidebarCollapsed }),
      setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
      toggleContextPanel: () => set({ contextPanelOpen: !get().contextPanelOpen }),
      toggleTerminal: () => set({ terminalOpen: !get().terminalOpen }),
      setTerminalOpen: (v) => set({ terminalOpen: v }),
      setTerminalHeight: (px) => set({ terminalHeight: clampHeight(px) }),

      addTerminalTab: () => {
        const tabs = get().terminalTabs;
        const id = `shell-${Date.now()}`;
        set({
          terminalTabs: [...tabs, { id, title: `shell ${tabs.length + 1}` }],
          activeTerminalTabId: id,
          terminalOpen: true,
        });
      },
      closeTerminalTab: (id) => {
        const tabs = get().terminalTabs.filter((t) => t.id !== id);
        const next: TerminalTab[] = tabs.length
          ? tabs
          : [{ id: "shell-1", title: "shell" }];
        const first = next[0]!;
        set({
          terminalTabs: next,
          activeTerminalTabId:
            get().activeTerminalTabId === id ? first.id : get().activeTerminalTabId,
        });
      },
      setActiveTerminalTab: (id) => set({ activeTerminalTabId: id }),
      setCommandPaletteOpen: (v) => set({ commandPaletteOpen: v }),
    }),
    {
      name: "oeh.shell",
      version: 2,
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        theme: s.theme,
        sidebarCollapsed: s.sidebarCollapsed,
        contextPanelOpen: s.contextPanelOpen,
        terminalOpen: s.terminalOpen,
        terminalHeight: s.terminalHeight,
      }),
    },
  ),
);

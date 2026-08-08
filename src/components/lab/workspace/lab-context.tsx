import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { labFiles, labTasks, labValidation, type ValidationCheck } from "@/lib/content/lab-workspace";

/** What the inspector should currently describe. */
export type LabContextMode = "code" | "task" | "validation" | "debug";

export type RunState = "idle" | "running" | "passed" | "failed";

type LayoutPrefs = {
  sidebar: boolean;
  inspector: boolean;
  dock: boolean;
  assistant: boolean;
  sidebarWidth: number;
  inspectorWidth: number;
  dockHeight: number;
  split: boolean;
};

const DEFAULT_LAYOUT: LayoutPrefs = {
  sidebar: true,
  inspector: true,
  dock: true,
  assistant: false,
  sidebarWidth: 288,
  inspectorWidth: 320,
  dockHeight: 232,
  split: false,
};

const STORAGE_KEY = "oeh.lab.layout.v1";

type Ctx = {
  layout: LayoutPrefs;
  setLayout: (patch: Partial<LayoutPrefs>) => void;
  toggle: (key: "sidebar" | "inspector" | "dock" | "assistant" | "split") => void;

  mode: LabContextMode;
  setMode: (m: LabContextMode) => void;

  openFiles: string[];
  activeFile: string;
  openFile: (path: string) => void;
  closeFile: (path: string) => void;

  activeTaskId: string;
  selectTask: (id: string) => void;

  tasks: typeof labTasks;
  toggleTask: (id: string) => void;
  toggleSubtask: (taskId: string, childId: string) => void;
  justCompleted: string | null;

  checks: ValidationCheck[];
  runState: RunState;
  runProgress: number;
  runs: number;
  run: (kind: "run" | "validate") => void;
  reset: () => void;
};

const LabCtx = createContext<Ctx | null>(null);

export function LabProvider({ children }: { children: ReactNode }) {
  const [layout, setLayoutState] = useState<LayoutPrefs>(DEFAULT_LAYOUT);
  const [mode, setMode] = useState<LabContextMode>("code");
  const [openFiles, setOpenFiles] = useState<string[]>([labFiles[0]!.path, "config.json"]);
  const [activeFile, setActiveFile] = useState(labFiles[0]!.path);
  const [activeTaskId, setActiveTaskId] = useState(labTasks[2]!.id);
  const [tasks, setTasks] = useState(labTasks);
  const [justCompleted, setJustCompleted] = useState<string | null>(null);
  const [checks, setChecks] = useState<ValidationCheck[]>(labValidation);
  const [runState, setRunState] = useState<RunState>("idle");
  const [runProgress, setRunProgress] = useState(0);
  const [runs, setRuns] = useState(0);

  /* Restore persisted layout after hydration. */
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setLayoutState((l) => ({ ...l, ...(JSON.parse(raw) as Partial<LayoutPrefs>) }));
    } catch {
      /* ignore */
    }
  }, []);

  const setLayout = useCallback((patch: Partial<LayoutPrefs>) => {
    setLayoutState((l) => {
      const next = { ...l, ...patch };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const toggle = useCallback(
    (key: "sidebar" | "inspector" | "dock" | "assistant" | "split") =>
      setLayoutState((l) => {
        const next = { ...l, [key]: !l[key] };
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          /* ignore */
        }
        return next;
      }),
    [],
  );

  const openFile = useCallback((path: string) => {
    setOpenFiles((f) => (f.includes(path) ? f : [...f, path]));
    setActiveFile(path);
    setMode("code");
  }, []);

  const closeFile = useCallback(
    (path: string) => {
      setOpenFiles((f) => {
        const next = f.filter((p) => p !== path);
        if (path === activeFile && next.length) setActiveFile(next[next.length - 1]!);
        return next;
      });
    },
    [activeFile],
  );

  const selectTask = useCallback((id: string) => {
    setActiveTaskId(id);
    setMode("task");
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const done = !t.done;
        if (done) {
          setJustCompleted(id);
          window.setTimeout(() => setJustCompleted((c) => (c === id ? null : c)), 900);
        }
        return { ...t, done, ...(t.children ? { children: t.children.map((c) => ({ ...c, done })) } : {}) };
      }),
    );
  }, []);

  const toggleSubtask = useCallback((taskId: string, childId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId || !t.children) return t;
        const children = t.children.map((c) => (c.id === childId ? { ...c, done: !c.done } : c));
        const done = children.every((c) => c.done);
        if (done && !t.done) {
          setJustCompleted(taskId);
          window.setTimeout(() => setJustCompleted((c) => (c === taskId ? null : c)), 900);
        }
        return { ...t, children, done };
      }),
    );
  }, []);

  const run = useCallback(
    (kind: "run" | "validate") => {
      setRuns((r) => r + 1);
      setRunState("running");
      setRunProgress(0);
      setMode("validation");
      setLayoutState((l) => ({ ...l, dock: true }));

      const started = Date.now();
      const timer = window.setInterval(() => {
        const pct = Math.min(100, ((Date.now() - started) / 1400) * 100);
        setRunProgress(pct);
        if (pct >= 100) {
          window.clearInterval(timer);
          setChecks((prev) =>
            prev.map((c) => {
              if (c.id === "v3")
                return { ...c, state: "pass", ms: 9, actual: "2 106 blocks (33 696 tokens)" };
              if (c.id === "v5" && kind === "validate")
                return { ...c, state: "pass", ms: 3820, actual: "441 ms" };
              return c;
            }),
          );
          setRunState(kind === "validate" ? "passed" : "failed");
        }
      }, 60);
    },
    [],
  );

  const reset = useCallback(() => {
    setChecks(labValidation);
    setRunState("idle");
    setRunProgress(0);
    setRuns(0);
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      layout,
      setLayout,
      toggle,
      mode,
      setMode,
      openFiles,
      activeFile,
      openFile,
      closeFile,
      activeTaskId,
      selectTask,
      tasks,
      toggleTask,
      toggleSubtask,
      justCompleted,
      checks,
      runState,
      runProgress,
      runs,
      run,
      reset,
    }),
    [
      layout,
      setLayout,
      toggle,
      mode,
      openFiles,
      activeFile,
      openFile,
      closeFile,
      activeTaskId,
      selectTask,
      tasks,
      toggleTask,
      toggleSubtask,
      justCompleted,
      checks,
      runState,
      runProgress,
      runs,
      run,
      reset,
    ],
  );

  return <LabCtx.Provider value={value}>{children}</LabCtx.Provider>;
}

export function useLab() {
  const ctx = useContext(LabCtx);
  if (!ctx) throw new Error("useLab must be used inside <LabProvider>");
  return ctx;
}

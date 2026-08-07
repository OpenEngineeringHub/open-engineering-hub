import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

/**
 * Focus bus for the lesson workspace.
 *
 * The inspector is dynamic: it renders whatever the engineer is currently
 * touching (a section, a code block, a diagram, a quiz, a note) instead of a
 * static dashboard. Any block can announce itself through `useFocusable`.
 */
export type FocusKind = "section" | "code" | "diagram" | "quiz" | "note";

export type LessonFocus = {
  kind: FocusKind;
  id: string;
  label: string;
  /** Free-form payload rendered by the inspector for this kind. */
  meta?: Record<string, string>;
};

type Ctx = {
  focus: LessonFocus | null;
  setFocus: (f: LessonFocus) => void;
  clearFocus: (id: string) => void;
};

const LessonFocusContext = createContext<Ctx | null>(null);

export function LessonFocusProvider({ children }: { children: ReactNode }) {
  const [focus, setFocusState] = useState<LessonFocus | null>(null);
  const last = useRef<string | null>(null);

  const setFocus = useCallback((f: LessonFocus) => {
    last.current = f.id;
    setFocusState(f);
  }, []);

  const clearFocus = useCallback((id: string) => {
    if (last.current === id) {
      last.current = null;
      setFocusState(null);
    }
  }, []);

  const value = useMemo(() => ({ focus, setFocus, clearFocus }), [focus, setFocus, clearFocus]);

  return <LessonFocusContext.Provider value={value}>{children}</LessonFocusContext.Provider>;
}

export function useLessonFocus() {
  const ctx = useContext(LessonFocusContext);
  if (!ctx) throw new Error("useLessonFocus must be used inside <LessonFocusProvider>");
  return ctx;
}

/** Props spread onto any element that should drive the inspector. */
export function useFocusable(focus: LessonFocus) {
  const { setFocus, clearFocus } = useLessonFocus();
  const { kind, id, label } = focus;
  const meta = focus.meta;

  return useMemo(
    () => ({
      onMouseEnter: () => setFocus({ kind, id, label, ...(meta ? { meta } : {}) }),
      onFocusCapture: () => setFocus({ kind, id, label, ...(meta ? { meta } : {}) }),
      onMouseLeave: () => clearFocus(id),
    }),
    [kind, id, label, meta, setFocus, clearFocus],
  );
}

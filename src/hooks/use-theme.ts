import { useEffect } from "react";
import { useAppStore } from "@/store/app-store";

/**
 * Applies the persisted theme to <html> and keeps it in sync.
 * The document ships with `dark` so first paint never flashes.
 */
export function useTheme() {
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
  }, [theme]);

  return { theme, setTheme, toggleTheme };
}

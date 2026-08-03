import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { PanelLeft, PanelRight, Sun, Moon, TerminalSquare } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { navGroups } from "@/lib/navigation";
import { useAppStore } from "@/store/app-store";

export function CommandPalette() {
  const open = useAppStore((s) => s.commandPaletteOpen);
  const setOpen = useAppStore((s) => s.setCommandPaletteOpen);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const toggleContextPanel = useAppStore((s) => s.toggleContextPanel);
  const toggleTerminal = useAppStore((s) => s.toggleTerminal);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const theme = useAppStore((s) => s.theme);
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(!useAppStore.getState().commandPaletteOpen);
      }
      if (e.key === "b" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        toggleSidebar();
      }
      if (e.key === "`" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        toggleTerminal();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen, toggleSidebar, toggleTerminal]);

  const run = (fn: () => void) => {
    setOpen(false);
    fn();
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen} title="Command palette">
      <CommandInput placeholder="Type a command or search…" />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>
        {navGroups.map((group) => (
          <CommandGroup key={group.id} heading={group.label}>
            {group.items.map((item) => (
              <CommandItem
                key={item.to}
                value={`${item.label} ${item.hint}`}
                onSelect={() => run(() => navigate({ to: item.to }))}
              >
                <item.icon className="size-4 text-muted-foreground" strokeWidth={1.75} />
                <span>{item.label}</span>
                <span className="ml-auto type-caption">{item.hint}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
        <CommandSeparator />
        <CommandGroup heading="Layout">
          <CommandItem onSelect={() => run(toggleSidebar)}>
            <PanelLeft className="size-4 text-muted-foreground" strokeWidth={1.75} />
            Toggle sidebar
            <CommandShortcut>⌘B</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(toggleContextPanel)}>
            <PanelRight className="size-4 text-muted-foreground" strokeWidth={1.75} />
            Toggle context panel
          </CommandItem>
          <CommandItem onSelect={() => run(toggleTerminal)}>
            <TerminalSquare className="size-4 text-muted-foreground" strokeWidth={1.75} />
            Toggle terminal
            <CommandShortcut>⌘`</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(toggleTheme)}>
            {theme === "dark" ? (
              <Sun className="size-4 text-muted-foreground" strokeWidth={1.75} />
            ) : (
              <Moon className="size-4 text-muted-foreground" strokeWidth={1.75} />
            )}
            Switch to {theme === "dark" ? "light" : "dark"} theme
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

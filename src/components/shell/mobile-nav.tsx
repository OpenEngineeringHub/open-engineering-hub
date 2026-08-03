import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { navGroups } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Logo } from "@/components/brand/logo";

export function MobileNavSheet({ trigger }: { trigger: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (r) => r.location.pathname });

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent side="left" className="w-72 bg-sidebar p-0">
        <div className="flex h-12 items-center gap-2 border-b border-sidebar-border px-4">
          <Logo className="size-5" />
          <SheetTitle className="type-nav font-semibold">
            Open Engineering Hub
          </SheetTitle>
        </div>
        <nav aria-label="Mobile" className="overflow-y-auto px-2 py-4">
          {navGroups.map((group, i) => (
            <div key={group.id} className={cn(i > 0 && "mt-6")}>
              <div className="px-2 pb-2 type-label">{group.label}</div>
              <ul className="flex flex-col gap-1">
                {group.items.map((item) => {
                  const active =
                    item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex h-10 items-center gap-3 rounded-lg px-3 type-nav text-sidebar-foreground transition-colors duration-150 hover:bg-sidebar-accent",
                          active && "bg-sidebar-accent text-sidebar-accent-foreground",
                        )}
                      >
                        <item.icon
                          className={cn(
                            "size-4",
                            active ? "text-primary" : "text-muted-foreground",
                          )}
                          strokeWidth={1.75}
                        />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}

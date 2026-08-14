import {
  LayoutGrid,
  GraduationCap,
  Route as RouteIcon,
  Microscope,
  NotebookPen,
  Users,
  Activity,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  label: string;
  to: string;
  icon: LucideIcon;
  hint: string;
};

export type NavGroup = {
  id: string;
  label: string;
  items: NavItem[];
};

export const navGroups: NavGroup[] = [
  {
    id: "mission",
    label: "Mission",
    items: [
      { label: "Home", to: "/", icon: LayoutGrid, hint: "Your dashboard" },
      { label: "My Course", to: "/courses", icon: GraduationCap, hint: "Courses & learning paths" },
      { label: "Roadmap", to: "/roadmap", icon: RouteIcon, hint: "Engineering skill map" },
    ],
  },
  {
    id: "think",
    label: "Think",
    items: [
      { label: "Research", to: "/research", icon: Microscope, hint: "Deep dives" },
      { label: "Notebook", to: "/notebook", icon: NotebookPen, hint: "Your notes" },
      { label: "Community", to: "/community", icon: Users, hint: "Open source peers" },
    ],
  },
  {
    id: "system",
    label: "System",
    items: [
      { label: "Progress", to: "/progress", icon: Activity, hint: "Your progress & achievements" },
      { label: "Settings", to: "/settings", icon: Settings, hint: "Preferences" },
    ],
  },
];

export const allNavItems: NavItem[] = navGroups.flatMap((g) => g.items);

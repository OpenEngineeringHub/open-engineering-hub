import {
  LayoutGrid,
  Route as RouteIcon,
  BookOpen,
  FlaskConical,
  Boxes,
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
      { label: "Workspace", to: "/", icon: LayoutGrid, hint: "Your active surface" },
      { label: "Roadmap", to: "/roadmap", icon: RouteIcon, hint: "Engineering paths" },
    ],
  },
  {
    id: "build",
    label: "Build",
    items: [
      { label: "Lessons", to: "/lessons", icon: BookOpen, hint: "Guided units" },
      { label: "Labs", to: "/labs", icon: FlaskConical, hint: "Interactive labs" },
      { label: "Projects", to: "/projects", icon: Boxes, hint: "Real systems" },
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
      { label: "Progress", to: "/progress", icon: Activity, hint: "Skill state" },
      { label: "Settings", to: "/settings", icon: Settings, hint: "Preferences" },
    ],
  },
];


export const allNavItems: NavItem[] = navGroups.flatMap((g) => g.items);

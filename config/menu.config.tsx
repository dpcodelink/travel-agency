import {
  LayoutDashboard,
  Compass,
  MapPin,
  Users,
  Monitor,
  BookOpen,
  Settings,
} from "lucide-react";
import { type MenuConfig } from "./types";

export const MENU_SIDEBAR: MenuConfig = [
  {
    title: "Overview",
    icon: LayoutDashboard,
    path: "/admin",
  },
  {
    title: "Packages",
    icon: Compass,
    children: [
      { title: "All Packages", path: "/admin/packages" },
    ],
  },
  {
    title: "Destinations",
    icon: MapPin,
    path: "/admin/destinations",
  },
  {
    title: "Leads",
    icon: Users,
    path: "/admin/enquiries",
  },
  {
    title: "Website Editor",
    icon: Monitor,
    path: "/admin/editor",
  },
  {
    title: "Guides",
    icon: BookOpen,
    path: "/admin/guides",
  },
  {
    title: "Settings",
    icon: Settings,
    children: [
      {
        title: "Email SMTP Settings",
        path: "/admin/settings",
      },
    ],
  },
];

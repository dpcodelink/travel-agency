import {
  LayoutDashboard,
  Compass,
  MapPin,
  Users,
  Monitor,
  BookOpen,
  Settings,
  MessageSquare,
  HelpCircle,
  Users2,
  Star,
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
      { title: "Add Package", path: "/admin/packages/new" },
    ],
  },
  {
    title: "Destinations",
    icon: MapPin,
    children: [
      { title: "All Destinations", path: "/admin/destinations" },
      { title: "Add Destination", path: "/admin/destinations/new" },
    ],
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
    children: [
      { title: "All Guides", path: "/admin/guides" },
      { title: "Add Guide", path: "/admin/guides/new" },
    ],
  },
  {
    title: "Content",
    icon: Star,
    children: [
      { title: "Reviews", path: "/admin/reviews" },
      { title: "FAQ", path: "/admin/faq" },
      { title: "Team", path: "/admin/team" },
      { title: "Why Choose Us", path: "/admin/features" },
    ],
  },
  {
    title: "Account Settings",
    icon: Settings,
    path: "/admin/settings",
  },
];

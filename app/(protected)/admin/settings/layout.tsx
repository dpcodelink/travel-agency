"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, Mail, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Toolbar,
  ToolbarHeading,
  ToolbarTitle,
} from "@/components/common/toolbar";

const SETTINGS_TABS = [
  {
    href: "/admin/settings/profile",
    label: "Personal Profile",
    icon: User,
  },
  {
    href: "/admin/settings/smtp",
    label: "Email SMTP Settings",
    icon: Mail,
  },
];

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="space-y-6 pb-10">
      <Toolbar className="pb-2">
        <ToolbarHeading>
          <ToolbarTitle>Settings</ToolbarTitle>
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1"
          >
            <Link href="/admin" className="hover:text-foreground">
              Dashboard
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-foreground font-medium">
              Account Settings
            </span>
          </nav>
        </ToolbarHeading>
      </Toolbar>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <aside className="w-full lg:w-[220px] shrink-0 flex flex-col gap-1">
          {SETTINGS_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
                  active
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </aside>

        <div className="flex-1 w-full min-w-0">{children}</div>
      </div>
    </div>
  );
}

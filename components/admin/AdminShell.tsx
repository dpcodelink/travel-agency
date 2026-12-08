"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import axios from "axios";
import { useTheme } from "next-themes";
import {
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  Sun,
  Moon,
  ChevronFirst,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/common/Container";
import { SidebarMenu } from "@/components/layout/sidebar-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    document.documentElement.classList.add("jim-admin");
    return () => {
      document.documentElement.classList.remove("jim-admin");
    };
  }, []);

  if (pathname === "/admin/editor") {
    return <div className="jim-admin">{children}</div>;
  }

  const handleLogout = async () => {
    try {
      await axios.post("/api/logout");
    } finally {
      window.location.href = "/";
    }
  };

  const platformUrl = process.env.NEXT_PUBLIC_PLATFORM_URL || "/";

  const layoutClasses = cn(
    "jim-admin flex w-full min-h-screen bg-background text-foreground demo1 sidebar-fixed header-fixed",
    isMounted && "layout-initialized",
    collapsed && "sidebar-collapse",
  );

  return (
    <div suppressHydrationWarning className={layoutClasses}>
      <nav
        aria-label="Sidebar"
        className="sidebar hidden bg-background lg:border-e lg:border-border lg:fixed lg:top-0 lg:bottom-0 lg:z-40 lg:flex flex-col items-stretch shrink-0"
      >
        <div className="sidebar-header hidden lg:flex items-center relative justify-between px-3 lg:px-6 shrink-0">
          <a href={platformUrl} className="flex items-center overflow-hidden">
            <div className="default-logo flex items-center shrink-0 relative w-[140px] h-7">
              <Image
                src="/img/logo-header.png"
                fill
                sizes="140px"
                className="object-contain"
                alt="JustInMinute Logo"
                priority
              />
            </div>
            <div className="small-logo hidden items-center justify-center shrink-0 relative size-8">
              <Image
                src="/img/logo-icon.png"
                fill
                sizes="32px"
                className="object-contain"
                alt="JustInMinute Mini Logo"
              />
            </div>
          </a>
          <Button
            type="button"
            aria-label="Toggle Sidebar"
            onClick={() => setCollapsed((prev) => !prev)}
            size="sm"
            mode="icon"
            variant="outline"
            className={cn(
              "size-7 absolute start-full top-2/4 rtl:translate-x-2/4 -translate-x-2/4 -translate-y-2/4",
              collapsed && "ltr:rotate-180",
            )}
          >
            <ChevronFirst className="size-4! transition-transform duration-200" />
          </Button>
        </div>

        <div className="overflow-hidden">
          <div className="w-(--sidebar-default-width)">
            <Suspense fallback={null}>
              <SidebarMenu />
            </Suspense>
          </div>
        </div>
      </nav>

      <div className="wrapper flex grow flex-col min-w-0 w-full relative">
        <header className="header fixed top-0 z-10 start-0 flex items-stretch shrink-0 border-b border-dashed border-border bg-background end-0 pe-[var(--removed-body-scroll-bar-size,0px)]">
          <Container className="flex justify-between items-center lg:gap-4 px-3 sm:px-4">
            <div className="flex lg:hidden items-center gap-2 min-w-0">
              <a
                href={platformUrl}
                className="shrink-0 relative h-[24px] w-[110px] sm:h-[32px] sm:w-[135px]"
              >
                <Image
                  src="/img/logo-header.png"
                  fill
                  sizes="(max-width: 640px) 110px, 135px"
                  className="object-contain"
                  alt="JustInMinute Logo"
                  priority
                />
              </a>
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="w-8 h-8">
                    <Menu className="w-4 h-4 text-muted-foreground/70" />
                  </Button>
                </SheetTrigger>
                <SheetContent className="p-0 gap-0 w-[275px]" side="left">
                  <SheetHeader className="sr-only">
                    <SheetTitle>Navigation Menu</SheetTitle>
                    <SheetDescription>Mobile navigation sidebar</SheetDescription>
                  </SheetHeader>
                  <div className="p-0 overflow-y-auto">
                    <Suspense fallback={null}>
                      <SidebarMenu />
                    </Suspense>
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-3 ms-auto shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() =>
                  setTheme(resolvedTheme === "dark" ? "light" : "dark")
                }
                aria-label="Toggle theme"
                className="rounded-full text-muted-foreground hover:text-foreground"
              >
                {resolvedTheme === "dark" ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Admin menu"
                    className="size-7 sm:size-9 rounded-full border-2 border-green-500 bg-[#FCEAE4] text-[#E85D2C] font-bold text-xs flex items-center justify-center shrink-0"
                  >
                    AT
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  <DropdownMenuItem asChild>
                    <Link href="/">
                      <ExternalLink className="w-3.5 h-3.5 mr-2" />
                      View Live Site
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/admin/settings">
                      <Settings className="w-3.5 h-3.5 mr-2" />
                      Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-red-600"
                    onClick={handleLogout}
                  >
                    <LogOut className="w-3.5 h-3.5 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </Container>
        </header>

        <main
          id="main-content"
          className="grow pt-5 pb-10"
          tabIndex={-1}
          role="main"
        >
          <Container>{children}</Container>
        </main>
      </div>
    </div>
  );
}

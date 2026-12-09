"use client";

import { ReactNode, useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useSettings } from "@/providers/settings-provider";
import { cn } from "@/lib/utils";
import { Footer } from "./footer";
import { Header } from "./header";
import { Sidebar } from "./sidebar";

const emptySubscribe = () => () => {};

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { settings /*, setOption */ } = useSettings();
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const pathname = usePathname();
  const isEditorPage =
    pathname?.includes("/admin/editor") ||
    pathname?.includes("/website-editor");

  useEffect(() => {
    document.documentElement.classList.add("jim-admin");
    return () => {
      document.documentElement.classList.remove("jim-admin");
    };
  }, []);

  const isSidebarCollapsed = settings.layouts.demo1.sidebarCollapse;

  const layoutClasses = [
    "demo1",
    "sidebar-fixed",
    "header-fixed",
    isMounted ? "layout-initialized" : "",
    isSidebarCollapsed ? "sidebar-collapse" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      suppressHydrationWarning
      className={cn(
        "jim-admin flex w-full",
        isEditorPage
          ? "h-[100dvh] max-h-[100dvh] overflow-hidden"
          : "min-h-screen",
        layoutClasses,
      )}
    >
      <Sidebar />

      <div
        className={cn(
          "wrapper flex grow flex-col min-w-0 w-full relative",
          isEditorPage && "h-[100dvh] max-h-[100dvh] overflow-hidden",
        )}
      >
        <Header />

        <main
          id="main-content"
          className={cn(
            "grow",
            isEditorPage
              ? "h-[calc(100dvh-var(--header-height,70px))] max-h-[calc(100dvh-var(--header-height,70px))] flex-1 min-h-0 flex flex-col p-0 overflow-hidden"
              : "pt-5",
          )}
          tabIndex={-1}
          role="main"
        >
          {isEditorPage ? children : <div className="mx-auto w-full max-w-[1320px] px-4 lg:px-6">{children}</div>}
        </main>

        {!isEditorPage && <Footer />}
      </div>
    </div>
  );
}

export default DashboardLayout;

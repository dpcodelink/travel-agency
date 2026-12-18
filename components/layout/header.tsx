"use client";

import { useState, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Bell, Menu } from "lucide-react";
import apiClient, { getAuthBaseUrl } from "@/lib/apiClient";
import { useAdminEnquiriesQuery } from "@/hooks/useTravelQueries";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { useScrollPosition } from "@/hooks/use-scroll-position";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Container } from "@/components/common/Container";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { SidebarMenu } from "./sidebar-menu";
import { UserDropdownMenu } from "./user-dropdown-menu";

export function Header() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const isSidebarSheetOpen = openPath === pathname;
  const mobileMode = useIsMobile();
  const scrollPosition = useScrollPosition();
  const headerSticky = scrollPosition > 0;

  const platformUrl = process.env.NEXT_PUBLIC_PLATFORM_URL || "/";

  const { data: profile } = useQuery({
    queryKey: ["travel", "auth", "profile"],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const res = await apiClient.get<{
        user?: { name?: string; email?: string; avatarUrl?: string };
        data?: { name?: string; email?: string; avatarUrl?: string };
      }>(`${getAuthBaseUrl()}/auth/profile`);
      return res.data?.user || res.data?.data || null;
    },
  });

  const { data: newEnquiriesData } = useAdminEnquiriesQuery({
    page: 1,
    limit: 1,
    status: "new",
  });
  const newLeadsCount = newEnquiriesData?.pagination?.totalItems ?? 0;

  return (
    <header
      className={cn(
        "header fixed top-0 z-20 start-0 flex items-stretch shrink-0 border-b border-dashed border-border bg-background end-0 pe-[var(--removed-body-scroll-bar-size,0px)]",
        headerSticky && "bg-background/95 backdrop-blur-sm",
      )}
    >
      <Container className="flex justify-between items-center lg:gap-4 px-3 sm:px-4">
        <div className="flex lg:hidden items-center gap-1.5 sm:gap-2.5 min-w-0">
          <a
            href={platformUrl}
            className="shrink-0 relative h-[24px] w-[110px] sm:h-[32px] sm:w-[135px]"
          >
            <Image
              src="/img/logo-header.png"
              fill
              sizes="(max-width: 640px) 110px, 135px"
              className="object-contain"
              alt="JustinMinute Logo"
              priority
            />
          </a>
          <div className="flex items-center shrink-0">
            {mobileMode && (
              <Sheet
                open={isSidebarSheetOpen}
                onOpenChange={(open) => setOpenPath(open ? pathname : null)}
              >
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
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3 ms-auto shrink-0">
          <Link
            href="/admin/enquiries"
            aria-label={
              newLeadsCount > 0
                ? `${newLeadsCount} new enquiries`
                : "Enquiries"
            }
            title={
              newLeadsCount > 0
                ? `${newLeadsCount} new enquiries`
                : "View enquiries"
            }
            className="relative inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
          >
            <Bell className="w-4 h-4" />
            {newLeadsCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {newLeadsCount > 99 ? "99+" : newLeadsCount}
              </span>
            )}
          </Link>
          <ThemeToggle />
          <UserDropdownMenu
            user={profile}
            trigger={
              <Image
                unoptimized
                className="size-7 sm:size-9 rounded-full border-2 border-green-500 shrink-0 cursor-pointer object-cover"
                src={profile?.avatarUrl || "/media/images/placeholder.png"}
                width={36}
                height={36}
                alt={profile?.name || "User Avatar"}
              />
            }
          />
        </div>
      </Container>
    </header>
  );
}

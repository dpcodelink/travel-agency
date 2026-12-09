"use client";

import { useState, Suspense } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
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
import { Container } from "@/components/common/container";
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

  return (
    <header
      className={cn(
        "header fixed top-0 z-10 start-0 flex items-stretch shrink-0 border-b border-dashed border-border bg-background end-0 pe-[var(--removed-body-scroll-bar-size,0px)]",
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
          <ThemeToggle />
          <UserDropdownMenu
            trigger={
              <Image
                unoptimized
                className="size-7 sm:size-9 rounded-full border-2 border-green-500 shrink-0 cursor-pointer object-cover"
                src="/media/images/placeholder.png"
                width={36}
                height={36}
                alt="User Avatar"
              />
            }
          />
        </div>
      </Container>
    </header>
  );
}

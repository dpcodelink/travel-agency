'use client';

import Image from 'next/image';
import { ChevronFirst } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSettings } from '@/providers/settings-provider';
import { Button } from '@/components/ui/button';

export function SidebarHeader() {
  const { settings, storeOption } = useSettings();

  const handleToggleClick = () => {
    const nextState = !settings.layouts.demo1.sidebarCollapse;
    storeOption(
      'layouts.demo1.sidebarCollapse',
      nextState,
    );
    if (typeof document !== 'undefined') {
      if (nextState) {
        document.documentElement.classList.add('sidebar-collapse');
        document.body.classList.add('sidebar-collapse');
      } else {
        document.documentElement.classList.remove('sidebar-collapse');
        document.body.classList.remove('sidebar-collapse');
      }
    }
  };

  const platformUrl = process.env.NEXT_PUBLIC_PLATFORM_URL || '/';

  return (
    <div className="sidebar-header hidden lg:flex items-center relative justify-between px-3 lg:px-6 shrink-0">
      <a href={platformUrl} className="flex items-center overflow-hidden">
        <div className="default-logo flex items-center shrink-0 relative w-[140px] h-7">
          <Image
            src="/img/logo-header.png"
            fill
            sizes="140px"
            className="object-contain"
            alt="JustinMinute Logo"
            priority
          />
        </div>
        <div className="small-logo hidden items-center justify-center shrink-0 relative size-8">
          <Image
            src="/img/logo-icon.png"
            fill
            sizes="32px"
            className="object-contain"
            alt="JustinMinute Mini Logo"
          />
        </div>
      </a>
      <Button
        id="sidebar-header-btn-1"
        name="sidebarHeaderBtn1"
        aria-label="Toggle Sidebar"
        onClick={handleToggleClick}
        size="sm"
        mode="icon"
        variant="outline"
        suppressHydrationWarning
        className={cn(
          'size-7 absolute start-full top-2/4 rtl:translate-x-2/4 -translate-x-2/4 -translate-y-2/4',
          settings.layouts.demo1.sidebarCollapse
            ? 'ltr:rotate-180'
            : 'rtl:rotate-180',
        )}
      >
        <ChevronFirst className="size-4!" />
      </Button>
    </div>
  );
}

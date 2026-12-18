"use client";

import { type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import axios from "axios";
import { Settings } from "lucide-react";
import { TEMPLATE_CONFIG } from "@/config/template.config";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface UserDropdownMenuProps {
  trigger: ReactNode;
  user?: {
    name?: string;
    email?: string;
    avatarUrl?: string;
  } | null;
}

export function UserDropdownMenu({ trigger, user }: UserDropdownMenuProps) {
  const name = user?.name || `${TEMPLATE_CONFIG.brandName} Admin`;
  const email = user?.email || TEMPLATE_CONFIG.adminFallbackEmail;
  const avatar = user?.avatarUrl || "/media/images/placeholder.png";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-72 max-w-[calc(100vw-32px)] p-1.5"
        side="bottom"
        align="end"
        collisionPadding={16}
        sideOffset={8}
      >
        <div className="flex items-center gap-3 p-2.5 min-w-0 w-full overflow-hidden">
          <div className="shrink-0">
            <Image
              className="w-9 h-9 rounded-full border border-border object-cover"
              src={avatar}
              width={36}
              height={36}
              alt="User avatar"
            />
          </div>
          <div className="flex flex-col min-w-0 flex-1 overflow-hidden">
            <span
              className="text-sm font-semibold truncate block max-w-full"
              title={name}
            >
              {name}
            </span>
            <span
              className="text-xs text-muted-foreground truncate block max-w-full"
              title={email}
            >
              {email}
            </span>
          </div>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem asChild className="cursor-pointer">
          <Link href="/admin/settings" className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-muted-foreground" />
            <span>Account Settings</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <div className="p-2">
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={async () => {
              try {
                await axios.post("/api/logout");
              } catch (e) {
                console.error("Logout error:", e);
              }

              try {
                localStorage.removeItem("token");
                localStorage.removeItem("auth_token");
                localStorage.removeItem("tenantId");
                localStorage.removeItem("site_name");
                localStorage.removeItem("siteName");
                sessionStorage.clear();
              } catch {}

              const hostname = window.location.hostname;
              const rawTenant =
                process.env.NEXT_PUBLIC_TENANT_DOMAIN ||
                process.env.NEXT_PUBLIC_PLATFORM_URL ||
                "localhost:3000";
              const isLocal =
                rawTenant.includes("localhost") ||
                rawTenant.startsWith("127.") ||
                hostname === "localhost" ||
                hostname.includes(".localhost") ||
                hostname.startsWith("127.");
              const protocol = isLocal ? "http:" : "https:";
              const cleanTenant = rawTenant
                .replace(/^https?:\/\//, "")
                .replace(/\/$/, "");

              // eslint-disable-next-line @next/next/no-location-assign-relative-destination
              window.location.href = `${protocol}//${cleanTenant}/?logout=true`;
            }}
          >
            Logout
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

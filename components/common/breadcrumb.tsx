"use client";

import { Fragment, Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { MENU_SIDEBAR } from "@/config/menu.config";
import type { MenuItem } from "@/config/types";
import { cn } from "@/lib/utils";

const NAME_MAPPING: Record<string, string> = {
  admin: "Dashboard",
  packages: "Packages",
  destinations: "Destinations",
  guides: "Guides",
  enquiries: "Leads",
  editor: "Website Editor",
  settings: "Account Settings",
  new: "Add",
  edit: "Edit",
};

function findMenuBreadcrumb(
  items: MenuItem[],
  pathname: string,
): MenuItem[] | null {
  for (const item of items) {
    if (item.path && (pathname === item.path || pathname.startsWith(item.path + "/"))) {
      return [item];
    }
    if (item.children) {
      const childTrail = findMenuBreadcrumb(item.children, pathname);
      if (childTrail) {
        return [item, ...childTrail];
      }
    }
  }
  return null;
}

function BreadcrumbInner() {
  const pathname = usePathname();

  let items: MenuItem[] = findMenuBreadcrumb(MENU_SIDEBAR, pathname) || [];

  if (items.length > 0) {
    if (items[0].title !== "Dashboard" && items[0].title !== "Overview") {
      items = [{ title: "Dashboard", path: "/admin" }, ...items];
    } else if (items[0].title === "Overview") {
      items[0] = { ...items[0], title: "Dashboard" };
    }

    const lastItem = items[items.length - 1];
    const lastItemBasePath = lastItem.path?.split("?")[0];
    if (lastItemBasePath && pathname !== lastItemBasePath) {
      const remainingPath = pathname.replace(lastItemBasePath, "");
      const extraPaths = remainingPath.split("/").filter(Boolean);

      const extraItems = extraPaths
        .map((segment, index) => {
          const isId =
            segment.length > 20 ||
            (!Number.isNaN(Number(segment)) && segment.length > 0);
          const label =
            NAME_MAPPING[segment] ||
            (isId
              ? ""
              : segment.charAt(0).toUpperCase() +
                segment.slice(1).replace(/-/g, " "));
          return {
            title: label,
            path: `${lastItemBasePath}/${extraPaths.slice(0, index + 1).join("/")}`,
            isId,
          };
        })
        .filter((crumb) => !crumb.isId) as MenuItem[];

      items = [...items, ...extraItems];
    }
  } else {
    const paths = pathname.split("/").filter(Boolean);
    items = paths
      .map((segment, index) => {
        const href = "/" + paths.slice(0, index + 1).join("/");
        const isId =
          segment.length > 20 ||
          (!Number.isNaN(Number(segment)) && segment.length > 0);
        const label =
          NAME_MAPPING[segment] ||
          (isId
            ? ""
            : segment.charAt(0).toUpperCase() +
              segment.slice(1).replace(/-/g, " "));
        return {
          title: label,
          path: href,
          isId,
        };
      })
      .filter((crumb) => !crumb.isId) as MenuItem[];
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center gap-1.25 text-xs lg:text-sm font-medium text-muted-foreground mt-0.5">
      {items.map((item, index) => {
        const last = index === items.length - 1;
        const active = item.path === pathname;

        return (
          <Fragment key={`crumb-${index}`}>
            {last ? (
              <span
                className={cn(
                  active
                    ? "text-foreground font-semibold"
                    : "text-muted-foreground",
                )}
              >
                {item.title}
              </span>
            ) : item.path ? (
              <Link
                href={item.path}
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                {item.title}
              </Link>
            ) : (
              <span className="text-muted-foreground">{item.title}</span>
            )}
            {!last && (
              <ChevronRight className="size-3.5 text-muted-foreground/70" />
            )}
          </Fragment>
        );
      })}
    </div>
  );
}

export function Breadcrumb() {
  return (
    <Suspense fallback={null}>
      <BreadcrumbInner />
    </Suspense>
  );
}

export default Breadcrumb;

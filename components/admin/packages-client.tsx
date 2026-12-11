"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Plus, Eye, SquarePen, Trash2, RotateCcw, Archive, ExternalLink } from "lucide-react";
import { formatPrice } from "@/lib/currency";
import {
  useAdminPackagesQuery,
  usePackageAdminMutations,
} from "@/hooks/useTravelQueries";
import { useUrlPagination } from "@/hooks/use-url-pagination";
import type { AdminPackageItem, PaginatedResponse } from "@/lib/travelApi";
import Table, { type Column } from "@/components/common/Table";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Toolbar, ToolbarHeading, ToolbarTitle } from "@/components/common/toolbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export function PackagesClient({
  initialPackages,
  initialPage = 1,
  initialLimit = 10,
}: {
  initialPackages?: PaginatedResponse<AdminPackageItem>;
  initialPage?: number;
  initialLimit?: number;
}) {
  const { page, limit, handlePageChange, handleLimitChange } = useUrlPagination(
    initialPage,
    initialLimit,
  );
  const [search, setSearch] = useState("");
  const [showDeleted, setShowDeleted] = useState(false);
  const [viewPkg, setViewPkg] = useState<AdminPackageItem | null>(null);
  const isInitialQuery =
    page === initialPage && limit === initialLimit && !search && !showDeleted;

  const { data, isLoading, isFetching } = useAdminPackagesQuery({
    page,
    limit,
    search,
    deleted: showDeleted || undefined,
    initialData: initialPackages,
    isInitialQuery,
  });
  const packages = data?.data || [];
  const totalItems = data?.pagination?.totalItems ?? packages.length;
  const { toggleStatus, remove, restore } = usePackageAdminMutations();

  const columns: Column<AdminPackageItem>[] = [
    {
      key: "title",
      header: "Package",
      sortable: true,
      render: (pkg) => (
        <div>
          <p className="text-[13px] font-medium text-slate-900 dark:text-zinc-100">
            {pkg.title}
          </p>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            {pkg.country} · {pkg.region}
            {pkg.featured ? " · Featured" : ""}
          </p>
        </div>
      ),
    },
    {
      key: "duration",
      header: "Duration",
      sortable: true,
    },
    {
      key: "category",
      header: "Category",
      sortable: true,
      render: (pkg) => <Badge variant="secondary">{pkg.category}</Badge>,
    },
    {
      key: "price",
      header: "Price",
      sortable: true,
      render: (pkg) => (
        <span className="font-mono text-[13px] font-medium">
          {formatPrice(pkg.price, pkg.currency)}
        </span>
      ),
    },
    {
      key: "isAvailable",
      header: "Available",
      render: (pkg) => (
        <Switch
          checked={pkg.isAvailable !== false}
          onCheckedChange={async (checked) => {
            try {
              await toggleStatus.mutateAsync({
                id: pkg._id,
                payload: { isAvailable: checked },
              });
              toast.success("Availability updated.");
            } catch (err) {
              toast.error(
                err instanceof Error ? err.message : "Update failed.",
              );
            }
          }}
        />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (pkg) =>
        showDeleted ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={async () => {
              try {
                await restore.mutateAsync(pkg._id);
                toast.success("Package restored.");
              } catch (err) {
                toast.error(
                  err instanceof Error ? err.message : "Restore failed.",
                );
              }
            }}
            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/50 dark:text-emerald-400 rounded-lg"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="sr-only">Restore</span>
          </Button>
        ) : (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setViewPkg(pkg)}
            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/50 dark:text-emerald-400 rounded-lg"
          >
            <Eye className="w-4 h-4" />
            <span className="sr-only">View</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="bg-primary/10 hover:bg-primary/20 text-primary dark:bg-primary/15 dark:hover:bg-primary/25 dark:text-primary rounded-lg"
            asChild
          >
            <Link href={`/admin/packages/${pkg._id}/edit`}>
              <SquarePen className="w-4 h-4" />
              <span className="sr-only">Edit</span>
            </Link>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={async () => {
              try {
                await remove.mutateAsync(pkg._id);
                toast.success("Package deleted.");
              } catch (err) {
                toast.error(
                  err instanceof Error ? err.message : "Delete failed.",
                );
              }
            }}
            className="bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/50 dark:hover:bg-red-900/50 dark:text-red-400 rounded-lg"
          >
            <Trash2 className="w-4 h-4" />
            <span className="sr-only">Delete</span>
          </Button>
        </div>
        ),
    },
  ];

  return (
    <div className="flex flex-col gap-2">
      <Toolbar>
        <ToolbarHeading>
          <ToolbarTitle>Travel Packages</ToolbarTitle>
          <Breadcrumb />
        </ToolbarHeading>
      </Toolbar>

      <Table
        columns={columns}
        data={packages}
        serverSide
        totalItems={totalItems}
        currentPage={page}
        pageSize={limit}
        onPageChange={handlePageChange}
        onPageSizeChange={handleLimitChange}
        onSearch={(term) => {
          setSearch(term);
          if (term) handlePageChange(1);
        }}
        isLoading={isLoading}
        isFetching={isFetching}
        searchPlaceholder="Search packages..."
        headerActions={
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant={showDeleted ? "secondary" : "outline"}
              className="h-9"
              onClick={() => {
                setShowDeleted((v) => !v);
                handlePageChange(1);
              }}
            >
              <Archive className="w-4 h-4 mr-1.5" />
              {showDeleted ? "View Active" : "View Deleted"}
            </Button>
            <Button size="sm" className="h-9" asChild>
              <Link href="/admin/packages/new">
                <Plus className="w-4 h-4 mr-1.5" />
                Add Package
              </Link>
            </Button>
          </div>
        }
      />

      <Sheet open={!!viewPkg} onOpenChange={(open) => !open && setViewPkg(null)}>
        <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
          {viewPkg && (
            <>
              <SheetHeader className="border-b pb-4">
                <div className="flex items-start justify-between gap-3 pr-6">
                  <div>
                    <SheetTitle className="text-lg">{viewPkg.title}</SheetTitle>
                    <SheetDescription>
                      /packages/{viewPkg.slug}
                    </SheetDescription>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {viewPkg.badge && <Badge variant="secondary">{viewPkg.badge}</Badge>}
                    {viewPkg.featured && <Badge>Featured</Badge>}
                    <Badge variant={viewPkg.isAvailable !== false ? "success" : "secondary"}>
                      {viewPkg.isAvailable !== false ? "Available" : "Unavailable"}
                    </Badge>
                  </div>
                </div>
              </SheetHeader>

              <SheetBody className="space-y-6">
                {viewPkg.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={viewPkg.image}
                    alt={viewPkg.title}
                    className="w-full h-44 object-cover rounded-lg border"
                  />
                )}

                <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                  {[
                    ["Destination", viewPkg.destination?.name || "—"],
                    ["Location", [viewPkg.country, viewPkg.region].filter(Boolean).join(", ") || "—"],
                    ["Duration", viewPkg.duration],
                    ["Days", String(viewPkg.days)],
                    ["Price", formatPrice(viewPkg.price, viewPkg.currency)],
                    ["Price Unit", viewPkg.priceUnit || "per person"],
                    viewPkg.originalPrice
                      ? ["Original Price", formatPrice(viewPkg.originalPrice, viewPkg.currency)]
                      : null,
                    ["Category", viewPkg.category],
                    ["Pace", viewPkg.pace],
                    ["Accommodation", viewPkg.hotelTier || "—"],
                    ["Best Season", viewPkg.season || "—"],
                    ["Group Size", viewPkg.groupSize || "—"],
                    ["Rating", `${viewPkg.rating || "—"}${viewPkg.reviewsCount ? ` (${viewPkg.reviewsCount} reviews)` : ""}`],
                  ]
                    .filter((row): row is [string, string] => Boolean(row))
                    .map(([label, value]) => (
                      <div key={label}>
                        <p className="text-xs text-muted-foreground">{label}</p>
                        <p className="font-medium">{value}</p>
                      </div>
                    ))}
                </div>

                {viewPkg.summary && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Summary</p>
                    <p className="text-sm">{viewPkg.summary}</p>
                  </div>
                )}

                {viewPkg.highlights?.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Highlights</p>
                    <ul className="text-sm list-disc list-inside space-y-0.5">
                      {viewPkg.highlights.map((h, i) => (
                        <li key={`${h}-${i}`}>{h}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {(viewPkg.inclusions?.length > 0 || viewPkg.exclusions?.length > 0) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {viewPkg.inclusions?.length > 0 && (
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">Included</p>
                        <ul className="text-sm list-disc list-inside space-y-0.5">
                          {viewPkg.inclusions.map((inc, i) => (
                            <li key={`${inc}-${i}`}>{inc}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {viewPkg.exclusions?.length > 0 && (
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">Excluded</p>
                        <ul className="text-sm list-disc list-inside space-y-0.5">
                          {viewPkg.exclusions.map((exc, i) => (
                            <li key={`${exc}-${i}`}>{exc}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {viewPkg.itinerary?.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">Itinerary</p>
                    <div className="space-y-3">
                      {viewPkg.itinerary.map((day, i) => (
                        <div key={`${day.day}-${day.title}-${i}`} className="rounded-lg border p-3">
                          <p className="text-xs font-mono uppercase text-muted-foreground">{day.day}</p>
                          <p className="text-sm font-medium">{day.title}</p>
                          {day.description && (
                            <p className="text-xs text-muted-foreground mt-0.5">{day.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </SheetBody>

              <SheetFooter className="border-t pt-4">
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/packages/${viewPkg.slug}`} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-1.5" />
                    Open Public Page
                  </Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href={`/admin/packages/${viewPkg._id}/edit`}>Edit Package</Link>
                </Button>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

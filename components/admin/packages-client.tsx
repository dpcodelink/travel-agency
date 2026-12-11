"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Plus, Eye, SquarePen, Trash2, RotateCcw, Archive } from "lucide-react";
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
            {pkg.destination?.name || [pkg.country, pkg.region].filter(Boolean).join(", ") || "—"}
            {pkg.tripType ? ` · ${pkg.tripType}` : ""}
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
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              asChild
              className="bg-emerald-50 hover:bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/50 dark:text-emerald-400 rounded-lg"
            >
              <Link href={`/admin/packages/${pkg._id}`}>
                <Eye className="w-4 h-4" />
                <span className="sr-only">View</span>
              </Link>
            </Button>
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
          </div>
        ) : (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            asChild
            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/50 dark:text-emerald-400 rounded-lg"
          >
            <Link href={`/admin/packages/${pkg._id}`}>
              <Eye className="w-4 h-4" />
              <span className="sr-only">View</span>
            </Link>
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

    </div>
  );
}

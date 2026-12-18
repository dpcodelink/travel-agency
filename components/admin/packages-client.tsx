"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Plus, Eye, SquarePen, Trash2 } from "lucide-react";
import { formatPrice } from "@/lib/currency";
import {
  useAdminPackagesQuery,
  usePackageAdminMutations,
} from "@/hooks/useTravelQueries";
import { useUrlPagination } from "@/hooks/use-url-pagination";
import type { AdminPackageItem, PaginatedResponse } from "@/lib/travelApi";
import Table, { type Column } from "@/components/common/Table";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { ConfirmDeleteDialog } from "@/components/common/ConfirmDeleteDialog";
import { Toolbar, ToolbarHeading, ToolbarTitle } from "@/components/common/toolbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [tripTypeFilter, setTripTypeFilter] = useState("all");
  const [featuredFilter, setFeaturedFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; label: string } | null>(null);
  const isInitialQuery =
    page === initialPage &&
    limit === initialLimit &&
    availabilityFilter === "all" &&
    tripTypeFilter === "all" &&
    featuredFilter === "all" &&
    !search;

  const { data, isLoading, isFetching } = useAdminPackagesQuery({
    page,
    limit,
    search,
    isAvailable: availabilityFilter === "all" ? undefined : availabilityFilter,
    tripType: tripTypeFilter === "all" ? undefined : tripTypeFilter,
    featured: featuredFilter === "all" ? undefined : featuredFilter,
    initialData: initialPackages,
    isInitialQuery,
  });
  const packages = data?.data || [];
  const totalItems = data?.pagination?.totalItems ?? packages.length;
  const { toggleStatus, remove } = usePackageAdminMutations();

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
      render: (pkg) => (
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
            onClick={() => setDeleteTarget({ id: pkg._id, label: pkg.title })}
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
          if (term !== search) handlePageChange(1);
        }}
        isLoading={isLoading}
        isFetching={isFetching}
        searchPlaceholder="Search packages..."
        inlineFilters={
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={availabilityFilter}
              onValueChange={(val) => {
                setAvailabilityFilter(val);
                handlePageChange(1);
              }}
            >
              <SelectTrigger className="h-9 w-36 text-xs">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="text-xs">All Status</SelectItem>
                <SelectItem value="true" className="text-xs">Available</SelectItem>
                <SelectItem value="false" className="text-xs">Unavailable</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={tripTypeFilter}
              onValueChange={(val) => {
                setTripTypeFilter(val);
                handlePageChange(1);
              }}
            >
              <SelectTrigger className="h-9 w-36 text-xs">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="text-xs">All Types</SelectItem>
                <SelectItem value="Domestic" className="text-xs">Domestic</SelectItem>
                <SelectItem value="International" className="text-xs">International</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={featuredFilter}
              onValueChange={(val) => {
                setFeaturedFilter(val);
                handlePageChange(1);
              }}
            >
              <SelectTrigger className="h-9 w-36 text-xs">
                <SelectValue placeholder="All Packages" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="text-xs">All Packages</SelectItem>
                <SelectItem value="true" className="text-xs">Featured Only</SelectItem>
                <SelectItem value="false" className="text-xs">Standard Only</SelectItem>
              </SelectContent>
            </Select>
          </div>
        }
        headerActions={
          <Button size="sm" className="h-9" asChild>
            <Link href="/admin/packages/new">
              <Plus className="w-4 h-4 mr-1.5" />
              Add Package
            </Link>
          </Button>
        }
      />

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Confirm Deletion"
        description={`Are you sure you want to delete "${deleteTarget?.label || "this package"}"? This action cannot be undone.`}
        isPending={remove.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await remove.mutateAsync(deleteTarget.id);
            toast.success("Package deleted.");
            setDeleteTarget(null);
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Delete failed.");
          }
        }}
      />
    </div>
  );
}

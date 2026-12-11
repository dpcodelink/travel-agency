"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Plus, SquarePen, Trash2, RotateCcw, Archive } from "lucide-react";
import {
  useAdminDestinationsQuery,
  useDestinationAdminMutations,
} from "@/hooks/useTravelQueries";
import { useUrlPagination } from "@/hooks/use-url-pagination";
import type { AdminDestinationItem, PaginatedResponse } from "@/lib/travelApi";
import Table, { type Column } from "@/components/common/Table";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Toolbar, ToolbarHeading, ToolbarTitle } from "@/components/common/toolbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function DestinationsClient({
  initialDestinations,
  initialPage = 1,
  initialLimit = 10,
}: {
  initialDestinations?: PaginatedResponse<AdminDestinationItem>;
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

  const { data, isLoading, isFetching } = useAdminDestinationsQuery({
    page,
    limit,
    search,
    deleted: showDeleted || undefined,
    initialData: initialDestinations,
    isInitialQuery,
  });
  const destinations = data?.data || [];
  const totalItems = data?.pagination?.totalItems ?? destinations.length;
  const { remove, restore } = useDestinationAdminMutations();

  const columns: Column<AdminDestinationItem>[] = [
    {
      key: "name",
      header: "Destination",
      sortable: true,
      render: (d) => (
        <div>
          <p className="text-[13px] font-medium text-slate-900 dark:text-zinc-100">
            {d.name}
          </p>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            {d.tagline}
          </p>
        </div>
      ),
    },
    {
      key: "region",
      header: "Location",
      sortable: true,
      render: (d) => {
        const location = [d.country, d.region].filter(Boolean).join(", ");
        return location ? (
          <Badge variant="secondary">{location}</Badge>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        );
      },
    },
    { key: "bestTime", header: "Best Season", sortable: true },
    { key: "packageCount", header: "Packages", sortable: true },
    {
      key: "actions",
      header: "Actions",
      render: (d) =>
        showDeleted ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={async () => {
              try {
                await restore.mutateAsync(d._id);
                toast.success("Destination restored.");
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
            variant="ghost"
            size="icon"
            className="bg-primary/10 hover:bg-primary/20 text-primary dark:bg-primary/15 dark:hover:bg-primary/25 dark:text-primary rounded-lg"
            asChild
          >
            <Link href={`/admin/destinations/${d._id}/edit`}>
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
                await remove.mutateAsync(d._id);
                toast.success("Destination deleted.");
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
          <ToolbarTitle>Destinations</ToolbarTitle>
          <Breadcrumb />
        </ToolbarHeading>
      </Toolbar>

      <Table
        columns={columns}
        data={destinations}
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
        searchPlaceholder="Search destinations..."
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
              <Link href="/admin/destinations/new">
                <Plus className="w-4 h-4 mr-1.5" />
                Add Destination
              </Link>
            </Button>
          </div>
        }
      />
    </div>
  );
}

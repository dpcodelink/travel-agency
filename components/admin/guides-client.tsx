"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Plus, SquarePen, Trash2, RotateCcw, Archive } from "lucide-react";
import {
  useAdminGuidesQuery,
  useGuideAdminMutations,
} from "@/hooks/useTravelQueries";
import { useUrlPagination } from "@/hooks/use-url-pagination";
import type { AdminGuideItem, PaginatedResponse } from "@/lib/travelApi";
import Table, { type Column } from "@/components/common/Table";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Toolbar, ToolbarHeading, ToolbarTitle } from "@/components/common/toolbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function GuidesClient({
  initialGuides,
  initialPage = 1,
  initialLimit = 10,
}: {
  initialGuides?: PaginatedResponse<AdminGuideItem>;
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

  const { data, isLoading, isFetching } = useAdminGuidesQuery({
    page,
    limit,
    search,
    deleted: showDeleted || undefined,
    initialData: initialGuides,
    isInitialQuery,
  });
  const guides = data?.data || [];
  const totalItems = data?.pagination?.totalItems ?? guides.length;
  const { remove, restore } = useGuideAdminMutations();

  const columns: Column<AdminGuideItem>[] = [
    {
      key: "title",
      header: "Guide",
      sortable: true,
      render: (g) => (
        <div>
          <p className="text-[13px] font-medium text-slate-900 dark:text-zinc-100">
            {g.title}
          </p>
          <p className="text-xs text-slate-500 dark:text-zinc-400 line-clamp-1">
            {g.excerpt}
          </p>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      sortable: true,
      render: (g) => <Badge variant="secondary">{g.category}</Badge>,
    },
    { key: "readTime", header: "Read Time", sortable: true },
    { key: "date", header: "Published", sortable: true },
    {
      key: "actions",
      header: "Actions",
      render: (g) =>
        showDeleted ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={async () => {
              try {
                await restore.mutateAsync(g._id);
                toast.success("Guide restored.");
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
            <Link href={`/admin/guides/${g._id}/edit`}>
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
                await remove.mutateAsync(g._id);
                toast.success("Guide deleted.");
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
          <ToolbarTitle>Travel Guides</ToolbarTitle>
          <Breadcrumb />
        </ToolbarHeading>
      </Toolbar>

      <Table
        columns={columns}
        data={guides}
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
        searchPlaceholder="Search guides..."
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
              <Link href="/admin/guides/new">
                <Plus className="w-4 h-4 mr-1.5" />
                Add Guide
              </Link>
            </Button>
          </div>
        }
      />
    </div>
  );
}

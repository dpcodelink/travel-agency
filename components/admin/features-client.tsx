"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, SquarePen, Trash2 } from "lucide-react";
import {
  useAdminFeaturesQuery,
  useFeatureAdminMutations,
} from "@/hooks/useTravelQueries";
import { useUrlPagination } from "@/hooks/use-url-pagination";
import type { FeatureItem, PaginatedResponse } from "@/lib/travelApi";
import Table, { type Column } from "@/components/common/Table";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { ConfirmDeleteDialog } from "@/components/common/ConfirmDeleteDialog";
import { Toolbar, ToolbarHeading, ToolbarTitle } from "@/components/common/toolbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FeatureFormDialog } from "@/components/admin/feature-form-dialog";

export function FeaturesClient({
  initialFeatures,
  initialPage = 1,
  initialLimit = 10,
}: {
  initialFeatures?: PaginatedResponse<FeatureItem>;
  initialPage?: number;
  initialLimit?: number;
}) {
  const { page, limit, handlePageChange, handleLimitChange } = useUrlPagination(
    initialPage,
    initialLimit,
  );
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; label: string } | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingFeature, setEditingFeature] = useState<FeatureItem | null>(null);
  const isInitialQuery =
    page === initialPage && limit === initialLimit && !search;

  const { data, isLoading, isFetching } = useAdminFeaturesQuery({
    page,
    limit,
    search,
    initialData: initialFeatures,
    isInitialQuery,
  });
  const features = data?.data || [];
  const totalItems = data?.pagination?.totalItems ?? features.length;
  const { remove } = useFeatureAdminMutations();

  const openCreate = () => {
    setEditingFeature(null);
    setDialogOpen(true);
  };

  const openEdit = (feature: FeatureItem) => {
    setEditingFeature(feature);
    setDialogOpen(true);
  };

  const columns: Column<FeatureItem>[] = [
    {
      key: "number",
      header: "Number",
      sortable: true,
      render: (feature) => (
        <span className="text-[15px] font-semibold text-slate-900 dark:text-zinc-100">
          {feature.number}
        </span>
      ),
    },
    {
      key: "title",
      header: "Title",
      sortable: true,
      render: (feature) => (
        <div>
          <p className="text-[13px] font-medium text-slate-900 dark:text-zinc-100">
            {feature.title}
          </p>
          <p className="text-xs text-slate-500 dark:text-zinc-400 line-clamp-1">
            {feature.description}
          </p>
          <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Confirm Deletion"
        description={`Are you sure you want to delete "${deleteTarget?.label || "this highlight"}"? This action cannot be undone.`}
        isPending={remove.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await remove.mutateAsync(deleteTarget.id);
            toast.success("Highlight deleted.");
            setDeleteTarget(null);
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Delete failed.");
          }
        }}
      />
    </div>
      ),
    },
    {
      key: "accent",
      header: "Accent",
      render: (feature) => (
        <Badge variant={feature.accent ? "primary" : "outline"} className="text-[11px]">
          {feature.accent ? "Yes" : "No"}
        </Badge>
      ),
    },
    {
      key: "order",
      header: "Order",
      sortable: true,
      render: (feature) => (
        <span className="text-[13px] text-slate-700 dark:text-zinc-300">
          {feature.order}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (feature) => (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => openEdit(feature)}
            className="bg-primary/10 hover:bg-primary/20 text-primary dark:bg-primary/15 dark:hover:bg-primary/25 dark:text-primary rounded-lg"
          >
            <SquarePen className="w-4 h-4" />
            <span className="sr-only">Edit</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setDeleteTarget({ id: feature._id, label: feature.title })}
            className="bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/50 dark:hover:bg-red-900/50 dark:text-red-400 rounded-lg"
          >
            <Trash2 className="w-4 h-4" />
            <span className="sr-only">Delete</span>
          </Button>
          <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Confirm Deletion"
        description={`Are you sure you want to delete "${deleteTarget?.label || "this highlight"}"? This action cannot be undone.`}
        isPending={remove.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await remove.mutateAsync(deleteTarget.id);
            toast.success("Highlight deleted.");
            setDeleteTarget(null);
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Delete failed.");
          }
        }}
      />
    </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-2">
      <Toolbar>
        <ToolbarHeading>
          <ToolbarTitle>Why Choose Us</ToolbarTitle>
          <Breadcrumb />
        </ToolbarHeading>
      </Toolbar>

      <Table
        columns={columns}
        data={features}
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
        searchPlaceholder="Search highlights..."
        headerActions={
          <Button size="sm" className="h-9" onClick={openCreate}>
            <Plus className="w-4 h-4 mr-1.5" />
            Add Highlight
          </Button>
        }
      />

      <FeatureFormDialog
        key={editingFeature?._id ?? "new"}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        feature={editingFeature}
      />
      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Confirm Deletion"
        description={`Are you sure you want to delete "${deleteTarget?.label || "this highlight"}"? This action cannot be undone.`}
        isPending={remove.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await remove.mutateAsync(deleteTarget.id);
            toast.success("Highlight deleted.");
            setDeleteTarget(null);
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Delete failed.");
          }
        }}
      />
    </div>
  );
}

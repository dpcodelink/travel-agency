"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, SquarePen, Trash2, Star } from "lucide-react";
import {
  useAdminReviewsQuery,
  useReviewAdminMutations,
} from "@/hooks/useTravelQueries";
import { useUrlPagination } from "@/hooks/use-url-pagination";
import type { PaginatedResponse, ReviewItem } from "@/lib/travelApi";
import Table, { type Column } from "@/components/common/Table";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { ConfirmDeleteDialog } from "@/components/common/ConfirmDeleteDialog";
import { Toolbar, ToolbarHeading, ToolbarTitle } from "@/components/common/toolbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ReviewFormDialog } from "@/components/admin/review-form-dialog";

export function ReviewsClient({
  initialReviews,
  initialPage = 1,
  initialLimit = 10,
}: {
  initialReviews?: PaginatedResponse<ReviewItem>;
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
  const [editingReview, setEditingReview] = useState<ReviewItem | null>(null);
  const isInitialQuery =
    page === initialPage && limit === initialLimit && !search;

  const { data, isLoading, isFetching } = useAdminReviewsQuery({
    page,
    limit,
    search,
    initialData: initialReviews,
    isInitialQuery,
  });
  const reviews = data?.data || [];
  const totalItems = data?.pagination?.totalItems ?? reviews.length;
  const { remove } = useReviewAdminMutations();

  const openCreate = () => {
    setEditingReview(null);
    setDialogOpen(true);
  };

  const openEdit = (review: ReviewItem) => {
    setEditingReview(review);
    setDialogOpen(true);
  };

  const columns: Column<ReviewItem>[] = [
    {
      key: "name",
      header: "Reviewer",
      sortable: true,
      render: (review) => (
        <div>
          <p className="text-[13px] font-medium text-slate-900 dark:text-zinc-100">
            {review.name}
          </p>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            {review.location || "No location"}
          </p>
          <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Confirm Deletion"
        description={`Are you sure you want to delete the review by "${deleteTarget?.label || "this traveler"}"? This action cannot be undone.`}
        isPending={remove.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await remove.mutateAsync(deleteTarget.id);
            toast.success("Review deleted.");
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
      key: "rating",
      header: "Rating",
      sortable: true,
      render: (review) => (
        <div className="flex items-center gap-1">
          <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
          <span className="text-[13px] font-medium">{review.rating}</span>
          <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Confirm Deletion"
        description={`Are you sure you want to delete the review by "${deleteTarget?.label || "this traveler"}"? This action cannot be undone.`}
        isPending={remove.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await remove.mutateAsync(deleteTarget.id);
            toast.success("Review deleted.");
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
      key: "tag",
      header: "Tag",
      render: (review) => (
        <Badge variant="secondary">{review.tag || "General"}</Badge>
      ),
    },
    {
      key: "quote",
      header: "Quote",
      render: (review) => (
        <p className="text-[13px] text-slate-700 dark:text-zinc-300 line-clamp-2 max-w-xs">
          {review.quote}
        </p>
      ),
    },
    {
      key: "featured",
      header: "Featured",
      render: (review) => (
        <Badge variant={review.featured ? "primary" : "outline"} className="text-[11px]">
          {review.featured ? "Yes" : "No"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (review) => (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => openEdit(review)}
            className="bg-primary/10 hover:bg-primary/20 text-primary dark:bg-primary/15 dark:hover:bg-primary/25 dark:text-primary rounded-lg"
          >
            <SquarePen className="w-4 h-4" />
            <span className="sr-only">Edit</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setDeleteTarget({ id: review._id, label: review.name })}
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
        description={`Are you sure you want to delete the review by "${deleteTarget?.label || "this traveler"}"? This action cannot be undone.`}
        isPending={remove.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await remove.mutateAsync(deleteTarget.id);
            toast.success("Review deleted.");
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
          <ToolbarTitle>Reviews</ToolbarTitle>
          <Breadcrumb />
        </ToolbarHeading>
      </Toolbar>

      <Table
        columns={columns}
        data={reviews}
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
        searchPlaceholder="Search reviews..."
        headerActions={
          <Button size="sm" className="h-9" onClick={openCreate}>
            <Plus className="w-4 h-4 mr-1.5" />
            Add Review
          </Button>
        }
      />

      <ReviewFormDialog
        key={editingReview?._id ?? "new"}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        review={editingReview}
      />
      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Confirm Deletion"
        description={`Are you sure you want to delete the review by "${deleteTarget?.label || "this traveler"}"? This action cannot be undone.`}
        isPending={remove.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await remove.mutateAsync(deleteTarget.id);
            toast.success("Review deleted.");
            setDeleteTarget(null);
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Delete failed.");
          }
        }}
      />
    </div>
  );
}

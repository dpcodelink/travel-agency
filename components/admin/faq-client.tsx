"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, SquarePen, Trash2 } from "lucide-react";
import {
  useAdminFaqsQuery,
  useFaqAdminMutations,
} from "@/hooks/useTravelQueries";
import { useUrlPagination } from "@/hooks/use-url-pagination";
import type { FaqItem, PaginatedResponse } from "@/lib/travelApi";
import Table, { type Column } from "@/components/common/Table";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { ConfirmDeleteDialog } from "@/components/common/ConfirmDeleteDialog";
import { Toolbar, ToolbarHeading, ToolbarTitle } from "@/components/common/toolbar";
import { Button } from "@/components/ui/button";
import { FaqFormDialog } from "@/components/admin/faq-form-dialog";

export function FaqClient({
  initialFaqs,
  initialPage = 1,
  initialLimit = 10,
}: {
  initialFaqs?: PaginatedResponse<FaqItem>;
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
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);
  const isInitialQuery =
    page === initialPage && limit === initialLimit && !search;

  const { data, isLoading, isFetching } = useAdminFaqsQuery({
    page,
    limit,
    search,
    initialData: initialFaqs,
    isInitialQuery,
  });
  const faqs = data?.data || [];
  const totalItems = data?.pagination?.totalItems ?? faqs.length;
  const { remove } = useFaqAdminMutations();

  const openCreate = () => {
    setEditingFaq(null);
    setDialogOpen(true);
  };

  const openEdit = (faq: FaqItem) => {
    setEditingFaq(faq);
    setDialogOpen(true);
  };

  const columns: Column<FaqItem>[] = [
    {
      key: "question",
      header: "Question",
      sortable: true,
      render: (faq) => (
        <div>
          <p className="text-[13px] font-medium text-slate-900 dark:text-zinc-100">
            {faq.question}
          </p>
          <p className="text-xs text-slate-500 dark:text-zinc-400 line-clamp-1">
            {faq.answer}
          </p>
          <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Confirm Deletion"
        description={`Are you sure you want to delete "${deleteTarget?.label || "this FAQ"}"? This action cannot be undone.`}
        isPending={remove.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await remove.mutateAsync(deleteTarget.id);
            toast.success("FAQ deleted.");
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
      key: "actions",
      header: "Actions",
      render: (faq) => (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => openEdit(faq)}
            className="bg-primary/10 hover:bg-primary/20 text-primary dark:bg-primary/15 dark:hover:bg-primary/25 dark:text-primary rounded-lg"
          >
            <SquarePen className="w-4 h-4" />
            <span className="sr-only">Edit</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setDeleteTarget({ id: faq._id, label: faq.question })}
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
        description={`Are you sure you want to delete "${deleteTarget?.label || "this FAQ"}"? This action cannot be undone.`}
        isPending={remove.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await remove.mutateAsync(deleteTarget.id);
            toast.success("FAQ deleted.");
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
          <ToolbarTitle>FAQ</ToolbarTitle>
          <Breadcrumb />
        </ToolbarHeading>
      </Toolbar>

      <Table
        columns={columns}
        data={faqs}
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
        searchPlaceholder="Search FAQs..."
        headerActions={
          <Button size="sm" className="h-9" onClick={openCreate}>
            <Plus className="w-4 h-4 mr-1.5" />
            Add FAQ
          </Button>
        }
      />

      <FaqFormDialog
        key={editingFaq?._id ?? "new"}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        faq={editingFaq}
      />
      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Confirm Deletion"
        description={`Are you sure you want to delete "${deleteTarget?.label || "this FAQ"}"? This action cannot be undone.`}
        isPending={remove.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await remove.mutateAsync(deleteTarget.id);
            toast.success("FAQ deleted.");
            setDeleteTarget(null);
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Delete failed.");
          }
        }}
      />
    </div>
  );
}

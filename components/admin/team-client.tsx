"use client";

import { useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Plus, SquarePen, Trash2, Users2 } from "lucide-react";
import {
  useAdminTeamQuery,
  useTeamAdminMutations,
} from "@/hooks/useTravelQueries";
import { useUrlPagination } from "@/hooks/use-url-pagination";
import type { PaginatedResponse, TeamItem } from "@/lib/travelApi";
import Table, { type Column } from "@/components/common/Table";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { ConfirmDeleteDialog } from "@/components/common/ConfirmDeleteDialog";
import { Toolbar, ToolbarHeading, ToolbarTitle } from "@/components/common/toolbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TeamFormDialog } from "@/components/admin/team-form-dialog";

export function TeamClient({
  initialTeam,
  initialPage = 1,
  initialLimit = 10,
}: {
  initialTeam?: PaginatedResponse<TeamItem>;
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
  const [editingMember, setEditingMember] = useState<TeamItem | null>(null);
  const isInitialQuery =
    page === initialPage && limit === initialLimit && !search;

  const { data, isLoading, isFetching } = useAdminTeamQuery({
    page,
    limit,
    search,
    initialData: initialTeam,
    isInitialQuery,
  });
  const team = data?.data || [];
  const totalItems = data?.pagination?.totalItems ?? team.length;
  const { remove } = useTeamAdminMutations();

  const openCreate = () => {
    setEditingMember(null);
    setDialogOpen(true);
  };

  const openEdit = (member: TeamItem) => {
    setEditingMember(member);
    setDialogOpen(true);
  };

  const columns: Column<TeamItem>[] = [
    {
      key: "name",
      header: "Name",
      sortable: true,
      render: (member) => (
        <div className="flex items-center gap-3">
          {member.image ? (
            <Image
              src={member.image}
              alt={member.name}
              width={40}
              height={40}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <span className="w-10 h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <Users2 className="w-4 h-4" />
            </span>
          )}
          <div>
            <p className="text-[13px] font-medium text-slate-900 dark:text-zinc-100">
              {member.name}
            </p>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              {member.role}
            </p>
            <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Confirm Deletion"
        description={`Are you sure you want to delete "${deleteTarget?.label || "this team member"}"? This action cannot be undone.`}
        isPending={remove.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await remove.mutateAsync(deleteTarget.id);
            toast.success("Team member deleted.");
            setDeleteTarget(null);
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Delete failed.");
          }
        }}
      />
    </div>
          <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Confirm Deletion"
        description={`Are you sure you want to delete "${deleteTarget?.label || "this team member"}"? This action cannot be undone.`}
        isPending={remove.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await remove.mutateAsync(deleteTarget.id);
            toast.success("Team member deleted.");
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
      key: "role",
      header: "Role",
      sortable: true,
      render: (member) => (
        <span className="text-[13px] text-slate-700 dark:text-zinc-300">
          {member.role}
        </span>
      ),
    },
    {
      key: "featured",
      header: "Featured",
      render: (member) => (
        <Badge variant={member.featured ? "primary" : "outline"} className="text-[11px]">
          {member.featured ? "Yes" : "No"}
        </Badge>
      ),
    },
    {
      key: "order",
      header: "Order",
      sortable: true,
      render: (member) => (
        <span className="text-[13px] text-slate-700 dark:text-zinc-300">
          {member.order}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (member) => (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => openEdit(member)}
            className="bg-primary/10 hover:bg-primary/20 text-primary dark:bg-primary/15 dark:hover:bg-primary/25 dark:text-primary rounded-lg"
          >
            <SquarePen className="w-4 h-4" />
            <span className="sr-only">Edit</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setDeleteTarget({ id: member._id, label: member.name })}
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
        description={`Are you sure you want to delete "${deleteTarget?.label || "this team member"}"? This action cannot be undone.`}
        isPending={remove.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await remove.mutateAsync(deleteTarget.id);
            toast.success("Team member deleted.");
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
          <ToolbarTitle>Team</ToolbarTitle>
          <Breadcrumb />
        </ToolbarHeading>
      </Toolbar>

      <Table
        columns={columns}
        data={team}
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
        searchPlaceholder="Search team members..."
        headerActions={
          <Button size="sm" className="h-9" onClick={openCreate}>
            <Plus className="w-4 h-4 mr-1.5" />
            Add Member
          </Button>
        }
      />

      <TeamFormDialog
        key={editingMember?._id ?? "new"}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        member={editingMember}
      />
      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Confirm Deletion"
        description={`Are you sure you want to delete "${deleteTarget?.label || "this team member"}"? This action cannot be undone.`}
        isPending={remove.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await remove.mutateAsync(deleteTarget.id);
            toast.success("Team member deleted.");
            setDeleteTarget(null);
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Delete failed.");
          }
        }}
      />
    </div>
  );
}

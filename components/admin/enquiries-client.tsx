"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import {
  useAdminEnquiriesQuery,
  useEnquiryAdminMutations,
} from "@/hooks/useTravelQueries";
import { useUrlPagination } from "@/hooks/use-url-pagination";
import type { AdminEnquiryItem, PaginatedResponse } from "@/lib/travelApi";
import Table, { type Column } from "@/components/common/Table";
import { Toolbar, ToolbarHeading, ToolbarTitle } from "@/components/common/toolbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STATUSES: AdminEnquiryItem["status"][] = [
  "new",
  "contacted",
  "proposal_sent",
  "booked",
  "closed",
];

export function EnquiriesClient({
  initialEnquiries,
  initialPage = 1,
  initialLimit = 10,
}: {
  initialEnquiries?: PaginatedResponse<AdminEnquiryItem>;
  initialPage?: number;
  initialLimit?: number;
}) {
  const { page, limit, handlePageChange, handleLimitChange } = useUrlPagination(
    initialPage,
    initialLimit,
  );
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const isInitialQuery =
    page === initialPage &&
    limit === initialLimit &&
    statusFilter === "all" &&
    !search;

  const { data, isLoading, isFetching } = useAdminEnquiriesQuery({
    page,
    limit,
    status: statusFilter === "all" ? undefined : statusFilter,
    search,
    initialData: initialEnquiries,
    isInitialQuery,
  });
  const enquiries = data?.data || [];
  const totalItems = data?.pagination?.totalItems ?? enquiries.length;
  const { update, remove } = useEnquiryAdminMutations();

  const columns: Column<AdminEnquiryItem>[] = [
    {
      key: "fullName",
      header: "Traveler",
      sortable: true,
      render: (enq) => (
        <div>
          <p className="text-[13px] font-medium text-slate-900 dark:text-zinc-100">
            {enq.fullName}
          </p>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            {enq.whatsapp}
            {enq.email ? ` · ${enq.email}` : ""}
          </p>
        </div>
      ),
    },
    {
      key: "type",
      header: "Type",
      sortable: true,
      render: (enq) => (
        <Badge variant="outline" className="text-[11px] capitalize">
          {enq.type.replace("_", " ")}
        </Badge>
      ),
    },
    {
      key: "destination",
      header: "Trip / Package",
      render: (enq) => (
        <span className="text-[13px] text-slate-700 dark:text-zinc-300">
          {enq.packageTitle ||
            enq.destination ||
            enq.destinationMonth ||
            "General"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (enq) => (
        <Select
          value={enq.status}
          onValueChange={async (val) => {
            const nextStatus = val as AdminEnquiryItem["status"];
            try {
              await update.mutateAsync({
                id: enq._id,
                payload: { status: nextStatus },
              });
              toast.success("Status updated.");
            } catch (err) {
              toast.error(
                err instanceof Error ? err.message : "Update failed.",
              );
            }
          }}
        >
          <SelectTrigger className="h-8 w-[140px] text-xs capitalize">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s} className="text-xs capitalize">
                {s.replace("_", " ")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (enq) => (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={async () => {
            try {
              await remove.mutateAsync(enq._id);
              toast.success("Enquiry deleted.");
            } catch (err) {
              toast.error(
                err instanceof Error ? err.message : "Delete failed.",
              );
            }
          }}
          aria-label="Delete enquiry"
          className="bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/50 dark:hover:bg-red-900/50 dark:text-red-400 rounded-lg"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-2">
      <Toolbar>
        <ToolbarHeading>
          <ToolbarTitle>Enquiries</ToolbarTitle>
          <p className="text-xs text-muted-foreground">
            Track concierge, custom trip, and package proposal leads
          </p>
        </ToolbarHeading>
      </Toolbar>

      <Table
        columns={columns}
        data={enquiries}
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
        searchPlaceholder="Search enquiries..."
        inlineFilters={
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-9 w-[160px] text-xs capitalize">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">
                All Statuses
              </SelectItem>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s} className="text-xs capitalize">
                  {s.replace("_", " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />
    </div>
  );
}

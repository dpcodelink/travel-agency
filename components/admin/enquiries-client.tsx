"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Trash2, RotateCcw, Archive, Download } from "lucide-react";
import {
  useAdminEnquiriesQuery,
  useEnquiryAdminMutations,
} from "@/hooks/useTravelQueries";
import { fetchAdminEnquiries } from "@/lib/travelApi";
import { useUrlPagination } from "@/hooks/use-url-pagination";
import type { AdminEnquiryItem, PaginatedResponse } from "@/lib/travelApi";
import Table, { type Column } from "@/components/common/Table";
import { Breadcrumb } from "@/components/common/breadcrumb";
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
  const [showDeleted, setShowDeleted] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const isInitialQuery =
    page === initialPage &&
    limit === initialLimit &&
    statusFilter === "all" &&
    !search &&
    !showDeleted;

  const { data, isLoading, isFetching } = useAdminEnquiriesQuery({
    page,
    limit,
    status: statusFilter === "all" ? undefined : statusFilter,
    search,
    deleted: showDeleted || undefined,
    initialData: initialEnquiries,
    isInitialQuery,
  });
  const enquiries = data?.data || [];
  const totalItems = data?.pagination?.totalItems ?? enquiries.length;
  const { update, remove, restore } = useEnquiryAdminMutations();

  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      const res = await fetchAdminEnquiries({
        page: 1,
        limit: 1000,
        status: statusFilter === "all" ? undefined : statusFilter,
        search: search || undefined,
        deleted: showDeleted || undefined,
      });
      const rows = res.data || [];
      const escape = (v: unknown) => {
        const s = v === undefined || v === null ? "" : String(v);
        return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
      };
      const header = [
        "Name",
        "Email",
        "WhatsApp",
        "Type",
        "Status",
        "Destination",
        "Package",
        "Travel Dates",
        "Travelers",
        "Hotel Tier",
        "Budget",
        "Notes",
        "Created At",
      ];
      const lines = rows.map((enq) =>
        [
          enq.fullName,
          enq.email,
          enq.whatsapp,
          enq.type,
          enq.status,
          enq.destination || enq.destinationMonth,
          enq.packageTitle,
          enq.travelDates,
          enq.travelers,
          enq.hotelTier,
          enq.budget,
          enq.notes,
          enq.createdAt,
        ]
          .map(escape)
          .join(","),
      );
      const csv = [header.join(","), ...lines].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `travel-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Exported ${rows.length} enquiries.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Export failed.");
    } finally {
      setIsExporting(false);
    }
  };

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
      render: (enq) =>
        showDeleted ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={async () => {
              try {
                await restore.mutateAsync(enq._id);
                toast.success("Enquiry restored.");
              } catch (err) {
                toast.error(
                  err instanceof Error ? err.message : "Restore failed.",
                );
              }
            }}
            aria-label="Restore enquiry"
            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/50 dark:text-emerald-400 rounded-lg"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        ) : (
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
          <Breadcrumb />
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
        headerActions={
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-9"
              onClick={handleExportCsv}
              disabled={isExporting}
            >
              <Download className="w-4 h-4 mr-1.5" />
              {isExporting ? "Exporting..." : "Export CSV"}
            </Button>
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
          </div>
        }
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

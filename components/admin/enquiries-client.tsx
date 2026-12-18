"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Trash2, Download, Eye, Mail, MessageCircle, Smartphone } from "lucide-react";
import {
  useAdminEnquiriesQuery,
  useEnquiryAdminMutations,
} from "@/hooks/useTravelQueries";
import { fetchAdminEnquiries } from "@/lib/travelApi";
import { useUrlPagination } from "@/hooks/use-url-pagination";
import type { AdminEnquiryItem, PaginatedResponse } from "@/lib/travelApi";
import Table, { type Column } from "@/components/common/Table";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { ConfirmDeleteDialog } from "@/components/common/ConfirmDeleteDialog";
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
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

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
  const [typeFilter, setTypeFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; label: string } | null>(null);
  const [selectedEnquiry, setSelectedEnquiry] = useState<AdminEnquiryItem | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const isInitialQuery =
    page === initialPage &&
    limit === initialLimit &&
    statusFilter === "all" &&
    typeFilter === "all" &&
    !search;

  const { data, isLoading, isFetching } = useAdminEnquiriesQuery({
    page,
    limit,
    status: statusFilter === "all" ? undefined : statusFilter,
    type: typeFilter === "all" ? undefined : typeFilter,
    search,
    initialData: initialEnquiries,
    isInitialQuery,
  });
  const enquiries = data?.data || [];
  const totalItems = data?.pagination?.totalItems ?? enquiries.length;
  const { update, remove } = useEnquiryAdminMutations();

  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      const res = await fetchAdminEnquiries({
        page: 1,
        limit: 1000,
        status: statusFilter === "all" ? undefined : statusFilter,
        type: typeFilter === "all" ? undefined : typeFilter,
        search: search || undefined,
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
          <SelectTrigger className="h-8 w-35 text-xs capitalize">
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
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setSelectedEnquiry(enq)}
            aria-label="View enquiry details"
            title="View Enquiry Details"
            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/50 dark:text-emerald-400 rounded-lg"
          >
            <Eye className="w-4 h-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setDeleteTarget({ id: enq._id, label: enq.fullName })}
            aria-label="Delete enquiry"
            className="bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/50 dark:hover:bg-red-900/50 dark:text-red-400 rounded-lg"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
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
          if (term !== search) handlePageChange(1);
        }}
        isLoading={isLoading}
        isFetching={isFetching}
        searchPlaceholder="Search enquiries..."
        headerActions={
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
        }
        inlineFilters={
          <div className="flex items-center gap-2">
            <Select
              value={statusFilter}
              onValueChange={(val) => {
                setStatusFilter(val);
                handlePageChange(1);
              }}
            >
              <SelectTrigger className="h-9 w-40 text-xs capitalize">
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
            <Select
              value={typeFilter}
              onValueChange={(val) => {
                setTypeFilter(val);
                handlePageChange(1);
              }}
            >
              <SelectTrigger className="h-9 w-40 text-xs">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="text-xs">
                  All Types
                </SelectItem>
                <SelectItem value="concierge" className="text-xs">
                  Concierge
                </SelectItem>
                <SelectItem value="custom_trip" className="text-xs">
                  Custom Trip
                </SelectItem>
                <SelectItem value="package_proposal" className="text-xs">
                  Package Proposal
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        }
      />
      <Sheet
        open={Boolean(selectedEnquiry)}
        onOpenChange={(open) => {
          if (!open) setSelectedEnquiry(null);
        }}
      >
        <SheetContent className="w-[400px] sm:w-[540px]">
          <SheetHeader className="pb-4 border-b border-dashed">
            <SheetTitle className="text-xl font-bold flex items-center justify-between">
              Enquiry Details
            </SheetTitle>
            <SheetDescription>
              {selectedEnquiry?.createdAt
                ? `Received on ${new Date(selectedEnquiry.createdAt).toLocaleString()}`
                : "Traveler inquiry details"}
            </SheetDescription>
          </SheetHeader>

          <SheetBody className="py-6 space-y-6 overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-lg font-bold text-foreground">
                  {selectedEnquiry?.fullName}
                </span>
                {selectedEnquiry?.status && (
                  <Badge variant="outline" className="capitalize">
                    {selectedEnquiry.status.replace("_", " ")}
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2.5 text-sm text-muted-foreground bg-muted/20 p-4 rounded-xl border">
                {selectedEnquiry?.whatsapp && (
                  <div className="flex items-center justify-between gap-3 py-1">
                    <a
                      href={`tel:${selectedEnquiry.whatsapp.replace(/\s+/g, "")}`}
                      className="flex items-center gap-2 hover:text-primary transition-colors"
                    >
                      <Smartphone className="w-4 h-4 text-primary" />
                      <span>{selectedEnquiry.whatsapp}</span>
                    </a>
                    <a
                      href={`https://wa.me/${selectedEnquiry.whatsapp.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                )}
                {selectedEnquiry?.email && (
                  <a
                    href={`mailto:${selectedEnquiry.email}`}
                    className="flex items-center gap-2 hover:text-primary transition-colors py-1"
                  >
                    <Mail className="w-4 h-4 text-primary" />
                    <span>{selectedEnquiry.email}</span>
                  </a>
                )}
              </div>
            </div>

            <div className="space-y-3 bg-muted/10 p-4 rounded-xl border border-dashed">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Trip Requirements
              </h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-xs text-muted-foreground block">
                    Enquiry Type
                  </span>
                  <span className="font-medium capitalize text-foreground">
                    {selectedEnquiry?.type.replace("_", " ") || "N/A"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground block">
                    Package / Destination
                  </span>
                  <span className="font-medium text-foreground">
                    {selectedEnquiry?.packageTitle ||
                      selectedEnquiry?.destination ||
                      selectedEnquiry?.destinationMonth ||
                      "General"}
                  </span>
                </div>
                {selectedEnquiry?.travelDates && (
                  <div>
                    <span className="text-xs text-muted-foreground block">
                      Travel Dates
                    </span>
                    <span className="font-medium text-foreground">
                      {selectedEnquiry.travelDates}
                    </span>
                  </div>
                )}
                {selectedEnquiry?.travelers && (
                  <div>
                    <span className="text-xs text-muted-foreground block">
                      Travelers
                    </span>
                    <span className="font-medium text-foreground">
                      {selectedEnquiry.travelers}
                    </span>
                  </div>
                )}
                {selectedEnquiry?.hotelTier && (
                  <div>
                    <span className="text-xs text-muted-foreground block">
                      Hotel Tier
                    </span>
                    <span className="font-medium text-foreground">
                      {selectedEnquiry.hotelTier}
                    </span>
                  </div>
                )}
                {selectedEnquiry?.budget && (
                  <div>
                    <span className="text-xs text-muted-foreground block">
                      Budget
                    </span>
                    <span className="font-medium text-foreground">
                      {selectedEnquiry.budget}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {selectedEnquiry?.notes && (
              <div className="space-y-2 bg-muted/10 p-4 rounded-xl border">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Traveler Notes
                </h4>
                <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                  {selectedEnquiry.notes}
                </p>
              </div>
            )}
          </SheetBody>
        </SheetContent>
      </Sheet>
      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Confirm Deletion"
        description={`Are you sure you want to delete enquiry from "${deleteTarget?.label || "this traveler"}"? This action cannot be undone.`}
        isPending={remove.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await remove.mutateAsync(deleteTarget.id);
            toast.success("Enquiry deleted.");
            setDeleteTarget(null);
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Delete failed.");
          }
        }}
      />
    </div>
  );
}

"use client";

import { useState } from "react";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Plus, SquarePen, Trash2 } from "lucide-react";
import {
  useAdminDestinationsQuery,
  useDestinationAdminMutations,
} from "@/hooks/useTravelQueries";
import { useUrlPagination } from "@/hooks/use-url-pagination";
import type { AdminDestinationItem, PaginatedResponse } from "@/lib/travelApi";
import Table, { type Column } from "@/components/common/Table";
import { ImageUpload } from "@/components/common/ImageUpload";
import { Toolbar, ToolbarHeading, ToolbarTitle } from "@/components/common/toolbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

const destinationSchema = z.object({
  name: z.string().trim().min(1, "Destination name is required"),
  region: z.string().trim().min(1, "Region is required"),
  country: z.string().trim(),
  bestTime: z.string().trim().min(1, "Best time is required"),
  packageCount: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || (!Number.isNaN(Number(v)) && Number(v) >= 0),
      "Package count must be 0 or greater",
    ),
  image: z.string().trim(),
  tagline: z.string().trim().min(1, "Tagline is required"),
  featured: z.boolean(),
});

type DestinationFormValues = z.infer<typeof destinationSchema>;

const EMPTY_DEST: DestinationFormValues = {
  name: "",
  region: "Europe",
  country: "",
  bestTime: "May – October",
  packageCount: "1",
  image: "",
  tagline: "",
  featured: false,
};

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
  const isInitialQuery = page === initialPage && limit === initialLimit && !search;

  const { data, isLoading, isFetching } = useAdminDestinationsQuery({
    page,
    limit,
    search,
    initialData: initialDestinations,
    isInitialQuery,
  });
  const destinations = data?.data || [];
  const totalItems = data?.pagination?.totalItems ?? destinations.length;
  const { create, update, remove } = useDestinationAdminMutations();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const form = useForm<DestinationFormValues>({
    resolver: zodResolver(destinationSchema),
    defaultValues: EMPTY_DEST,
  });

  const openEdit = (d: AdminDestinationItem) => {
    setEditingId(d._id);
    form.reset({
      name: d.name,
      region: d.region,
      country: d.country || "",
      bestTime: d.bestTime,
      packageCount: String(d.packageCount ?? 0),
      image: d.image || "",
      tagline: d.tagline,
      featured: Boolean(d.featured),
    });
    setSheetOpen(true);
  };

  const onSubmit = async (values: DestinationFormValues) => {
    const payload = {
      ...values,
      packageCount: Number(values.packageCount || 0),
    };
    try {
      if (editingId) {
        await update.mutateAsync({ id: editingId, payload });
        toast.success("Destination updated.");
      } else {
        await create.mutateAsync(payload);
        toast.success("Destination created.");
      }
      setSheetOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Operation failed.");
    }
  };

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
      header: "Region",
      sortable: true,
      render: (d) => <Badge variant="secondary">{d.region}</Badge>,
    },
    { key: "bestTime", header: "Best Season", sortable: true },
    { key: "packageCount", header: "Packages", sortable: true },
    {
      key: "actions",
      header: "Actions",
      render: (d) => (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => openEdit(d)}
            className="bg-primary/10 hover:bg-primary/20 text-primary dark:bg-primary/15 dark:hover:bg-primary/25 dark:text-primary rounded-lg"
          >
            <SquarePen className="w-4 h-4" />
            <span className="sr-only">Edit</span>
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
          <p className="text-xs text-muted-foreground">
            Manage regional destinations and seasonal windows
          </p>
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
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setEditingId(null);
              form.reset(EMPTY_DEST);
              setSheetOpen(true);
            }}
            className="h-9"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Destination
          </Button>
        }
      />

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="sm:max-w-md overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {editingId ? "Edit Destination" : "Add Destination"}
            </SheetTitle>
            <SheetDescription>
              Configure destination region, best season, and tagline.
            </SheetDescription>
          </SheetHeader>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="mt-6 flex flex-col gap-4"
            >
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Destination Name <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Amalfi & Dolomites, Italy" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="region"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Region <span className="text-destructive">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Europe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="country"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Country</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Italy" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="bestTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Best Time <span className="text-destructive">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. May – October" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="packageCount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Package Count</FormLabel>
                      <FormControl>
                        <Input type="number" min={0} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="featured"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border border-border p-3">
                    <div className="space-y-0.5">
                      <FormLabel className="text-sm font-medium">
                        Feature on Home Page
                      </FormLabel>
                      <p className="text-xs text-muted-foreground">
                        Show in the Popular Destinations showcase
                      </p>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="image"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Destination Image</FormLabel>
                    <FormControl>
                      <ImageUpload
                        value={field.value}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="tagline"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Tagline <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Short editorial description" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSheetOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={create.isPending || update.isPending}
                >
                  {editingId ? "Save Changes" : "Create Destination"}
                </Button>
              </div>
            </form>
          </Form>
        </SheetContent>
      </Sheet>
    </div>
  );
}

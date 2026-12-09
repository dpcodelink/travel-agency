"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Plus, Eye, SquarePen, Trash2 } from "lucide-react";
import apiClient from "@/lib/apiClient";
import { TEMPLATE_CONFIG } from "@/config/template.config";
import { formatPrice, SUPPORTED_CURRENCIES } from "@/lib/currency";
import {
  useAdminPackagesQuery,
  usePackageAdminMutations,
} from "@/hooks/useTravelQueries";
import { useUrlPagination } from "@/hooks/use-url-pagination";
import type { AdminPackageItem, PaginatedResponse } from "@/lib/travelApi";
import Table, { type Column } from "@/components/common/Table";
import { Toolbar, ToolbarHeading, ToolbarTitle } from "@/components/common/toolbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

const packageSchema = z.object({
  title: z.string().trim().min(1, "Package title is required"),
  country: z.string().trim().min(1, "Country is required"),
  region: z.string().trim().min(1, "Region is required"),
  duration: z.string().trim().min(1, "Duration is required"),
  days: z
    .string()
    .trim()
    .min(1, "Days is required")
    .refine(
      (v) => Number.isInteger(Number(v)) && Number(v) >= 1,
      "Days must be a whole number of at least 1",
    ),
  currency: z.string().trim().min(1, "Currency is required"),
  price: z
    .string()
    .trim()
    .min(1, "Price is required")
    .refine(
      (v) => !Number.isNaN(Number(v)) && Number(v) >= 0,
      "Price must be a valid non-negative number",
    ),
  category: z.string().trim(),
  pace: z.enum(["Relaxed", "Balanced", "Active"]),
  image: z.string().trim(),
  summary: z.string().trim().min(1, "Summary is required"),
});

type PackageFormValues = z.infer<typeof packageSchema>;

const EMPTY_FORM: PackageFormValues = {
  title: "",
  region: "Europe",
  country: "",
  duration: "6 Days / 5 Nights",
  days: "6",
  price: "2450",
  currency: "USD",
  category: "Coastal",
  pace: "Balanced",
  image: "/images/amalfi-coast.jpg",
  summary: "",
};

export function PackagesClient({
  initialPackages,
  initialPage = 1,
  initialLimit = 10,
}: {
  initialPackages?: PaginatedResponse<AdminPackageItem>;
  initialPage?: number;
  initialLimit?: number;
}) {
  const { page, limit, handlePageChange, handleLimitChange } = useUrlPagination(
    initialPage,
    initialLimit,
  );
  const [search, setSearch] = useState("");
  const isInitialQuery = page === initialPage && limit === initialLimit && !search;

  const { data, isLoading, isFetching } = useAdminPackagesQuery({
    page,
    limit,
    search,
    initialData: initialPackages,
    isInitialQuery,
  });
  const packages = data?.data || [];
  const totalItems = data?.pagination?.totalItems ?? packages.length;
  const { create, update, toggleStatus, remove } = usePackageAdminMutations();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [defaultCurrency, setDefaultCurrency] = useState("USD");

  const form = useForm<PackageFormValues>({
    resolver: zodResolver(packageSchema),
    defaultValues: EMPTY_FORM,
  });

  useEffect(() => {
    const rawBase = (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
    ).replace(/\/+$/, "");
    const authBase = rawBase.replace(
      new RegExp(`${TEMPLATE_CONFIG.apiPrefix}$`),
      "",
    );
    apiClient
      .get<{ user?: { currency?: string } }>(`${authBase}/auth/profile`)
      .then((res) => {
        const cur = res.data?.user?.currency;
        if (cur) setDefaultCurrency(cur);
      })
      .catch(() => {});
  }, []);

  const openCreate = () => {
    setEditingId(null);
    form.reset({ ...EMPTY_FORM, currency: defaultCurrency });
    setSheetOpen(true);
  };

  const openEdit = (pkg: AdminPackageItem) => {
    setEditingId(pkg._id);
    form.reset({
      title: pkg.title,
      region: pkg.region,
      country: pkg.country,
      duration: pkg.duration,
      days: String(pkg.days),
      price: String(pkg.price),
      currency: pkg.currency || defaultCurrency,
      category: pkg.category || "Coastal",
      pace: pkg.pace,
      image: pkg.image || "/images/amalfi-coast.jpg",
      summary: pkg.summary,
    });
    setSheetOpen(true);
  };

  const onSubmit = async (values: PackageFormValues) => {
    const payload = {
      ...values,
      days: Number(values.days),
      price: Number(values.price),
    };
    try {
      if (editingId) {
        await update.mutateAsync({ id: editingId, payload });
        toast.success("Package updated.");
      } else {
        await create.mutateAsync(payload);
        toast.success("Package created.");
      }
      setSheetOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Operation failed.");
    }
  };

  const columns: Column<AdminPackageItem>[] = [
    {
      key: "title",
      header: "Package",
      sortable: true,
      render: (pkg) => (
        <div>
          <p className="text-[13px] font-medium text-slate-900 dark:text-zinc-100">
            {pkg.title}
          </p>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            {pkg.country} · {pkg.region}
          </p>
        </div>
      ),
    },
    {
      key: "duration",
      header: "Duration",
      sortable: true,
    },
    {
      key: "category",
      header: "Category",
      sortable: true,
      render: (pkg) => <Badge variant="secondary">{pkg.category}</Badge>,
    },
    {
      key: "price",
      header: "Price",
      sortable: true,
      render: (pkg) => (
        <span className="font-mono text-[13px] font-medium">
          {formatPrice(pkg.price, pkg.currency)}
        </span>
      ),
    },
    {
      key: "isAvailable",
      header: "Available",
      render: (pkg) => (
        <Switch
          checked={pkg.isAvailable !== false}
          onCheckedChange={async (checked) => {
            try {
              await toggleStatus.mutateAsync({
                id: pkg._id,
                payload: { isAvailable: checked },
              });
              toast.success("Availability updated.");
            } catch (err) {
              toast.error(
                err instanceof Error ? err.message : "Update failed.",
              );
            }
          }}
        />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (pkg) => (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/50 dark:text-emerald-400 rounded-lg"
            asChild
          >
            <Link href={`/packages/${pkg.slug}`}>
              <Eye className="w-4 h-4" />
              <span className="sr-only">View</span>
            </Link>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => openEdit(pkg)}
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
                await remove.mutateAsync(pkg._id);
                toast.success("Package deleted.");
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
          <ToolbarTitle>Packages</ToolbarTitle>
          <p className="text-xs text-muted-foreground">
            Create, edit, and manage travel itineraries
          </p>
        </ToolbarHeading>
      </Toolbar>

      <Table
        columns={columns}
        data={packages}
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
        searchPlaceholder="Search packages..."
        headerActions={
          <Button
            type="button"
            onClick={openCreate}
            size="sm"
            className="h-9"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Package
          </Button>
        }
      />

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {editingId ? "Edit Travel Package" : "Add Travel Package"}
            </SheetTitle>
            <SheetDescription>
              Configure itinerary details, pricing, and availability.
            </SheetDescription>
          </SheetHeader>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="mt-6 flex flex-col gap-4"
            >
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Package Title <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Amalfi Coast & Capri Odyssey" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="country"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Country <span className="text-destructive">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Italy" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="region"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Region <span className="text-destructive">*</span>
                      </FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Europe">Europe</SelectItem>
                          <SelectItem value="Asia">Asia</SelectItem>
                          <SelectItem value="Americas">Americas</SelectItem>
                          <SelectItem value="Africa">Africa</SelectItem>
                          <SelectItem value="Oceania">Oceania</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="duration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Duration <span className="text-destructive">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. 6 Days / 5 Nights" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="days"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Days <span className="text-destructive">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input type="number" min={1} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="currency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Currency <span className="text-destructive">*</span>
                      </FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {SUPPORTED_CURRENCIES.map((c) => (
                            <SelectItem key={c.code} value={c.code}>
                              {c.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Price <span className="text-destructive">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input type="number" min={0} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Coastal" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="pace"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Pace <span className="text-destructive">*</span>
                      </FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Relaxed">Relaxed</SelectItem>
                          <SelectItem value="Balanced">Balanced</SelectItem>
                          <SelectItem value="Active">Active</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="image"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Image URL</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="summary"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Summary <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Textarea rows={3} {...field} />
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
                  {editingId ? "Save Changes" : "Create Package"}
                </Button>
              </div>
            </form>
          </Form>
        </SheetContent>
      </Sheet>
    </div>
  );
}

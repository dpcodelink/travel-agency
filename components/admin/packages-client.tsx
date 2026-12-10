"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import * as z from "zod";
import { useFieldArray, useForm } from "react-hook-form";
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
import { ImageUpload } from "@/components/common/ImageUpload";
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

const itineraryDaySchema = z.object({
  day: z.string().trim().min(1, "Day label is required"),
  title: z.string().trim().min(1, "Chapter title is required"),
  description: z.string().trim().min(1, "Description is required"),
  image: z.string().trim(),
});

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
  originalPrice: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || (!Number.isNaN(Number(v)) && Number(v) >= 0),
      "Original price must be a valid non-negative number",
    ),
  category: z.string().trim(),
  pace: z.enum(["Relaxed", "Balanced", "Active"]),
  hotelTier: z.string().trim(),
  season: z.string().trim(),
  groupSize: z.string().trim(),
  badge: z.string().trim(),
  rating: z.string().trim(),
  reviewsCount: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || (Number.isInteger(Number(v)) && Number(v) >= 0),
      "Reviews count must be a whole non-negative number",
    ),
  featured: z.boolean(),
  image: z.string().trim(),
  summary: z.string().trim().min(1, "Summary is required"),
  highlightsText: z.string(),
  inclusionsText: z.string(),
  exclusionsText: z.string(),
  itinerary: z.array(itineraryDaySchema),
});

type PackageFormValues = z.infer<typeof packageSchema>;

function splitLines(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.replace(/^[-•]\s*/, "").trim())
    .filter(Boolean);
}

const EMPTY_FORM: PackageFormValues = {
  title: "",
  region: "Europe",
  country: "",
  duration: "6 Days / 5 Nights",
  days: "6",
  price: "2450",
  originalPrice: "",
  currency: "USD",
  category: "Coastal",
  pace: "Balanced",
  hotelTier: "4★ Boutique",
  season: "May – October",
  groupSize: "2–8 Guests",
  badge: "",
  rating: "4.9",
  reviewsCount: "0",
  featured: false,
  image: "",
  summary: "",
  highlightsText: "",
  inclusionsText: "",
  exclusionsText: "",
  itinerary: [],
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

  const {
    fields: itineraryFields,
    append: appendItinerary,
    remove: removeItinerary,
  } = useFieldArray({
    control: form.control,
    name: "itinerary",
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
      originalPrice:
        typeof pkg.originalPrice === "number" ? String(pkg.originalPrice) : "",
      currency: pkg.currency || defaultCurrency,
      category: pkg.category || "Coastal",
      pace: pkg.pace,
      hotelTier: pkg.hotelTier || "4★ Boutique",
      season: pkg.season || "Year-Round",
      groupSize: pkg.groupSize || "2–8 Guests",
      badge: pkg.badge || "",
      rating: pkg.rating || "4.9",
      reviewsCount:
        typeof pkg.reviewsCount === "number" ? String(pkg.reviewsCount) : "0",
      featured: Boolean(pkg.featured),
      image: pkg.image || "",
      summary: pkg.summary,
      highlightsText: (pkg.highlights || []).join("\n"),
      inclusionsText: (pkg.inclusions || []).join("\n"),
      exclusionsText: (pkg.exclusions || []).join("\n"),
      itinerary: (pkg.itinerary || []).map((item) => ({
        day: item.day || "",
        title: item.title || "",
        description: item.description || "",
        image: item.image || "",
      })),
    });
    setSheetOpen(true);
  };

  const onSubmit = async (values: PackageFormValues) => {
    const payload = {
      title: values.title,
      country: values.country,
      region: values.region,
      duration: values.duration,
      days: Number(values.days),
      currency: values.currency,
      price: Number(values.price),
      originalPrice:
        values.originalPrice === "" ? null : Number(values.originalPrice),
      category: values.category,
      pace: values.pace,
      hotelTier: values.hotelTier,
      season: values.season,
      groupSize: values.groupSize,
      badge: values.badge,
      rating: values.rating || "4.9",
      reviewsCount: Number(values.reviewsCount || 0),
      featured: values.featured,
      image: values.image,
      summary: values.summary,
      highlights: splitLines(values.highlightsText),
      inclusions: splitLines(values.inclusionsText),
      exclusions: splitLines(values.exclusionsText),
      itinerary: values.itinerary,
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
            {pkg.featured ? " · Featured" : ""}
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
        <SheetContent className="sm:max-w-2xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {editingId ? "Edit Travel Package" : "Add Travel Package"}
            </SheetTitle>
            <SheetDescription>
              Configure itinerary details, pricing, accommodation, and route chapters shown on the public website.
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
                  name="originalPrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Original Price (Optional)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={0}
                          placeholder="For seasonal deals"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="badge"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Card Badge</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Early Bird, Featured" {...field} />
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
                        <Input placeholder="e.g. Coastal, Alpine, Cultural" {...field} />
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
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="hotelTier"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Accommodation Tier</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. 5★ Heritage Hotels" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="season"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Best Season</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. May – October" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <FormField
                  control={form.control}
                  name="groupSize"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Group Size</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. 2–8 Guests" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="rating"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Rating</FormLabel>
                      <FormControl>
                        <Input placeholder="4.9" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="reviewsCount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reviews</FormLabel>
                      <FormControl>
                        <Input type="number" min={0} placeholder="0" {...field} />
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
                        Prioritize this package in the Featured Journeys showcase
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
                    <FormLabel>Package Cover Image</FormLabel>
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
              <FormField
                control={form.control}
                name="highlightsText"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Trip Highlights (one per line)</FormLabel>
                    <FormControl>
                      <Textarea
                        rows={3}
                        placeholder={"Private boat charter to Capri\nSunset tasting at Ravello"}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="inclusionsText"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Included in Package (one per line)</FormLabel>
                      <FormControl>
                        <Textarea
                          rows={4}
                          placeholder={"5 nights boutique stays\nDaily breakfast\nPrivate airport transfers"}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="exclusionsText"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Excluded (one per line)</FormLabel>
                      <FormControl>
                        <Textarea
                          rows={4}
                          placeholder={"International flights\nTravel insurance"}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="space-y-3 rounded-lg border border-border p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">
                      Route Chapters / Day Itinerary
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Displayed sequentially on the public package detail page
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      appendItinerary({
                        day: `Day ${itineraryFields.length + 1}`,
                        title: "",
                        description: "",
                        image: "",
                      })
                    }
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    Add Day
                  </Button>
                </div>
                {itineraryFields.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-2">
                    No itinerary chapters added yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {itineraryFields.map((chapter, index) => (
                      <div
                        key={chapter.id}
                        className="space-y-2.5 rounded-md border border-border/80 bg-muted/20 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-mono uppercase text-muted-foreground">
                            Chapter {index + 1}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-red-600 hover:text-red-700"
                            onClick={() => removeItinerary(index)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span className="sr-only">Remove chapter</span>
                          </Button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <FormField
                            control={form.control}
                            name={`itinerary.${index}.day`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-xs">Day</FormLabel>
                                <FormControl>
                                  <Input placeholder="Day 01" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`itinerary.${index}.title`}
                            render={({ field }) => (
                              <FormItem className="sm:col-span-2">
                                <FormLabel className="text-xs">Title</FormLabel>
                                <FormControl>
                                  <Input placeholder="Arrival in Positano" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <FormField
                          control={form.control}
                          name={`itinerary.${index}.description`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs">Description</FormLabel>
                              <FormControl>
                                <Textarea
                                  rows={2}
                                  placeholder="Private coastal transfer and check-in..."
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`itinerary.${index}.image`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs">
                                Chapter Photo (Optional)
                              </FormLabel>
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
                      </div>
                    ))}
                  </div>
                )}
              </div>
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

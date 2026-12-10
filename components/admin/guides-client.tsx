"use client";

import { useState } from "react";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Plus, SquarePen, Trash2 } from "lucide-react";
import {
  useAdminGuidesQuery,
  useGuideAdminMutations,
} from "@/hooks/useTravelQueries";
import { useUrlPagination } from "@/hooks/use-url-pagination";
import type { AdminGuideItem, PaginatedResponse } from "@/lib/travelApi";
import Table, { type Column } from "@/components/common/Table";
import { ImageUpload } from "@/components/common/ImageUpload";
import { Toolbar, ToolbarHeading, ToolbarTitle } from "@/components/common/toolbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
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
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

const guideSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  category: z.string().trim(),
  readTime: z.string().trim(),
  date: z.string().trim(),
  author: z.string().trim(),
  image: z.string().trim(),
  excerpt: z.string().trim().min(1, "Excerpt is required"),
  content: z.string().trim(),
  featured: z.boolean(),
});

type GuideFormValues = z.infer<typeof guideSchema>;

const EMPTY_GUIDE: GuideFormValues = {
  title: "",
  category: "Coastal",
  readTime: "5 min read",
  date: "May 2027",
  author: "Editorial Team",
  image: "",
  excerpt: "",
  content: "",
  featured: false,
};

export function GuidesClient({
  initialGuides,
  initialPage = 1,
  initialLimit = 10,
}: {
  initialGuides?: PaginatedResponse<AdminGuideItem>;
  initialPage?: number;
  initialLimit?: number;
}) {
  const { page, limit, handlePageChange, handleLimitChange } = useUrlPagination(
    initialPage,
    initialLimit,
  );
  const [search, setSearch] = useState("");
  const isInitialQuery = page === initialPage && limit === initialLimit && !search;

  const { data, isLoading, isFetching } = useAdminGuidesQuery({
    page,
    limit,
    search,
    initialData: initialGuides,
    isInitialQuery,
  });
  const guides = data?.data || [];
  const totalItems = data?.pagination?.totalItems ?? guides.length;
  const { create, update, remove } = useGuideAdminMutations();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const form = useForm<GuideFormValues>({
    resolver: zodResolver(guideSchema),
    defaultValues: EMPTY_GUIDE,
  });

  const openEdit = (g: AdminGuideItem) => {
    setEditingId(g._id);
    form.reset({
      title: g.title,
      category: g.category || "Coastal",
      readTime: g.readTime || "5 min read",
      date: g.date || "May 2027",
      author: g.author || "Editorial Team",
      image: g.image || "",
      excerpt: g.excerpt,
      content: g.content || "",
      featured: Boolean(g.featured),
    });
    setSheetOpen(true);
  };

  const onSubmit = async (values: GuideFormValues) => {
    try {
      if (editingId) {
        await update.mutateAsync({ id: editingId, payload: values });
        toast.success("Guide updated.");
      } else {
        await create.mutateAsync(values);
        toast.success("Guide created.");
      }
      setSheetOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Operation failed.");
    }
  };

  const columns: Column<AdminGuideItem>[] = [
    {
      key: "title",
      header: "Guide",
      sortable: true,
      render: (g) => (
        <div>
          <p className="text-[13px] font-medium text-slate-900 dark:text-zinc-100">
            {g.title}
          </p>
          <p className="text-xs text-slate-500 dark:text-zinc-400 line-clamp-1">
            {g.excerpt}
          </p>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      sortable: true,
      render: (g) => <Badge variant="secondary">{g.category}</Badge>,
    },
    { key: "readTime", header: "Read Time", sortable: true },
    { key: "date", header: "Published", sortable: true },
    {
      key: "actions",
      header: "Actions",
      render: (g) => (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => openEdit(g)}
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
                await remove.mutateAsync(g._id);
                toast.success("Guide deleted.");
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
          <ToolbarTitle>Travel Guides</ToolbarTitle>
          <p className="text-xs text-muted-foreground">
            Publish editorial travel guides and packing checklists
          </p>
        </ToolbarHeading>
      </Toolbar>

      <Table
        columns={columns}
        data={guides}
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
        searchPlaceholder="Search guides..."
        headerActions={
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setEditingId(null);
              form.reset(EMPTY_GUIDE);
              setSheetOpen(true);
            }}
            className="h-9"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Guide
          </Button>
        }
      />

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="sm:max-w-md overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {editingId ? "Edit Travel Guide" : "Add Travel Guide"}
            </SheetTitle>
            <SheetDescription>
              Edit editorial article metadata and excerpt.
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
                      Title <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Slow Travel Along the Amalfi Coast" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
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
                  name="readTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Read Time</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. 5 min read" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Published Date</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. May 2027" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="author"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Author</FormLabel>
                      <FormControl>
                        <Input placeholder="Editorial Team" {...field} />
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
                        Featured Lead Guide
                      </FormLabel>
                      <p className="text-xs text-muted-foreground">
                        Highlight as the lead dispatch on the Travel Guides page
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
                    <FormLabel>Cover Image</FormLabel>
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
                name="excerpt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Excerpt <span className="text-destructive">*</span>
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
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Article Content (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        rows={5}
                        placeholder="Full travel guide notes, packing checklist, or editorial dispatch..."
                        {...field}
                      />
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
                  {editingId ? "Save Changes" : "Create Guide"}
                </Button>
              </div>
            </form>
          </Form>
        </SheetContent>
      </Sheet>
    </div>
  );
}

"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, SquarePen, Trash2 } from "lucide-react";
import {
  useAdminGuidesQuery,
  useGuideAdminMutations,
} from "@/hooks/useTravelQueries";
import type { AdminGuideItem } from "@/lib/travelApi";
import Table, { type Column } from "@/components/common/Table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

const EMPTY_GUIDE = {
  title: "",
  category: "Coastal",
  readTime: "5 min read",
  date: "May 2027",
  image: "/images/amalfi-coast.jpg",
  excerpt: "",
};

export default function AdminGuidesPage() {
  const { data: guides = [], isLoading } = useAdminGuidesQuery();
  const { create, update, remove } = useGuideAdminMutations();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_GUIDE);

  const openEdit = (g: AdminGuideItem) => {
    setEditingId(g._id);
    setForm({
      title: g.title,
      category: g.category,
      readTime: g.readTime,
      date: g.date,
      image: g.image || "/images/amalfi-coast.jpg",
      excerpt: g.excerpt,
    });
    setSheetOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await update.mutateAsync({ id: editingId, payload: form });
        toast.success("Guide updated.");
      } else {
        await create.mutateAsync(form);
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
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-zinc-100">
          Travel Guides
        </h1>
        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
          Publish editorial travel guides and packing checklists
        </p>
      </div>

      <Table
        columns={columns}
        data={guides}
        isLoading={isLoading}
        searchPlaceholder="Search guides..."
        headerActions={
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setEditingId(null);
              setForm(EMPTY_GUIDE);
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
          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label>Title</Label>
              <Input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>Category</Label>
                <Input
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Read Time</Label>
                <Input
                  value={form.readTime}
                  onChange={(e) =>
                    setForm({ ...form, readTime: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Excerpt</Label>
              <Textarea
                required
                rows={3}
                value={form.excerpt}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSheetOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">
                {editingId ? "Save Changes" : "Create Guide"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}

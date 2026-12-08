"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, SquarePen, Trash2 } from "lucide-react";
import {
  useAdminDestinationsQuery,
  useDestinationAdminMutations,
} from "@/hooks/useTravelQueries";
import type { AdminDestinationItem } from "@/lib/travelApi";
import Table, { type Column } from "@/components/common/Table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

const EMPTY_DEST = {
  name: "",
  region: "Europe",
  country: "",
  bestTime: "May – October",
  packageCount: "1",
  image: "/images/amalfi-coast.jpg",
  tagline: "",
};

export default function AdminDestinationsPage() {
  const { data: destinations = [], isLoading } = useAdminDestinationsQuery();
  const { create, update, remove } = useDestinationAdminMutations();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_DEST);

  const openEdit = (d: AdminDestinationItem) => {
    setEditingId(d._id);
    setForm({
      name: d.name,
      region: d.region,
      country: d.country || "",
      bestTime: d.bestTime,
      packageCount: String(d.packageCount ?? 0),
      image: d.image || "/images/amalfi-coast.jpg",
      tagline: d.tagline,
    });
    setSheetOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...form, packageCount: Number(form.packageCount) };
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
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-zinc-100">
          Destinations
        </h1>
        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
          Manage regional destinations and seasonal windows
        </p>
      </div>

      <Table
        columns={columns}
        data={destinations}
        isLoading={isLoading}
        searchPlaceholder="Search destinations..."
        headerActions={
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setEditingId(null);
              setForm(EMPTY_DEST);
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
          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label>Destination Name</Label>
              <Input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>Region</Label>
                <Input
                  required
                  value={form.region}
                  onChange={(e) => setForm({ ...form, region: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Package Count</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.packageCount}
                  onChange={(e) =>
                    setForm({ ...form, packageCount: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Best Time</Label>
              <Input
                required
                value={form.bestTime}
                onChange={(e) => setForm({ ...form, bestTime: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Tagline</Label>
              <Input
                required
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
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
                {editingId ? "Save Changes" : "Create Destination"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Plus, Eye, SquarePen, Trash2 } from "lucide-react";
import {
  useAdminPackagesQuery,
  usePackageAdminMutations,
} from "@/hooks/useTravelQueries";
import type { AdminPackageItem } from "@/lib/travelApi";
import Table, { type Column } from "@/components/common/Table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

const EMPTY_FORM = {
  title: "",
  region: "Europe",
  country: "",
  duration: "6 Days / 5 Nights",
  days: "6",
  price: "2450",
  category: "Coastal",
  pace: "Balanced" as "Relaxed" | "Balanced" | "Active",
  image: "/images/amalfi-coast.jpg",
  summary: "",
};

export default function AdminPackagesPage() {
  const { data: packages = [], isLoading } = useAdminPackagesQuery();
  const { create, update, toggleStatus, remove } = usePackageAdminMutations();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setSheetOpen(true);
  };

  const openEdit = (pkg: AdminPackageItem) => {
    setEditingId(pkg._id);
    setForm({
      title: pkg.title,
      region: pkg.region,
      country: pkg.country,
      duration: pkg.duration,
      days: String(pkg.days),
      price: String(pkg.price),
      category: pkg.category,
      pace: pkg.pace,
      image: pkg.image || "/images/amalfi-coast.jpg",
      summary: pkg.summary,
    });
    setSheetOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      days: Number(form.days),
      price: Number(form.price),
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
          ${pkg.price.toLocaleString()}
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
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-zinc-100">
            Packages
          </h1>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
            Create, edit, and manage travel itineraries
          </p>
        </div>
      </div>

      <Table
        columns={columns}
        data={packages}
        isLoading={isLoading}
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
          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label>Package Title</Label>
              <Input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>Country</Label>
                <Input
                  required
                  value={form.country}
                  onChange={(e) =>
                    setForm({ ...form, country: e.target.value })
                  }
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Region</Label>
                <Select
                  value={form.region}
                  onValueChange={(val) => setForm({ ...form, region: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Europe">Europe</SelectItem>
                    <SelectItem value="Asia">Asia</SelectItem>
                    <SelectItem value="Americas">Americas</SelectItem>
                    <SelectItem value="Africa">Africa</SelectItem>
                    <SelectItem value="Oceania">Oceania</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>Duration</Label>
                <Input
                  required
                  value={form.duration}
                  onChange={(e) =>
                    setForm({ ...form, duration: e.target.value })
                  }
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Days</Label>
                <Input
                  required
                  type="number"
                  min={1}
                  value={form.days}
                  onChange={(e) => setForm({ ...form, days: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Price (USD)</Label>
                <Input
                  required
                  type="number"
                  min={0}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </div>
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
                <Label>Pace</Label>
                <Select
                  value={form.pace}
                  onValueChange={(val) =>
                    setForm({
                      ...form,
                      pace: val as "Relaxed" | "Balanced" | "Active",
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Relaxed">Relaxed</SelectItem>
                    <SelectItem value="Balanced">Balanced</SelectItem>
                    <SelectItem value="Active">Active</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Image URL</Label>
              <Input
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Summary</Label>
              <Textarea
                required
                rows={3}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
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
              <Button
                type="submit"
                disabled={create.isPending || update.isPending}
              >
                {editingId ? "Save Changes" : "Create Package"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}

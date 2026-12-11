
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  MapPin,
  Clock3,
  Users,
  Star,
  Compass,
  Check,
  X,
  Pencil,
  Globe,
  Tag,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Breadcrumb } from "@/components/common/breadcrumb";
import {
  Toolbar,
  ToolbarHeading,
  ToolbarTitle,
} from "@/components/common/toolbar";

import { fetchAdminPackageById } from "@/lib/travelApi";
import { formatPrice } from "@/lib/currency";
import { Container } from "@/components/common/Container";

export default async function AdminPackageDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pkg = await fetchAdminPackageById(id);

  if (!pkg) redirect("/admin/packages");

  const available = pkg.isAvailable !== false;

  const stats = [
    {
      label: "Duration",
      value: pkg.duration || "—",
      icon: Clock3,
    },
    {
      label: "Trip Type",
      value: pkg.tripType || "—",
      icon: Compass,
    },
    {
      label: "Group Size",
      value: pkg.groupSize || "—",
      icon: Users,
    },
    {
      label: "Rating",
      value: pkg.rating ? `${pkg.rating} / 5` : "—",
      icon: Star,
    },
  ];

  const details = [
    ["Destination", pkg.destination?.name || "—"],
    [
      "Location",
      [pkg.destination?.name, pkg.country, pkg.region]
        .filter(Boolean)
        .join(", ") || "—",
    ],
    ["Category", pkg.category || "—"],
    ["Travel Pace", pkg.pace || "—"],
    ["Accommodation", pkg.hotelTier || "—"],
    ["Best Season", pkg.season || "—"],
    ["Total Days", String(pkg.days ?? "—")],
    ["Price Unit", pkg.priceUnit || "per person"],
  ];

  return (
    <Container >

      {/* Page Header */}
      <Toolbar>
        <ToolbarHeading>
          <ToolbarTitle>Package Details</ToolbarTitle>
          <Breadcrumb />
        </ToolbarHeading>
      </Toolbar>
      <div className="w-full space-y-5 pb-8">

        {/* Main Package Hero */}
        <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-[42%_58%]">

            {/* Cover Image */}
            <div className="relative min-h-[230px] lg:min-h-[320px] bg-muted">
              {pkg.image ? (
                <Image
                  src={pkg.image}
                  alt={pkg.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center">
                  <Globe className="size-12 text-muted-foreground/40" />
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent lg:hidden" />
            </div>

            {/* Package Information */}
            <div className="flex flex-col justify-between p-5 sm:p-7 lg:p-8 gap-6">

              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  {pkg.badge && (
                    <Badge variant="secondary">{pkg.badge}</Badge>
                  )}

                  {pkg.featured && (
                    <Badge className="bg-amber-500 text-black hover:bg-amber-500">
                      Featured
                    </Badge>
                  )}

                  <Badge
                    variant="outline"
                    className={
                      available
                        ? "text-green-700 border-green-200 bg-green-50 dark:text-green-400 dark:border-green-900 dark:bg-green-950"
                        : "text-muted-foreground"
                    }
                  >
                    {available ? "Available" : "Unavailable"}
                  </Badge>
                </div>

                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                    {pkg.title}
                  </h1>

                  <p className="flex items-center gap-1.5 text-sm text-muted-foreground mt-3">
                    <MapPin className="size-4 text-primary" />
                    {[pkg.destination?.name, pkg.country]
                      .filter(Boolean)
                      .join(", ") || "Destination not specified"}
                  </p>
                </div>

                {pkg.summary && (
                  <p className="text-sm text-muted-foreground leading-6 line-clamp-3">
                    {pkg.summary}
                  </p>
                )}
              </div>

              <div className="space-y-4">
                <div className="border-t pt-5">
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Package Price
                      </p>

                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="text-2xl font-bold">
                          {formatPrice(pkg.price, pkg.currency)}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          / {pkg.priceUnit || "per person"}
                        </span>
                      </div>

                      {pkg.originalPrice != null &&
                        pkg.originalPrice > 0 && (
                          <p className="text-xs text-muted-foreground line-through mt-1">
                            {formatPrice(pkg.originalPrice, pkg.currency)}
                          </p>
                        )}
                    </div>

                    <div className="text-right">
                      <p className="text-lg font-semibold">
                        {pkg.reviewsCount || 0}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Customer Reviews
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button size="sm" asChild>
                    <Link href={`/admin/packages/${pkg._id}/edit`}>
                      <Pencil className="size-4 mr-2" />
                      Edit Package
                    </Link>
                  </Button>

                  <Button size="sm" variant="outline" asChild>
                    <Link
                      href={`/packages/${pkg.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Preview Website
                      <ArrowUpRight className="size-4 ml-2" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Overview */}
        <section className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y sm:divide-y-0 rounded-xl border bg-card overflow-hidden">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="flex items-center gap-3 p-4 sm:p-5"
              >
                <div className="size-10 shrink-0 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <Icon className="size-5" />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">
                    {stat.label}
                  </p>
                  <p className="font-semibold text-sm mt-1 truncate">
                    {stat.value}
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.8fr)_minmax(280px,1fr)] gap-6 items-start">

          {/* Left Column */}
          <main className="min-w-0 space-y-6">

            {/* About */}
            {pkg.summary && (
              <section className="space-y-3">
                <h2 className="text-lg font-semibold">
                  About This Package
                </h2>

                <p className="text-sm text-muted-foreground leading-7 whitespace-pre-line">
                  {pkg.summary}
                </p>
              </section>
            )}

            {/* Highlights */}
            {pkg.highlights?.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">
                    Package Highlights
                  </h2>
                  <Badge variant="secondary">
                    {pkg.highlights.length} Highlights
                  </Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                  {pkg.highlights.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 text-sm"
                    >
                      <div className="size-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <Check className="size-3.5 text-primary" />
                      </div>
                      <span className="pt-0.5">{item}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Itinerary */}
            {pkg.itinerary?.length > 0 && (
              <section className="rounded-xl border bg-card p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div>
                    <h2 className="text-lg font-semibold">
                      Travel Itinerary
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1">
                      Day-by-day travel schedule and activities.
                    </p>
                  </div>

                  <Badge variant="secondary">
                    {pkg.itinerary.length} Days
                  </Badge>
                </div>

                <div className="divide-y">
                  {pkg.itinerary.map((day, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-4 py-4 first:pt-0 last:pb-0"
                    >
                      {/* Thumbnail */}
                      <div className="relative w-24 sm:w-32 aspect-[4/3] shrink-0 overflow-hidden rounded-lg bg-muted">
                        {day.image ? (
                          <Image
                            src={day.image}
                            alt={day.title || `Day ${index + 1}`}
                            fill
                            sizes="(max-width: 640px) 96px, 128px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center">
                            <Compass className="size-6 text-muted-foreground/40" />
                          </div>
                        )}
                      </div>

                      {/* Description */}
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            Day {index + 1}
                          </Badge>

                          {day.day && (
                            <span className="text-xs text-muted-foreground">
                              {day.day}
                            </span>
                          )}
                        </div>

                        <h3 className="font-semibold text-sm">
                          {day.title}
                        </h3>

                        {day.description && (
                          <p className="text-sm text-muted-foreground leading-6 line-clamp-3">
                            {day.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </main>

          {/* Right Sidebar */}
          <aside className="min-w-0 space-y-6">

            {/* Package Details */}
            <section className="rounded-xl border bg-card p-5">
              <div className="flex items-center gap-2 mb-5">
                <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Tag className="size-4 text-primary" />
                </div>

                <h2 className="font-semibold">
                  Package Information
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-5">
                {details.map(([label, value]) => (
                  <div key={label} className="min-w-0">
                    <p className="text-xs text-muted-foreground mb-1">
                      {label}
                    </p>
                    <p className="text-sm font-medium break-words">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Inclusions */}
            {pkg.inclusions?.length > 0 && (
              <section className="rounded-xl border bg-card p-5">
                <div className="flex items-center gap-2 mb-4">
                  <div className="size-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                    <Check className="size-4 text-green-600" />
                  </div>

                  <h2 className="font-semibold">
                    What's Included
                  </h2>
                </div>

                <ul className="space-y-3">
                  {pkg.inclusions.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2.5 text-sm"
                    >
                      <Check className="size-4 shrink-0 text-green-600 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Exclusions */}
            {pkg.exclusions?.length > 0 && (
              <section className="rounded-xl border bg-card p-5">
                <div className="flex items-center gap-2 mb-4">
                  <div className="size-8 rounded-lg bg-destructive/10 flex items-center justify-center">
                    <X className="size-4 text-destructive" />
                  </div>

                  <h2 className="font-semibold">
                    What's Excluded
                  </h2>
                </div>

                <ul className="space-y-3">
                  {pkg.exclusions.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2.5 text-sm"
                    >
                      <X className="size-4 shrink-0 text-destructive mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>

      </div>
    </Container>
  );
}

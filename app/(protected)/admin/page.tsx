import { Suspense } from "react";
import Link from "next/link";
import {
  Compass,
  TrendingUp,
  BookOpen,
  Layers,
  ExternalLink,
} from "lucide-react";
import { fetchAdminDashboard, fetchAdminPackages } from "@/lib/travelApi";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const STATUS_PILL: Record<string, string> = {
  new: "bg-blue-600 text-white",
  contacted: "bg-amber-500 text-white",
  proposal_sent: "bg-purple-600 text-white",
  booked: "bg-emerald-600 text-white",
  closed: "bg-red-600 text-white",
};

const DONUT_COLORS = ["#D9B466", "#B69148", "#E85D2C", "#2A9D8F", "#6366F1"];

export default function TravelAdminPage() {
  return (
    <div className="w-full space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[18px] font-semibold text-foreground">Dashboard</h1>
        <div className="flex items-center gap-2">
          <Link href="/admin/packages">
            <Button size="sm" className="h-8 px-3 text-xs font-semibold">
              Add Package
            </Button>
          </Link>
          <Link href="/admin/editor">
            <Button
              size="sm"
              variant="outline"
              className="h-8 px-3 text-xs font-medium"
            >
              Edit Website
            </Button>
          </Link>
          <Link href="/admin/enquiries">
            <Button
              size="sm"
              variant="outline"
              className="h-8 px-3 text-xs font-medium"
            >
              View Leads
            </Button>
          </Link>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="py-12 text-center text-xs text-muted-foreground">
            Loading dashboard...
          </div>
        }
      >
        <TravelAdminDashboardContent />
      </Suspense>
    </div>
  );
}

async function TravelAdminDashboardContent() {
  const [data, packages] = await Promise.all([
    fetchAdminDashboard(),
    fetchAdminPackages().catch(() => []),
  ]);

  if (!data) {
    return (
      <Card className="border-border shadow-none">
        <CardContent className="p-6 text-xs text-muted-foreground">
          Unable to load admin dashboard metrics. Verify your backend is running
          and you are authenticated for this tenant.
        </CardContent>
      </Card>
    );
  }

  // Category breakdown for donut chart
  const categoryCounts = packages.reduce<Record<string, number>>((acc, p) => {
    const key = p.category || "Curated";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const categories = Object.entries(categoryCounts);
  const totalCategoryCount =
    categories.reduce((sum, [, c]) => sum + c, 0) || data.packages.total || 1;

  // Build SVG donut segments
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let offsetAcc = 0;
  const donutSegments = categories.map(([name, count], idx) => {
    const fraction = count / totalCategoryCount;
    const dashLength = Math.max(0, fraction * circumference - 4);
    const seg = {
      name,
      count,
      color: DONUT_COLORS[idx % DONUT_COLORS.length],
      dasharray: `${dashLength} ${circumference}`,
      dashoffset: -offsetAcc,
    };
    offsetAcc += fraction * circumference;
    return seg;
  });

  // 7-day trend labels
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return {
      key: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      count: 0,
    };
  });
  data.recentEnquiries.forEach((e) => {
    const dayKey = e.createdAt ? e.createdAt.slice(0, 10) : "";
    const match = days.find((d) => d.key === dayKey);
    if (match) match.count += 1;
  });
  const maxTrend = Math.max(4, ...days.map((d) => d.count));
  const chartPoints = days
    .map((d, idx) => {
      const x = 35 + (idx * 525) / 6;
      const y = 175 - (d.count / maxTrend) * 145;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="space-y-5">
      {/* Top 3 KPI Cards (exact 3-card row from screenshot) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-border shadow-none">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Total Packages
              </p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {data.packages.total}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-[#FCEAE4] text-[#E85D2C] flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border shadow-none">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Total Enquiries
              </p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {data.enquiries.total}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-[#FCEAE4] text-[#E85D2C] flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border shadow-none">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Active Guides
              </p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {data.guides.total}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-[#FCEAE4] text-[#E85D2C] flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Middle 2-Column Row: Leads Acquisition Trend + Package Portfolio */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 border-border shadow-none">
          <CardContent className="p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#E85D2C]" />
                <h2 className="text-sm font-semibold text-foreground">
                  Leads Acquisition Trend
                </h2>
              </div>
              <span className="text-xs text-muted-foreground">
                Daily enquiries received over the last 7 days
              </span>
            </div>

            <div className="w-full h-[210px]">
              <svg viewBox="0 0 580 205" className="w-full h-full">
                {[0, 1, 2, 3, 4].map((tick) => {
                  const y = 175 - (tick / 4) * 145;
                  return (
                    <g key={tick}>
                      <line
                        x1="35"
                        y1={y}
                        x2="560"
                        y2={y}
                        stroke="currentColor"
                        className="text-border"
                        strokeDasharray="2 3"
                      />
                      <text
                        x="18"
                        y={y + 4}
                        fontSize="10"
                        fill="currentColor"
                        className="text-muted-foreground"
                      >
                        {tick}
                      </text>
                    </g>
                  );
                })}
                <polyline
                  fill="none"
                  stroke="#E85D2C"
                  strokeWidth="2"
                  points={chartPoints}
                />
                {days.map((d, idx) => {
                  const x = 35 + (idx * 525) / 6;
                  return (
                    <text
                      key={d.key}
                      x={x}
                      y="196"
                      textAnchor="middle"
                      fontSize="10"
                      fill="currentColor"
                      className="text-muted-foreground"
                    >
                      {d.label}
                    </text>
                  );
                })}
              </svg>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border shadow-none">
          <CardContent className="p-5 flex flex-col justify-between h-full gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#E85D2C]" />
                <h2 className="text-sm font-semibold text-foreground">
                  Package Portfolio
                </h2>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Breakdown by package category
              </p>
            </div>

            <div className="flex items-center justify-center my-2">
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                  {donutSegments.map((seg) => (
                    <circle
                      key={seg.name}
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="transparent"
                      stroke={seg.color}
                      strokeWidth="16"
                      strokeDasharray={seg.dasharray}
                      strokeDashoffset={seg.dashoffset}
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-xl font-bold text-foreground">
                    {data.packages.total}
                  </span>
                  <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    PACKAGES
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
              {donutSegments.map((seg) => (
                <div
                  key={seg.name}
                  className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span>
                    {seg.name} ({seg.count})
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Recent Leads */}
      <Card className="border-border shadow-none">
        <CardContent className="p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Recent Leads
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Latest contact inquiries from the website forms.
              </p>
            </div>
            <Link href="/admin/enquiries">
              <Button
                size="sm"
                variant="outline"
                className="h-8 px-3 text-xs gap-1.5"
              >
                <span>View All Leads</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>

          <div className="flex flex-col gap-2.5">
            {data.recentEnquiries.map((enq) => (
              <div
                key={enq._id}
                className="rounded-lg border border-border px-4 py-3 flex items-center justify-between gap-4 hover:bg-muted/30 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[13px] font-semibold text-foreground">
                      {enq.fullName}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold capitalize ${
                        STATUS_PILL[enq.status] || "bg-muted text-foreground"
                      }`}
                    >
                      {enq.status.replace("_", " ")}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                    {enq.packageTitle || enq.destination || enq.type}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground shrink-0">
                  {enq.createdAt
                    ? new Date(enq.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })
                    : ""}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

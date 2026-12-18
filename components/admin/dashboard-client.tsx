"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Compass,
  MapPin,
  BookOpen,
  MessageSquare,
  Plus,
  ArrowRight,
  Globe,
} from "lucide-react";
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Container } from "@/components/common/Container";
import TruncatedText from "@/components/common/TruncatedText";
import {
  Toolbar,
  ToolbarHeading,
  ToolbarTitle,
} from "@/components/common/toolbar";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  TravelDashboardData,
  AdminPackageItem,
  AdminEnquiryItem,
} from "@/lib/travelApi";

const COLORS = [
  "#E85D2C",
  "#10B981",
  "#F59E0B",
  "#6366F1",
  "#EC4899",
  "#06B6D4",
];

interface DashboardClientProps {
  dashboardData: TravelDashboardData | null;
  packages: AdminPackageItem[];
  enquiries: AdminEnquiryItem[];
}

export function DashboardClient({
  dashboardData,
  packages,
  enquiries,
}: DashboardClientProps) {
  const router = useRouter();
  const packagesByStatus = useMemo(() => {
    if (packages.length === 0 && dashboardData) {
      const available = dashboardData.packages.available;
      const unavailable = Math.max(0, dashboardData.packages.total - available);
      return [
        { name: "Available", count: available },
        { name: "Unavailable", count: unavailable },
      ].filter((d) => d.count > 0);
    }
    const available = packages.filter((p) => p.isAvailable).length;
    const unavailable = packages.length - available;
    return [
      { name: "Available", count: available },
      { name: "Unavailable", count: unavailable },
    ].filter((d) => d.count > 0);
  }, [packages, dashboardData]);

  const packagesByCategory = useMemo(() => {
    const counts = packages.reduce<Record<string, number>>((acc, p) => {
      const key = p.category || "Curated";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [packages]);

  const packagesByRegion = useMemo(() => {
    const counts = packages.reduce<Record<string, number>>((acc, p) => {
      const key = p.region || "Global";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [packages]);

  const enquiriesTrend = useMemo(() => {
    const source =
      enquiries.length > 0 ? enquiries : dashboardData?.recentEnquiries || [];
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return {
        key: d.toISOString().slice(0, 10),
        date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        count: 0,
      };
    });
    source.forEach((e) => {
      const dayKey = e.createdAt ? e.createdAt.slice(0, 10) : "";
      const match = days.find((d) => d.key === dayKey);
      if (match) match.count += 1;
    });
    return days;
  }, [enquiries, dashboardData]);

  const newEnquiriesCount = useMemo(() => {
    const source =
      enquiries.length > 0 ? enquiries : dashboardData?.recentEnquiries || [];
    return source.filter((e) => e.status === "new").length;
  }, [enquiries, dashboardData]);

  if (!dashboardData) {
    return (
      <Container>
        <Toolbar>
          <ToolbarHeading>
            <ToolbarTitle>Dashboard Overview</ToolbarTitle>
          </ToolbarHeading>
        </Toolbar>
        <Card className="border-border/50 shadow-sm">
          <CardContent className="p-6 text-sm text-muted-foreground">
            Unable to load admin dashboard metrics. Verify your backend is
            running and you are authenticated for this tenant.
          </CardContent>
        </Card>
      </Container>
    );
  }

  return (
    <Container>
      <Toolbar>
        <ToolbarHeading>
          <ToolbarTitle>Dashboard Overview</ToolbarTitle>
        </ToolbarHeading>
        <div className="flex items-center gap-2">
          <Link href="/admin/packages/new">
            <Button size="sm" variant="outline" className="gap-2">
              <Plus className="h-4 w-4" /> Package
            </Button>
          </Link>
          <Link href="/admin/destinations/new">
            <Button size="sm" variant="outline" className="gap-2">
              <Plus className="h-4 w-4" /> Destination
            </Button>
          </Link>
          <Link href="/admin/editor">
            <Button size="sm" className="gap-2">
              <Globe className="h-4 w-4" /> Edit Website
            </Button>
          </Link>
        </div>
      </Toolbar>

      <div className="w-full mb-10 space-y-6">
        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-[url('/media/images/bg-3.png')] dark:bg-[url('/media/images/bg-3-dark.png')] bg-no-repeat bg-right-top bg-[length:auto_100%] border-border/50 shadow-sm transition-all hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between py-3 space-y-0">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                Total Packages
              </CardTitle>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 dark:bg-primary/20">
                <Compass className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-extrabold text-foreground">
                {dashboardData.packages.total}
              </div>
              <p className="text-sm text-muted-foreground font-medium mt-1">
                <span className="text-primary font-semibold">
                  {dashboardData.packages.available}
                </span>{" "}
                available
              </p>
            </CardContent>
          </Card>

          <Card className="bg-[url('/media/images/bg-3.png')] dark:bg-[url('/media/images/bg-3-dark.png')] bg-no-repeat bg-right-top bg-[length:auto_100%] border-border/50 shadow-sm transition-all hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between py-3 space-y-0">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                Destinations
              </CardTitle>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-900/30">
                <MapPin className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-extrabold text-foreground">
                {dashboardData.destinations.total}
              </div>
              <p className="text-sm text-muted-foreground font-medium mt-1">
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                  {dashboardData.destinations.featured}
                </span>{" "}
                featured
              </p>
            </CardContent>
          </Card>

          <Card className="bg-[url('/media/images/bg-3.png')] dark:bg-[url('/media/images/bg-3-dark.png')] bg-no-repeat bg-right-top bg-[length:auto_100%] border-border/50 shadow-sm transition-all hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between py-3 space-y-0">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                Travel Guides
              </CardTitle>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 dark:bg-violet-900/30">
                <BookOpen className="h-5 w-5 text-violet-600 dark:text-violet-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-extrabold text-foreground">
                {dashboardData.guides.total}
              </div>
              <p className="text-sm text-muted-foreground font-medium mt-1">
                <span className="text-violet-600 dark:text-violet-400 font-semibold">
                  {dashboardData.guides.featured}
                </span>{" "}
                featured
              </p>
            </CardContent>
          </Card>

          <Card className="bg-[url('/media/images/bg-3.png')] dark:bg-[url('/media/images/bg-3-dark.png')] bg-no-repeat bg-[right_center] bg-[length:auto_100%] border-border/50 shadow-sm transition-all hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between py-3 space-y-0">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                Enquiries
              </CardTitle>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 dark:bg-orange-900/30">
                <MessageSquare className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-extrabold text-foreground">
                {dashboardData.enquiries.total}
              </div>
              <p className="text-sm text-muted-foreground font-medium mt-1">
                <span className="text-orange-600 dark:text-orange-400 font-semibold">
                  {newEnquiriesCount}
                </span>{" "}
                new enquiries
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Packages by Status */}
          <Card>
            <CardHeader className="py-4">
              <div className="space-y-1">
                <CardTitle>Packages by Status</CardTitle>
                <CardDescription>
                  Distribution of available and unavailable packages.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[250px]">
                {packagesByStatus.every((d) => d.count === 0) ? (
                  <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
                    No package data yet.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={packagesByStatus} barSize={40}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" />
                      <YAxis allowDecimals={false} />
                      <Tooltip cursor={{ fill: "transparent" }} />
                      <Bar
                        dataKey="count"
                        fill="var(--color-primary, #E85D2C)"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Packages by Category */}
          <Card>
            <CardHeader className="py-4">
              <div className="space-y-1">
                <CardTitle>Packages by Category</CardTitle>
                <CardDescription>
                  Portfolio distribution across travel package categories.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[250px]">
                {packagesByCategory.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
                    No category data yet.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={packagesByCategory}
                        dataKey="count"
                        nameKey="name"
                        cx="50%"
                        cy="46%"
                        innerRadius={52}
                        outerRadius={78}
                        paddingAngle={3}
                      >
                        {packagesByCategory.map((entry, index) => (
                          <Cell
                            key={`cat-${entry.name}-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Packages by Region */}
          <Card>
            <CardHeader className="py-4">
              <div className="space-y-1">
                <CardTitle>Packages by Region</CardTitle>
                <CardDescription>
                  Regional breakdown of curated travel itineraries.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[250px]">
                {packagesByRegion.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
                    No regional data yet.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={packagesByRegion}
                      layout="vertical"
                      barSize={32}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                      <XAxis type="number" allowDecimals={false} />
                      <YAxis dataKey="name" type="category" width={90} />
                      <Tooltip cursor={{ fill: "transparent" }} />
                      <Bar
                        dataKey="count"
                        fill="#10b981"
                        radius={[0, 4, 4, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Enquiries Trend (Last 7 Days) */}
          <Card>
            <CardHeader className="py-4">
              <div className="space-y-1">
                <CardTitle>Enquiries Trend</CardTitle>
                <CardDescription>
                  Daily client enquiries received over the last 7 days.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[250px]">
                {enquiriesTrend.every((d) => d.count === 0) ? (
                  <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
                    No enquiries received in the last 7 days.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={enquiriesTrend}>
                      <defs>
                        <linearGradient id="enquiryFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#E85D2C" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#E85D2C" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="date" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="count"
                        stroke="#E85D2C"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#enquiryFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-sm transition-all hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between py-4">
              <div className="space-y-1">
                <CardTitle className="text-lg font-semibold">
                  Recent Packages
                </CardTitle>
                <CardDescription className="text-xs">
                  Latest travel packages added
                </CardDescription>
              </div>
              <Link href="/admin/packages">
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1 text-muted-foreground hover:text-foreground transition-colors"
                >
                  View All <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-b border-border/50">
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground pl-6">
                      Package
                    </TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">
                      Destination
                    </TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground text-right pr-6">
                      Status
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dashboardData.recentPackages.map((pkg, index) => (
                    <TableRow
                      key={pkg._id || `pkg-${index}`}
                      onClick={() =>
                        pkg._id && router.push(`/admin/packages/${pkg._id}`)
                      }
                      className="group border-b border-border/50 cursor-pointer hover:bg-muted/50 transition-colors"
                    >
                      <TableCell className="py-3 pl-6">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold shrink-0 group-hover:scale-105 transition-transform">
                            {pkg.title
                              ? pkg.title.charAt(0).toUpperCase()
                              : "P"}
                          </div>
                          <TruncatedText
                            text={pkg.title}
                            maxLength={22}
                            className="font-medium text-foreground max-w-[180px]"
                          />
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        <TruncatedText
                          text={pkg.country || pkg.region}
                          maxLength={20}
                          className="max-w-[150px]"
                        />
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <Badge
                          variant={pkg.isAvailable ? "success" : "secondary"}
                          className="capitalize font-medium px-2.5 py-0.5"
                        >
                          {pkg.isAvailable ? "available" : "unavailable"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  {dashboardData.recentPackages.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={3}
                        className="text-center text-muted-foreground py-8 text-sm"
                      >
                        No recent packages
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card className="shadow-sm transition-all hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between py-4">
              <div className="space-y-1">
                <CardTitle className="text-lg font-semibold">
                  Recent Enquiries
                </CardTitle>
                <CardDescription className="text-xs">
                  Latest enquiries received
                </CardDescription>
              </div>
              <Link href="/admin/enquiries">
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1 text-muted-foreground hover:text-foreground transition-colors"
                >
                  View All <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-b border-border/50">
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground pl-6">
                      Name
                    </TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">
                      Phone
                    </TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground text-right pr-6">
                      Status
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dashboardData.recentEnquiries.map((enquiry, index) => (
                    <TableRow
                      key={enquiry._id || `enq-${index}`}
                      onClick={() => router.push("/admin/enquiries")}
                      className="group border-b border-border/50 cursor-pointer hover:bg-muted/50 transition-colors"
                    >
                      <TableCell className="py-3 pl-6">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold shrink-0 group-hover:scale-105 transition-transform">
                            {enquiry.fullName
                              ? enquiry.fullName.charAt(0).toUpperCase()
                              : "E"}
                          </div>
                          <TruncatedText
                            text={enquiry.fullName || "N/A"}
                            maxLength={18}
                            className="font-medium text-foreground max-w-[150px]"
                          />
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm font-mono">
                        {enquiry.whatsapp || "-"}
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <Badge
                          variant={
                            enquiry.status === "booked"
                              ? "success"
                              : enquiry.status === "contacted"
                                ? "warning"
                                : enquiry.status === "proposal_sent"
                                  ? "primary"
                                  : enquiry.status === "closed"
                                    ? "secondary"
                                    : "info"
                          }
                          className="capitalize font-medium px-2.5 py-0.5"
                        >
                          {enquiry.status.replace(/_/g, " ")}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  {dashboardData.recentEnquiries.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={3}
                        className="text-center text-muted-foreground py-8 text-sm"
                      >
                        No recent enquiries
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </Container>
  );
}

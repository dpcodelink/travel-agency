import {
  fetchAdminDashboard,
  fetchAdminPackages,
  fetchAdminEnquiries,
} from "@/lib/travelApi";
import { DashboardClient } from "@/components/admin/dashboard-client";

export default async function TravelAdminPage() {
  const [dashboardData, packagesRes, enquiriesRes] = await Promise.all([
    fetchAdminDashboard(),
    fetchAdminPackages({ page: 1, limit: 100 }).catch(() => ({
      data: [],
      pagination: { totalItems: 0, totalPages: 1, currentPage: 1 },
    })),
    fetchAdminEnquiries({ page: 1, limit: 100 }).catch(() => ({
      data: [],
      pagination: { totalItems: 0, totalPages: 1, currentPage: 1 },
    })),
  ]);

  return (
    <DashboardClient
      dashboardData={dashboardData}
      packages={packagesRes.data}
      enquiries={enquiriesRes.data}
    />
  );
}

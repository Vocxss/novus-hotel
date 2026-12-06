import { Suspense } from "react";
import { AdminPageSkeleton } from "@/components/page-skeletons";
import { AdminDashboardClient } from "@/components/pages/admin-dashboard-client";
import { getLaporanRingkasan, getServerSession } from "@/lib/server-data";

export const dynamic = "force-dynamic";

async function AdminDashboardLoader() {
  const [user, data] = await Promise.all([
    getServerSession(),
    getLaporanRingkasan(),
  ]);
  return <AdminDashboardClient initialUser={user} initialData={data} />;
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <AdminDashboardLoader />
    </Suspense>
  );
}

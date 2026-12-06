import { Suspense } from "react";
import { AdminPageSkeleton } from "@/components/page-skeletons";
import { AdminTamuClient } from "@/components/pages/admin-tamu-client";
import {
  getLaporanRingkasan,
  getServerSession,
  getTamuList,
} from "@/lib/server-data";

export const dynamic = "force-dynamic";

async function AdminTamuLoader() {
  const [user, laporan, rows] = await Promise.all([
    getServerSession(),
    getLaporanRingkasan(),
    getTamuList(),
  ]);
  return (
    <AdminTamuClient
      initialUser={user}
      initialStats={laporan.ringkasan}
      initialRows={rows}
    />
  );
}

export default function AdminTamuPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <AdminTamuLoader />
    </Suspense>
  );
}

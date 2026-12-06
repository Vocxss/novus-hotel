import { Suspense } from "react";
import { AdminPageSkeleton } from "@/components/page-skeletons";
import { AdminReservasiClient } from "@/components/pages/admin-reservasi-client";
import {
  getLaporanRingkasan,
  getReservasiList,
  getServerSession,
} from "@/lib/server-data";

export const dynamic = "force-dynamic";

async function AdminReservasiLoader() {
  const [user, laporan, rows] = await Promise.all([
    getServerSession(),
    getLaporanRingkasan(),
    getReservasiList(),
  ]);
  return (
    <AdminReservasiClient
      initialUser={user}
      initialStats={laporan.ringkasan}
      initialRows={rows}
    />
  );
}

export default function AdminReservasiPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <AdminReservasiLoader />
    </Suspense>
  );
}

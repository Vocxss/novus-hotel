import { Suspense } from "react";
import { AdminPageSkeleton } from "@/components/page-skeletons";
import { AdminPenggunaClient } from "@/components/pages/admin-pengguna-client";
import {
  getLaporanRingkasan,
  getPenggunaList,
  getServerSession,
} from "@/lib/server-data";

export const dynamic = "force-dynamic";

async function AdminPenggunaLoader() {
  const [user, laporan, rows] = await Promise.all([
    getServerSession(),
    getLaporanRingkasan(),
    getPenggunaList(),
  ]);
  return (
    <AdminPenggunaClient
      initialUser={user}
      initialStats={laporan.ringkasan}
      initialRows={rows}
    />
  );
}

export default function AdminPenggunaPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <AdminPenggunaLoader />
    </Suspense>
  );
}

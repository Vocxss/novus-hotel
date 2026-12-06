import { Suspense } from "react";
import { AdminPageSkeleton } from "@/components/page-skeletons";
import { AdminKamarClient } from "@/components/pages/admin-kamar-client";
import {
  getKamarList,
  getLaporanRingkasan,
  getServerSession,
  getTipeKamarList,
} from "@/lib/server-data";

export const dynamic = "force-dynamic";

async function AdminKamarLoader() {
  const [user, laporan, tipeList, kamarList] = await Promise.all([
    getServerSession(),
    getLaporanRingkasan(),
    getTipeKamarList(),
    getKamarList(),
  ]);
  return (
    <AdminKamarClient
      initialUser={user}
      initialStats={laporan.ringkasan}
      initialTipeList={tipeList}
      initialKamarList={kamarList}
    />
  );
}

export default function AdminKamarPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <AdminKamarLoader />
    </Suspense>
  );
}

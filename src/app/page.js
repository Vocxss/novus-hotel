import { Suspense } from "react";
import { PublicPageSkeleton } from "@/components/page-skeletons";
import { HomeClient } from "@/components/pages/home-client";
import {
  getAvailableRooms,
  getServerSession,
  getTipeKamarList,
} from "@/lib/server-data";

export const dynamic = "force-dynamic";

async function HomeLoader() {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const checkin = today.toISOString().slice(0, 10);
  const checkout = tomorrow.toISOString().slice(0, 10);

  const [user, tipeList, rooms] = await Promise.all([
    getServerSession(),
    getTipeKamarList(),
    getAvailableRooms({ checkin, checkout }),
  ]);

  return (
    <HomeClient
      initialUser={user}
      initialTipeList={tipeList}
      initialRooms={rooms}
      initialCheckin={checkin}
      initialCheckout={checkout}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<PublicPageSkeleton />}>
      <HomeLoader />
    </Suspense>
  );
}

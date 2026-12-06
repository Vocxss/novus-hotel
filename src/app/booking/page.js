import { Suspense } from "react";
import { BookingPageSkeleton } from "@/components/page-skeletons";
import { BookingClient } from "@/components/pages/booking-client";
import { getAvailableRooms, getServerSession } from "@/lib/server-data";
import { hitungMalam } from "@/lib/utils";

export const dynamic = "force-dynamic";

async function BookingLoader({ searchParams }) {
  const params = await searchParams;
  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const checkin = params?.checkin || today;
  const checkout =
    params?.checkout && hitungMalam(checkin, params.checkout) > 0
      ? params.checkout
      : tomorrow;

  const [user, rooms] = await Promise.all([
    getServerSession(),
    getAvailableRooms({ checkin, checkout }),
  ]);

  return (
    <BookingClient
      initialUser={user}
      initialRooms={rooms}
      initialRoomId={params?.id_kamar || ""}
      initialCheckin={checkin}
      initialCheckout={checkout}
    />
  );
}

export default function BookingPage({ searchParams }) {
  return (
    <Suspense fallback={<BookingPageSkeleton />}>
      <BookingLoader searchParams={searchParams} />
    </Suspense>
  );
}

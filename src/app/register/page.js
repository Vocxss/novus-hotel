import { Suspense } from "react";
import { NavbarServer } from "@/components/navbar-server";
import { NavbarSkeleton } from "@/components/page-skeletons";
import { RegisterClient } from "@/components/pages/register-client";
import { Skeleton } from "@/components/ui/skeleton";

export const dynamic = "force-dynamic";

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Suspense fallback={<NavbarSkeleton />}>
        <NavbarServer />
      </Suspense>
      <main className="mx-auto flex w-full max-w-[1360px] flex-1 items-center px-4 py-12 sm:px-8">
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-md">
              <Skeleton className="h-[460px] w-full rounded-[20px]" />
            </div>
          }
        >
          <RegisterClient />
        </Suspense>
      </main>
    </div>
  );
}

import { Suspense } from "react";
import { NavbarServer } from "@/components/navbar-server";
import { NavbarSkeleton } from "@/components/page-skeletons";
import { LoginClient } from "@/components/pages/login-client";
import { Skeleton } from "@/components/ui/skeleton";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Suspense fallback={<NavbarSkeleton />}>
        <NavbarServer />
      </Suspense>
      <main className="mx-auto flex w-full max-w-[1360px] flex-1 items-center px-4 py-12 sm:px-8">
        <Suspense
          fallback={
            <div className="mx-auto grid w-full max-w-4xl gap-6 lg:grid-cols-2">
              <Skeleton className="h-80 w-full rounded-[20px]" />
              <Skeleton className="h-80 w-full rounded-[20px]" />
            </div>
          }
        >
          <LoginClient />
        </Suspense>
      </main>
    </div>
  );
}

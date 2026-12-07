import { Skeleton } from "@/components/ui/skeleton";

export function NavbarSkeleton() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-4 sm:px-8">
        <Skeleton className="h-7 w-36 rounded-full" />
        <div className="flex items-center gap-2">
          <Skeleton className="hidden sm:block h-8 w-20 rounded-full" />
          <Skeleton className="hidden sm:block h-8 w-24 rounded-full" />
          <Skeleton className="h-8 w-20 rounded-full" />
        </div>
      </div>
    </header>
  );
}

export function PublicPageSkeleton() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <NavbarSkeleton />
      <main className="mx-auto w-full max-w-[1360px] flex-1 space-y-12 px-4 py-10 sm:px-8">
        <div className="space-y-4">
          <Skeleton className="h-12 w-3/5 rounded-full" />
          <Skeleton className="h-[360px] w-full rounded-[20px]" />
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[360px] w-full rounded-[20px]" />
          ))}
        </div>
      </main>
    </div>
  );
}

export function BookingPageSkeleton() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <NavbarSkeleton />
      <main className="mx-auto w-full max-w-[1360px] flex-1 space-y-6 px-4 py-10 sm:px-8">
        <Skeleton className="h-10 w-64 rounded-full" />
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <Skeleton className="h-[420px] w-full rounded-[20px]" />
          <Skeleton className="h-[240px] w-full rounded-[20px]" />
        </div>
      </main>
    </div>
  );
}

export function AdminPageSkeleton() {
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="hidden p-5 space-y-4 lg:block">
        <Skeleton className="h-8 w-32 rounded-full" />
        <Skeleton className="h-12 w-40 rounded-[20px]" />
        <div className="space-y-2 pt-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-10 w-full rounded-full" />
          ))}
        </div>
      </aside>
      <div className="flex flex-col px-4 py-6 sm:px-8 space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-9 w-56 rounded-full" />
          <Skeleton className="h-9 w-36 rounded-full" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 w-full rounded-[20px]" />
          ))}
        </div>
        <Skeleton className="h-[360px] w-full rounded-[20px]" />
      </div>
    </div>
  );
}

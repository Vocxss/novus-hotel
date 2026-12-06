"use client";

import {
  BedDouble,
  CalendarDays,
  ChevronRight,
  Clock,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  UserCog,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { canAccess } from "@/lib/auth";
import { cn } from "@/lib/utils";

const OPERATIONAL_LINKS = [
  { href: "/admin", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/admin/reservasi", label: "Reservasi", icon: CalendarDays },
];

const MASTER_LINKS = [
  { href: "/admin/kamar", label: "Kamar & Tipe", icon: BedDouble },
  { href: "/admin/tamu", label: "Data Tamu", icon: Users },
  { href: "/admin/pengguna", label: "Kelola Pengguna", icon: UserCog },
];

function getInitials(name = "NH") {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function AdminShell({
  title,
  badge,
  action,
  initialUser = null,
  initialStats = null,
  children,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(initialUser);
  const [stats, setStats] = useState(initialStats);

  useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);

  useEffect(() => {
    if (initialStats) {
      setStats(initialStats);
      return;
    }
    fetch("/api/laporan/ringkasan")
      .then((r) => r.json())
      .then((data) => setStats(data?.ringkasan || null))
      .catch(() => {});
  }, [initialStats]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Anda telah keluar.");
    router.push("/login");
    router.refresh();
  }

  const filterLinks = (items) =>
    user ? items.filter((item) => canAccess(user.role, item.href)) : items;

  const opLinks = filterLinks(OPERATIONAL_LINKS);
  const masterLinks = filterLinks(MASTER_LINKS);

  const totalKamar =
    Number(stats?.kamar_tersedia || 0) +
    Number(stats?.kamar_terisi || 0) +
    Number(stats?.kamar_maintenance || 0);
  const pctTerisi = totalKamar
    ? Math.round((Number(stats?.kamar_terisi || 0) / totalKamar) * 100)
    : 0;
  const pctTersedia = totalKamar
    ? Math.round((Number(stats?.kamar_tersedia || 0) / totalKamar) * 100)
    : 0;

  const todayLabel = new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date());

  const navContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div className="space-y-6">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span className="flex size-7 items-center justify-center rounded-full bg-accent/15">
            <span className="size-3 rounded-full bg-accent" />
          </span>
          <span className="text-base font-bold tracking-editorial text-foreground">
            novus.hotel
          </span>
        </Link>

        <div>
          <div className="text-xl font-medium tracking-editorial leading-snug text-foreground">
            Halo, {user?.name?.split(" ")[0] || "Tim"}
          </div>
          <div className="text-xs text-muted-foreground capitalize">
            Novus Hotel · {user?.role || "front desk"}
          </div>
        </div>

        <nav className="space-y-5">
          <div className="space-y-1">
            <div className="px-3 text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
              Operasional
            </div>
            {opLinks.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center justify-between rounded-full px-3.5 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-obsidian text-white"
                      : "text-muted-foreground hover:bg-card hover:text-foreground",
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="size-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.href === "/admin/reservasi" &&
                    stats?.reservasi_aktif != null && (
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 font-mono text-[11px] tabular-nums",
                          active
                            ? "bg-accent text-white"
                            : "bg-card text-foreground",
                        )}
                      >
                        {stats.reservasi_aktif}
                      </span>
                    )}
                </Link>
              );
            })}
          </div>

          {masterLinks.length > 0 && (
            <div className="space-y-1">
              <div className="px-3 text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
                Master Data
              </div>
              {masterLinks.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center justify-between rounded-full px-3.5 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-obsidian text-white"
                        : "text-muted-foreground hover:bg-card hover:text-foreground",
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="size-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </nav>
      </div>

      <div className="space-y-3 pt-6">
        <div className="rounded-[20px] border border-border/80 bg-card p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground">Status Unit</span>
            <span className="text-muted-foreground tabular-nums">
              {totalKamar} kamar
            </span>
          </div>
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-muted">
            <div className="bg-accent" style={{ width: `${pctTerisi}%` }} />
            <div
              className="bg-obsidian/70"
              style={{ width: `${pctTersedia}%` }}
            />
          </div>
          <div className="space-y-1 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span className="size-1.5 rounded-full bg-accent" />
                Terisi
              </span>
              <span className="font-mono font-medium tabular-nums">
                {stats?.kamar_terisi ?? 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span className="size-1.5 rounded-full bg-obsidian" />
                Tersedia
              </span>
              <span className="font-mono font-medium tabular-nums">
                {stats?.kamar_tersedia ?? 0}
              </span>
            </div>
          </div>
        </div>

        <Link
          href="/"
          className="flex items-center justify-between rounded-full border border-border/80 bg-card px-4 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <span>Halaman Tamu</span>
          <ExternalLink className="size-3.5" />
        </Link>

        <div className="flex items-center justify-between rounded-[20px] border border-border/80 bg-card px-3 py-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-warm-cream text-xs font-semibold text-foreground">
              {getInitials(user?.name)}
            </span>
            <div className="min-w-0">
              <div className="truncate text-xs font-medium">
                {user?.name || "Akun"}
              </div>
              <div className="truncate text-[11px] capitalize text-muted-foreground">
                {user?.role || "-"}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Keluar"
            className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive cursor-pointer"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="hidden lg:block">{navContent}</aside>

      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 bg-background shadow-xl">{navContent}</div>
          <button
            type="button"
            aria-label="Tutup menu"
            className="flex-1 bg-black/40"
            onClick={() => setOpen(false)}
          />
        </div>
      )}

      <div className="flex min-w-0 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-4 px-4 pt-5 pb-3 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label="Menu admin"
              className="rounded-full border border-border bg-card p-2 text-foreground lg:hidden cursor-pointer"
            >
              {open ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
            <div>
              <nav
                aria-label="Breadcrumb"
                className="mb-1 flex items-center gap-1.5 text-xs text-muted-foreground"
              >
                <Link
                  href="/admin"
                  className="hover:text-foreground transition-colors"
                >
                  Dashboard
                </Link>
                {pathname !== "/admin" && (
                  <>
                    <ChevronRight className="size-3" />
                    <span className="font-medium text-foreground">{title}</span>
                  </>
                )}
              </nav>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-medium tracking-editorial sm:text-3xl">
                  {title}
                </h1>
                {badge && <Badge variant="ember">{badge}</Badge>}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {action}
            <div className="hidden items-center gap-1.5 rounded-full border border-border/80 bg-card px-3.5 py-2 text-xs text-muted-foreground sm:flex">
              <Clock className="size-3.5" />
              <span>{todayLabel}</span>
            </div>
          </div>
        </header>

        <main className="animate-enter mx-auto w-full max-w-[1280px] flex-1 px-4 py-4 sm:px-8 sm:pb-10">
          {children}
        </main>
      </div>
    </div>
  );
}

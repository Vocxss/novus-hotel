"use client";

import {
  CalendarCheck,
  ChevronDown,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  User,
  UserPlus,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { canAccess } from "@/lib/auth";
import { cn } from "@/lib/utils";

export function Navbar({ initialUser = null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(initialUser);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);

  useEffect(() => {
    function onOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    function onKey(e) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setMenuOpen(false);
    setMobileOpen(false);
    toast.success("Anda telah keluar.");
    router.push("/login");
    router.refresh();
  }

  const showBooking = !user || canAccess(user.role, "/booking");

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-3 px-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="text-lg sm:text-xl font-bold tracking-editorial text-foreground">
            Novus Hotel
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-2">
          <Link
            href="/"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm transition-colors",
              pathname === "/"
                ? "font-medium text-foreground bg-card border border-border/80"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Home className="size-3.5" />
            <span>Beranda</span>
          </Link>
          {showBooking && (
            <Link
              href="/booking"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm transition-colors",
                pathname === "/booking"
                  ? "font-medium text-foreground bg-card border border-border/80"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <CalendarCheck className="size-3.5" />
              <span>Reservasi</span>
            </Link>
          )}

          {user ? (
            <div className="relative ml-1" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-foreground/40 cursor-pointer"
              >
                <User className="size-3.5" />
                <span className="max-w-36 truncate">{user.name}</span>
                <ChevronDown className="size-3.5 text-muted-foreground" />
              </button>

              {menuOpen && (
                <div className="animate-enter absolute right-0 mt-2 w-56 rounded-[20px] border border-border bg-card p-2 shadow-[0_12px_32px_rgba(0,0,0,0.08)]">
                  <div className="px-3 py-2 border-b border-border/70">
                    <div className="text-sm font-medium truncate">
                      {user.name}
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span className="text-xs text-muted-foreground truncate">
                        {user.email}
                      </span>
                      <Badge variant="ember" className="capitalize">
                        {user.role}
                      </Badge>
                    </div>
                  </div>
                  <div className="py-1">
                    {canAccess(user.role, "/admin") && (
                      <Link
                        href="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground hover:bg-muted"
                      >
                        <LayoutDashboard className="size-4 text-muted-foreground" />
                        <span>Dashboard Operasional</span>
                      </Link>
                    )}
                    {showBooking && (
                      <Link
                        href="/booking"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground hover:bg-muted"
                      >
                        <CalendarCheck className="size-4 text-muted-foreground" />
                        <span>Buat Reservasi</span>
                      </Link>
                    )}
                  </div>
                  <div className="border-t border-border/70 pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-destructive hover:bg-destructive/10 cursor-pointer"
                    >
                      <LogOut className="size-4" />
                      <span>Keluar</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="ml-1 flex items-center gap-2">
              <Link
                href="/register"
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-foreground/40",
                  pathname === "/register" && "border-foreground",
                )}
              >
                <UserPlus className="size-3.5" />
                <span>Daftar</span>
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-black/85"
              >
                <LogIn className="size-3.5" />
                <span>Masuk</span>
              </Link>
            </div>
          )}
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          {!user && (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground"
            >
              <LogIn className="size-3.5" />
              <span>Masuk</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label="Menu navigasi"
            className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-foreground cursor-pointer"
          >
            {mobileOpen ? (
              <X className="size-4" />
            ) : (
              <Menu className="size-4" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="animate-enter border-t border-border/80 bg-card/95 px-4 py-4 backdrop-blur-md md:hidden">
          <div className="space-y-2">
            {user && (
              <div className="mb-3 flex items-center justify-between gap-2 rounded-[16px] border border-border bg-warm-cream px-3.5 py-2.5">
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">
                    {user.name}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </div>
                </div>
                <Badge variant="ember" className="capitalize shrink-0">
                  {user.role}
                </Badge>
              </div>
            )}

            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-2.5 rounded-full px-4 py-2.5 text-sm transition-colors",
                pathname === "/"
                  ? "bg-obsidian text-white font-medium"
                  : "text-foreground hover:bg-muted",
              )}
            >
              <Home className="size-4" />
              <span>Beranda</span>
            </Link>

            {showBooking && (
              <Link
                href="/booking"
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-2.5 rounded-full px-4 py-2.5 text-sm transition-colors",
                  pathname === "/booking"
                    ? "bg-obsidian text-white font-medium"
                    : "text-foreground hover:bg-muted",
                )}
              >
                <CalendarCheck className="size-4" />
                <span>Reservasi</span>
              </Link>
            )}

            {user ? (
              <>
                {canAccess(user.role, "/admin") && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-full px-4 py-2.5 text-sm text-foreground hover:bg-muted"
                  >
                    <LayoutDashboard className="size-4" />
                    <span>Dashboard Operasional</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-full px-4 py-2.5 text-sm text-destructive hover:bg-destructive/10 cursor-pointer"
                >
                  <LogOut className="size-4" />
                  <span>Keluar</span>
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/70">
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground"
                >
                  <UserPlus className="size-3.5" />
                  <span>Daftar</span>
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
                >
                  <LogIn className="size-3.5" />
                  <span>Masuk</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

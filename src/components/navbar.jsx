"use client";

import {
  CalendarCheck,
  ChevronDown,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  User,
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
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setMenuOpen(false);
    toast.success("Anda telah keluar.");
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-4 sm:px-8">
        <div className="flex items-center gap-5">
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="flex size-7 items-center justify-center rounded-full bg-accent/15">
              <span className="size-3 rounded-full bg-accent transition-transform group-hover:scale-110" />
            </span>
            <span className="text-base font-bold tracking-editorial text-foreground">
              novus.hotel
            </span>
          </Link>
          <div className="hidden items-center gap-3 border-l border-border pl-5 text-xs text-muted-foreground sm:flex">
            <span>Boutique Stay</span>
            <span className="text-foreground font-medium">IDR (Rp)</span>
          </div>
        </div>

        <nav className="flex items-center gap-1 sm:gap-2">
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
          {(!user || canAccess(user.role, "/booking")) && (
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
                <span className="hidden sm:inline">{user.name}</span>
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
                    {canAccess(user.role, "/booking") && (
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
            <Link
              href="/login"
              className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-black/85"
            >
              <LogIn className="size-3.5" />
              <span>Masuk</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

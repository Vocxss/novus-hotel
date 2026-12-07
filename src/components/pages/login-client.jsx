"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { canAccess, defaultHomeForRole } from "@/lib/auth";
import { Eye, EyeClosed, KeyRound } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export function LoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal masuk.");
      toast.success(`Masuk sebagai ${data.user.name} (${data.user.role}).`);
      const target =
        redirect && canAccess(data.user.role, redirect)
          ? redirect
          : defaultHomeForRole(data.user.role);
      router.push(target);
      router.refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  const registerHref = redirect
    ? `/register?redirect=${encodeURIComponent(redirect)}`
    : "/register";

  return (
    <div className="mx-auto w-full max-w-md">
      <Card className="animate-enter">
        <CardHeader>
          <div className="flex items-center gap-2">
            <KeyRound className="size-4 text-accent" />
            <CardTitle className="text-2xl font-normal tracking-editorial">
              Masuk ke Novus Hotel
            </CardTitle>
          </div>
          <CardDescription>
            Masuk menggunakan akun pelanggan, resepsionis, atau admin Anda.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="login-email">Email</Label>
              <Input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="login-password">Kata Sandi</Label>
              <div className="relative w-full">
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  className="absolute cursor-pointer right-4 top-2.5 z-10 text-black/80"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <Eye size={20} /> : <EyeClosed size={20} />}
                </button>
              </div>
            </div>
            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={loading}
            >
              {loading ? "Memverifikasi..." : "Masuk"}
            </Button>
          </form>

          <p className="mt-5 text-center text-xs text-muted-foreground">
            Belum punya akun pelanggan?{" "}
            <Link
              href={registerHref}
              className="font-medium text-foreground underline underline-offset-4"
            >
              Daftar sekarang
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

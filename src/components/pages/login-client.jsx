"use client";

import { KeyRound, ShieldCheck } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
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
import { canAccess, DEMO_ACCOUNTS, defaultHomeForRole } from "@/lib/auth";

export function LoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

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

  return (
    <div className="mx-auto grid w-full max-w-4xl gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
      <Card className="animate-enter">
        <CardHeader>
          <div className="flex items-center gap-2">
            <KeyRound className="size-4 text-accent" />
            <CardTitle className="text-2xl font-normal tracking-editorial">
              Masuk ke Novus Hotel
            </CardTitle>
          </div>
          <CardDescription>
            Autentikasi berbasis peran untuk pelanggan, resepsionis, dan admin.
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
                placeholder="nama@novus.id"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="login-password">Kata Sandi</Label>
              <Input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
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
        </CardContent>
      </Card>

      <Card className="animate-enter bg-obsidian text-white border-obsidian">
        <CardHeader>
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-accent" />
            <CardTitle className="text-base text-white">
              Akun Demo RBAC
            </CardTitle>
          </div>
          <CardDescription className="text-white/65">
            Klik salah satu peran untuk mengisi otomatis (sandi: password123).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2.5 text-sm">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.role}
              type="button"
              onClick={() => {
                setEmail(acc.email);
                setPassword(acc.password);
              }}
              className="flex w-full items-center justify-between rounded-[16px] border border-white/10 bg-white/5 px-4 py-3 text-left transition-colors hover:bg-white/10 cursor-pointer"
            >
              <div>
                <div className="font-medium text-white">{acc.name}</div>
                <div className="font-mono text-xs text-white/60">
                  {acc.email}
                </div>
              </div>
              <Badge
                variant={acc.role === "admin" ? "ember" : "secondary"}
                className="capitalize"
              >
                {acc.role}
              </Badge>
            </button>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

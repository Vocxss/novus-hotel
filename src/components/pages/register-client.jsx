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
import { canAccess } from "@/lib/auth";
import { stripDigits, validatePenggunaInput } from "@/lib/validation";
import { Eye, EyeClosed, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export function RegisterClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");

  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleRegister(e) {
    e.preventDefault();
    const err = validatePenggunaInput({
      nama,
      email,
      password,
      role: "pelanggan",
      isEdit: false,
    });
    if (err) {
      toast.error(err);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal membuat akun.");
      toast.success(`Pendaftaran akun ${data.user.name} berhasil`);
      const target =
        redirect && canAccess("pelanggan", redirect) ? redirect : "/";
      router.push(target);
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  const loginHref = redirect
    ? `/login?redirect=${encodeURIComponent(redirect)}`
    : "/login";

  return (
    <div className="mx-auto w-full max-w-md">
      <Card className="animate-enter">
        <CardHeader>
          <div className="flex items-center gap-2">
            <UserPlus className="size-4 text-accent" />
            <CardTitle className="text-2xl font-normal tracking-editorial">
              Buat Akun Pelanggan
            </CardTitle>
          </div>
          <CardDescription>
            Daftar untuk memesan kamar dan menikmati layanan Novus Hotel.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="reg-nama">Nama Lengkap (tanpa angka)</Label>
              <Input
                id="reg-nama"
                maxLength={150}
                value={nama}
                onChange={(e) => setNama(stripDigits(e.target.value, 150))}
                placeholder="Nama sesuai kartu identitas"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reg-email">Email</Label>
              <Input
                id="reg-email"
                type="email"
                maxLength={150}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reg-password">Kata Sandi (min. 6 karakter)</Label>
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
              {loading ? "Mendaftarkan..." : "Buat Akun"}
            </Button>
          </form>

          <p className="mt-5 text-center text-xs text-muted-foreground">
            Sudah punya akun?{" "}
            <Link
              href={loginHref}
              className="font-medium text-foreground underline underline-offset-4"
            >
              Masuk di sini
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

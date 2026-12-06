import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { NavbarServer } from "@/components/navbar-server";
import { NavbarSkeleton } from "@/components/page-skeletons";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Suspense fallback={<NavbarSkeleton />}>
        <NavbarServer />
      </Suspense>
      <main className="mx-auto flex w-full max-w-lg flex-1 items-center px-4 py-12">
        <Card className="w-full animate-enter">
          <CardHeader>
            <div className="flex items-center gap-2 text-destructive">
              <ShieldAlert className="size-5" />
              <CardTitle>Akses Ditolak (403)</CardTitle>
            </div>
            <CardDescription>
              Peran akun Anda tidak memiliki hak akses ke halaman ini.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Link href="/">
              <Button variant="outline">Kembali ke Beranda</Button>
            </Link>
            <Link href="/login">
              <Button>Ganti Akun</Button>
            </Link>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

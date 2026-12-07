"use client";

import { ArrowUpRight, FileSpreadsheet } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { AdminShell } from "@/components/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ROLES } from "@/lib/auth";
import { formatRupiah } from "@/lib/utils";

export function AdminDashboardClient({ initialUser, initialData }) {
  const [exporting, setExporting] = useState(false);
  const isAdmin = initialUser?.role === ROLES.ADMIN;

  async function handleExportExcel() {
    setExporting(true);
    try {
      const res = await fetch("/api/laporan/export");
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Gagal mengunduh laporan Excel.");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `laporan-novus-hotel-${new Date().toISOString().slice(0, 10)}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Laporan Excel berhasil diunduh.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setExporting(false);
    }
  }
  const ringkasan = initialData?.ringkasan || {};
  const totalUnit =
    Number(ringkasan.kamar_tersedia || 0) +
    Number(ringkasan.kamar_terisi || 0) +
    Number(ringkasan.kamar_maintenance || 0);
  const pctTersedia = totalUnit
    ? Math.round((Number(ringkasan.kamar_tersedia || 0) / totalUnit) * 100)
    : 0;
  const pctTerisi = totalUnit
    ? Math.round((Number(ringkasan.kamar_terisi || 0) / totalUnit) * 100)
    : 0;

  return (
    <AdminShell
      title="Ringkasan & Laporan"
      badge={`${ringkasan.reservasi_aktif ?? 0} aktif`}
      initialUser={initialUser}
      initialStats={ringkasan}
      action={
        <div className="flex items-center gap-2">
          {isAdmin && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleExportExcel}
              disabled={exporting}
            >
              <FileSpreadsheet className="size-4" />
              {exporting ? "Menyiapkan..." : "Unduh Excel"}
            </Button>
          )}
          <Link href="/admin/reservasi">
            <Button size="sm">Kelola Reservasi</Button>
          </Link>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-5">
            <div className="text-xs text-muted-foreground">
              Total Pendapatan
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-xl font-bold tracking-editorial tabular-nums">
                {formatRupiah(ringkasan.total_pendapatan)}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="size-1.5 rounded-full bg-accent" />
              <span>Status Lunas</span>
            </div>
          </Card>

          <Card className="p-5">
            <div className="text-xs text-muted-foreground">Kamar Tersedia</div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="font-mono text-2xl font-bold tabular-nums">
                {ringkasan.kamar_tersedia ?? 0}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="size-1.5 rounded-full bg-[#1d6b34]" />
                siap dipesan
              </span>
            </div>
          </Card>

          <Card className="p-5">
            <div className="text-xs text-muted-foreground">Kamar Terisi</div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="font-mono text-2xl font-bold tabular-nums">
                {ringkasan.kamar_terisi ?? 0}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="size-1.5 rounded-full bg-accent" />
                sedang menginap
              </span>
            </div>
          </Card>

          <Card className="p-5">
            <div className="text-xs text-muted-foreground">Reservasi Aktif</div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="font-mono text-2xl font-bold tabular-nums">
                {ringkasan.reservasi_aktif ?? 0}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="size-1.5 rounded-full bg-obsidian" />
                Dipesan & Checked-In
              </span>
            </div>
          </Card>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.5fr_0.9fr] lg:items-start">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">
                  Rekapitulasi per Tipe Kamar
                </CardTitle>
                <CardDescription>
                  Total transaksi dan pemasukan Lunas berdasarkan kategori
                  kamar.
                </CardDescription>
              </div>
              <Badge variant="secondary">
                {(initialData?.per_tipe || []).length} tipe
              </Badge>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tipe Kamar</TableHead>
                    <TableHead className="text-right">Transaksi</TableHead>
                    <TableHead className="text-right">
                      Pendapatan Lunas
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(initialData?.per_tipe || []).map((row) => (
                    <TableRow key={row.nama_tipe}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <span className="flex size-8 items-center justify-center rounded-full bg-warm-cream text-xs font-semibold text-foreground">
                            {row.nama_tipe.slice(0, 2).toUpperCase()}
                          </span>
                          <span className="font-medium">{row.nama_tipe}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono tabular-nums">
                        {row.total_transaksi}
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold tabular-nums">
                        {formatRupiah(row.total_pendapatan)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="border-t border-border/70 p-5 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">
                    Distribusi Okupansi Unit
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {totalUnit} total unit
                  </span>
                </div>
                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="bg-accent"
                    style={{ width: `${pctTerisi}%` }}
                  />
                  <div
                    className="bg-obsidian/25"
                    style={{ width: `${pctTersedia}%` }}
                  />
                </div>
                <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <span className="size-2 rounded-full bg-accent" />
                    Terisi {ringkasan.kamar_terisi ?? 0}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="size-2 rounded-full bg-obsidian/35" />
                    Tersedia {ringkasan.kamar_tersedia ?? 0}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="size-2 rounded-full bg-border" />
                    Maintenance {ringkasan.kamar_maintenance ?? 0}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-obsidian text-white border-obsidian">
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="text-lg text-white">
                  Pendapatan Bulanan
                </CardTitle>
                <CardDescription className="text-white/60">
                  Agregasi pembayaran Lunas per bulan berjalan.
                </CardDescription>
              </div>
              <Link
                href="/admin/reservasi"
                aria-label="Buka reservasi"
                className="flex size-8 items-center justify-center rounded-full bg-white text-obsidian transition-transform hover:scale-105"
              >
                <ArrowUpRight className="size-4" />
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {(initialData?.per_bulan || []).length === 0 ? (
                <div className="rounded-[14px] bg-white/6 p-4 text-xs text-white/65">
                  Belum ada transaksi pembayaran berstatus Lunas.
                </div>
              ) : (
                initialData.per_bulan.map((row) => (
                  <div
                    key={row.bulan}
                    className="flex items-center justify-between rounded-[14px] border border-white/10 bg-white/6 px-4 py-3"
                  >
                    <div>
                      <div className="font-mono text-sm font-medium text-white">
                        {row.bulan}
                      </div>
                      <div className="text-xs text-white/60">
                        {row.total_transaksi} transaksi lunas
                      </div>
                    </div>
                    <div className="font-mono text-sm font-semibold text-accent tabular-nums">
                      {formatRupiah(row.total_pendapatan)}
                    </div>
                  </div>
                ))
              )}

              <div className="pt-2">
                <Link href="/admin/reservasi" className="block">
                  <Button
                    variant="secondary"
                    className="w-full bg-white text-obsidian hover:bg-white/90"
                  >
                    Buka Meja Front Desk
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminShell>
  );
}

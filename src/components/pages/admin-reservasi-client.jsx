"use client";

import { CreditCard, LogIn, LogOut, Search, XCircle } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AdminShell } from "@/components/admin-shell";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { paginate, TablePagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn, formatRupiah, formatTanggal } from "@/lib/utils";
import { onlyDigits, validatePembayaranInput } from "@/lib/validation";

const STATUS_TABS = [
  { value: "all", label: "Semua" },
  { value: "Dipesan", label: "Dipesan" },
  { value: "Checked-In", label: "Checked-In" },
  { value: "Checked-Out", label: "Checked-Out" },
  { value: "Dibatalkan", label: "Dibatalkan" },
];

const STATUS_VARIANT = {
  Dipesan: "warning",
  "Checked-In": "info",
  "Checked-Out": "success",
  Dibatalkan: "secondary",
  "Tidak Lunas": "danger",
  "Belum Lunas": "danger",
  Lunas: "success",
};

function initials(name = "") {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function AdminReservasiClient({
  initialUser,
  initialStats,
  initialRows,
}) {
  const [rows, setRows] = useState(initialRows);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const skippedInitial = useRef(false);

  const [payTarget, setPayTarget] = useState(null);
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState("QRIS");
  const [payStatus, setPayStatus] = useState("Lunas");
  const [savingPay, setSavingPay] = useState(false);

  const [confirmAction, setConfirmAction] = useState(null);
  const [processingStatus, setProcessingStatus] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (search.trim()) params.set("q", search.trim());
      const res = await fetch(`/api/reservasi?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memuat reservasi.");
      setRows(data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    if (!skippedInitial.current) {
      skippedInitial.current = true;
      return;
    }
    setPage(1);
    loadData();
  }, [loadData]);

  function openPaymentDialog(row) {
    setPayTarget(row);
    setPayAmount(onlyDigits(Math.round(Number(row.total_harga || 0)), 12));
    setPayMethod(row.metode_bayar || "QRIS");
    setPayStatus("Lunas");
  }

  async function submitPayment(e) {
    e.preventDefault();
    if (!payTarget) return;
    const lockedAmount = onlyDigits(
      Math.round(Number(payTarget.total_harga || 0)),
      12,
    );
    const err = validatePembayaranInput({
      id_reservasi: payTarget.id_reservasi,
      jumlah_bayar: lockedAmount,
      metode_bayar: payMethod,
      status_bayar: payStatus,
    });
    if (err) {
      toast.error(err);
      return;
    }
    setSavingPay(true);
    try {
      const res = await fetch("/api/pembayaran", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_reservasi: payTarget.id_reservasi,
          id_pembayaran: payTarget.id_pembayaran,
          jumlah_bayar: Number(lockedAmount),
          metode_bayar: payMethod,
          status_bayar: payStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Gagal memperbarui pembayaran.");
      toast.success(
        data.auto_checked_in
          ? "Pembayaran disimpan dan status reservasi otomatis menjadi Checked-In."
          : "Data pembayaran berhasil disimpan.",
      );
      setPayTarget(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingPay(false);
    }
  }

  async function executeStatusChange() {
    if (!confirmAction) return;
    setProcessingStatus(true);
    try {
      const res = await fetch(`/api/reservasi/${confirmAction.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: confirmAction.targetStatus }),
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Gagal mengubah status reservasi.");
      toast.success(
        `Reservasi #${confirmAction.id} berhasil diubah ke ${confirmAction.targetStatus}.`,
      );
      setConfirmAction(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcessingStatus(false);
    }
  }

  const paginated = paginate(rows, page, 5);

  return (
    <AdminShell
      title="Reservasi & Pembayaran"
      badge={`${rows.length} transaksi`}
      initialUser={initialUser}
      initialStats={initialStats}
    >
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 p-5">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.value;

              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setStatusFilter(tab.value)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    active
                      ? "bg-obsidian text-white"
                      : "bg-muted/70 text-muted-foreground hover:text-foreground",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-3 left-3.5 size-3.5 text-muted-foreground" />
            <Input
              placeholder="Cari tamu atau kamar..."
              className="h-9 pl-9 text-xs"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tamu</TableHead>
              <TableHead>Kamar</TableHead>
              <TableHead>Jadwal</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Pembayaran</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center text-muted-foreground py-8"
                >
                  Memuat data reservasi...
                </TableCell>
              </TableRow>
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center text-muted-foreground py-8"
                >
                  Tidak ada data reservasi.
                </TableCell>
              </TableRow>
            ) : (
              paginated.rows.map((r) => {
                const needsAttention =
                  r.status_reservasi === "Dipesan" ||
                  r.status_bayar === "Belum Lunas";

                return (
                  <TableRow
                    key={r.id_reservasi}
                    className={cn(needsAttention && "bg-accent/[0.045]")}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-warm-cream text-xs font-semibold text-foreground">
                          {initials(r.nama_lengkap)}
                        </span>
                        <div>
                          <div className="font-medium leading-tight">
                            {r.nama_lengkap}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            #{r.id_reservasi} · {r.no_telepon}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono font-semibold">
                        {r.nomor_kamar}
                      </span>
                      <div className="text-xs text-muted-foreground">
                        {r.nama_tipe}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs tabular-nums">
                      {formatTanggal(r.tgl_checkin)} →{" "}
                      {formatTanggal(r.tgl_checkout)}
                    </TableCell>
                    <TableCell className="font-mono text-xs font-semibold tabular-nums">
                      {formatRupiah(r.total_harga)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={STATUS_VARIANT[r.status_bayar] || "secondary"}
                      >
                        {r.status_bayar}
                      </Badge>
                      <div className="mt-0.5 text-[11px] text-muted-foreground">
                        {r.metode_bayar} · {formatRupiah(r.jumlah_bayar)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          STATUS_VARIANT[r.status_reservasi] || "secondary"
                        }
                      >
                        {r.status_reservasi}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        {r.status_bayar !== "Lunas" &&
                          r.status_reservasi !== "Dibatalkan" &&
                          r.status_reservasi !== "Checked-Out" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openPaymentDialog(r)}
                            >
                              <CreditCard className="size-3.5" />
                              Bayar
                            </Button>
                          )}
                        {r.status_reservasi === "Dipesan" && (
                          <>
                            <Button
                              size="sm"
                              onClick={() =>
                                setConfirmAction({
                                  id: r.id_reservasi,
                                  targetStatus: "Checked-In",
                                  title: `Check-In Kamar ${r.nomor_kamar}?`,
                                  description: `Tamu ${r.nama_lengkap} akan masuk dan status kamar menjadi Terisi.`,
                                  variant: "default",
                                })
                              }
                            >
                              <LogIn className="size-3.5" />
                              Check-In
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() =>
                                setConfirmAction({
                                  id: r.id_reservasi,
                                  targetStatus: "Dibatalkan",
                                  title: `Batalkan Reservasi #${r.id_reservasi}?`,
                                  description:
                                    "Slot tanggal kamar akan kembali terbuka untuk tamu lain.",
                                  variant: "destructive",
                                })
                              }
                            >
                              <XCircle className="size-3.5" />
                            </Button>
                          </>
                        )}
                        {r.status_reservasi === "Checked-In" && (
                          <Button
                            size="sm"
                            variant="accent"
                            onClick={() =>
                              setConfirmAction({
                                id: r.id_reservasi,
                                targetStatus: "Checked-Out",
                                title: `Check-Out Kamar ${r.nomor_kamar}?`,
                                description:
                                  "Sistem akan memvalidasi pembayaran Lunas sebelum mengembalikan status kamar menjadi Tersedia.",
                                variant: "default",
                              })
                            }
                          >
                            <LogOut className="size-3.5" />
                            Check-Out
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
        <TablePagination
          totalItems={rows.length}
          page={paginated.page}
          pageSize={5}
          onPageChange={setPage}
        />
      </Card>

      <Dialog
        open={Boolean(payTarget)}
        onOpenChange={(open) => !open && setPayTarget(null)}
        title={`Catat Pembayaran #${payTarget?.id_reservasi || ""}`}
        description={
          payTarget
            ? `Total tagihan: ${formatRupiah(payTarget.total_harga)} (${payTarget.nama_lengkap})`
            : ""
        }
      >
        <form onSubmit={submitPayment} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="pay-amount">
              Jumlah Dibayar (Terkunci sesuai total tagihan)
            </Label>
            <Input
              id="pay-amount"
              type="text"
              value={formatRupiah(payAmount)}
              readOnly
              disabled
              className="bg-muted font-mono font-semibold"
            />
            <p className="text-[11px] text-muted-foreground">
              Nominal pembayaran tidak dapat diubah. Menyimpan pembayaran akan
              otomatis mengubah status reservasi menjadi Checked-In.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="pay-method">Metode Pembayaran</Label>
              <Select
                id="pay-method"
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value)}
              >
                <option value="Tunai">Tunai</option>
                <option value="Transfer Bank">Transfer Bank</option>
                <option value="QRIS">QRIS</option>
                <option value="Kartu Kredit">Kartu Kredit</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pay-status">Status Pembayaran</Label>
              <Select
                id="pay-status"
                value={payStatus}
                onChange={(e) => setPayStatus(e.target.value)}
              >
                <option value="Tidak Lunas">Tidak Lunas</option>
                <option value="Lunas">Lunas</option>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setPayTarget(null)}>
              Batal
            </Button>
            <Button type="submit" disabled={savingPay}>
              {savingPay ? "Menyimpan..." : "Simpan Pembayaran"}
            </Button>
          </div>
        </form>
      </Dialog>

      <AlertDialog
        open={Boolean(confirmAction)}
        onOpenChange={(open) => !open && setConfirmAction(null)}
        title={confirmAction?.title}
        description={confirmAction?.description}
        variant={confirmAction?.variant}
        loading={processingStatus}
        onConfirm={executeStatusChange}
      />
    </AdminShell>
  );
}

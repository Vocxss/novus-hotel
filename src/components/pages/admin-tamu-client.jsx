"use client";

import { Pencil, Plus, Search, Trash2 } from "lucide-react";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { onlyDigits, stripDigits, validateTamuInput } from "@/lib/validation";

function initials(name = "") {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function AdminTamuClient({ initialUser, initialStats, initialRows }) {
  const [rows, setRows] = useState(initialRows);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const skippedInitial = useRef(false);

  const loadData = useCallback(async () => {
    try {
      const q = search.trim() ? `?q=${encodeURIComponent(search.trim())}` : "";
      const res = await fetch(`/api/tamu${q}`);
      setRows(await res.json());
    } catch {
      toast.error("Gagal memuat data tamu.");
    }
  }, [search]);

  useEffect(() => {
    if (!skippedInitial.current) {
      skippedInitial.current = true;
      return;
    }
    setPage(1);
    loadData();
  }, [loadData]);

  async function saveTamu(e) {
    e.preventDefault();
    const validationError = validateTamuInput(dialog);
    if (validationError) {
      toast.error(validationError);
      return;
    }
    setSaving(true);
    try {
      const isEdit = Boolean(dialog.id_tamu);
      const res = await fetch(
        isEdit ? `/api/tamu/${dialog.id_tamu}` : "/api/tamu",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(dialog),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`Data tamu ${isEdit ? "diperbarui" : "ditambahkan"}.`);
      setDialog(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/tamu/${deleteTarget.id_tamu}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Data tamu berhasil dihapus.");
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  const paginated = paginate(rows, page, 5);

  return (
    <AdminShell
      title="Data Tamu"
      badge={`${rows.length} tamu`}
      initialUser={initialUser}
      initialStats={initialStats}
      action={
        <Button
          size="sm"
          onClick={() =>
            setDialog({ nik: "", nama_lengkap: "", email: "", no_telepon: "" })
          }
        >
          <Plus className="size-4" />
          Tambah Tamu
        </Button>
      }
    >
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 p-5">
          <div className="text-base font-medium tracking-editorial">
            Daftar Tamu
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-3 left-3.5 size-3.5 text-muted-foreground" />
            <Input
              placeholder="Cari NIK, nama, atau email..."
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
              <TableHead>NIK</TableHead>
              <TableHead>Kontak</TableHead>
              <TableHead>Riwayat</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.rows.map((t) => (
              <TableRow key={t.id_tamu}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-warm-cream text-xs font-semibold text-foreground">
                      {initials(t.nama_lengkap)}
                    </span>
                    <span className="font-medium">{t.nama_lengkap}</span>
                  </div>
                </TableCell>
                <TableCell className="font-mono text-xs">{t.nik}</TableCell>
                <TableCell>
                  <div className="text-xs">{t.email}</div>
                  <div className="font-mono text-[11px] text-muted-foreground">
                    {t.no_telepon}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">
                    {t.total_reservasi}x reservasi
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setDialog(t)}
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setDeleteTarget(t)}
                    >
                      <Trash2 className="size-3.5 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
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
        open={Boolean(dialog)}
        onOpenChange={(open) => !open && setDialog(null)}
        title={dialog?.id_tamu ? "Edit Data Tamu" : "Tambah Tamu Walk-In"}
      >
        {dialog && (
          <form onSubmit={saveTamu} className="space-y-3">
            <div className="space-y-1.5">
              <Label>NIK (16 digit angka)</Label>
              <Input
                type="text"
                inputMode="numeric"
                maxLength={16}
                value={dialog.nik}
                onChange={(e) =>
                  setDialog({ ...dialog, nik: onlyDigits(e.target.value, 16) })
                }
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Nama Lengkap (tanpa angka)</Label>
              <Input
                maxLength={150}
                value={dialog.nama_lengkap}
                onChange={(e) =>
                  setDialog({
                    ...dialog,
                    nama_lengkap: stripDigits(e.target.value, 150),
                  })
                }
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input
                type="email"
                maxLength={150}
                value={dialog.email}
                onChange={(e) =>
                  setDialog({ ...dialog, email: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>No. Telepon</Label>
              <Input
                type="text"
                inputMode="numeric"
                maxLength={15}
                value={dialog.no_telepon}
                onChange={(e) =>
                  setDialog({
                    ...dialog,
                    no_telepon: onlyDigits(e.target.value, 15),
                  })
                }
                required
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setDialog(null)}>
                Batal
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Menyimpan..." : "Simpan"}
              </Button>
            </div>
          </form>
        )}
      </Dialog>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Hapus tamu ${deleteTarget?.nama_lengkap || ""}?`}
        description="Tamu yang masih memiliki riwayat reservasi tidak dapat dihapus (ON DELETE RESTRICT)."
        variant="destructive"
        confirmLabel="Hapus"
        loading={saving}
        onConfirm={confirmDelete}
      />
    </AdminShell>
  );
}

"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { AdminShell } from "@/components/admin-shell";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Textarea } from "@/components/ui/textarea";
import { ROLES } from "@/lib/auth";
import { formatRupiah } from "@/lib/utils";
import {
  cleanRoomNumber,
  onlyDigits,
  validateKamarInput,
  validateTipeKamarInput,
} from "@/lib/validation";

const ROOM_BADGE = {
  Tersedia: "success",
  Terisi: "warning",
  Maintenance: "danger",
};

export function AdminKamarClient({
  initialUser,
  initialStats,
  initialTipeList,
  initialKamarList,
}) {
  const [tipeList, setTipeList] = useState(initialTipeList);
  const [kamarList, setKamarList] = useState(initialKamarList);

  const [tipePage, setTipePage] = useState(1);
  const [kamarPage, setKamarPage] = useState(1);
  const [tipeDialog, setTipeDialog] = useState(null);
  const [kamarDialog, setKamarDialog] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [tRes, kRes] = await Promise.all([
        fetch("/api/tipe-kamar"),
        fetch("/api/kamar"),
      ]);
      setTipeList(await tRes.json());
      setKamarList(await kRes.json());
    } catch {
      toast.error("Gagal memuat data kamar.");
    }
  }, []);

  async function saveTipe(e) {
    e.preventDefault();
    const validationError = validateTipeKamarInput(tipeDialog);
    if (validationError) {
      toast.error(validationError);
      return;
    }
    setSaving(true);
    try {
      const isEdit = Boolean(tipeDialog.id_tipe);
      const res = await fetch(
        isEdit ? `/api/tipe-kamar/${tipeDialog.id_tipe}` : "/api/tipe-kamar",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(tipeDialog),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`Tipe kamar ${isEdit ? "diperbarui" : "ditambahkan"}.`);
      setTipeDialog(null);
      loadAll();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function saveKamar(e) {
    e.preventDefault();
    const validationError = validateKamarInput(kamarDialog);
    if (validationError) {
      toast.error(validationError);
      return;
    }
    setSaving(true);
    try {
      const isEdit = Boolean(kamarDialog.id_kamar);
      const res = await fetch(
        isEdit ? `/api/kamar/${kamarDialog.id_kamar}` : "/api/kamar",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(kamarDialog),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`Unit kamar ${isEdit ? "diperbarui" : "ditambahkan"}.`);
      setKamarDialog(null);
      loadAll();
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
      const res = await fetch(deleteTarget.url, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Data berhasil dihapus.");
      setDeleteTarget(null);
      loadAll();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  const canMutate = initialUser?.role === ROLES.ADMIN;
  const pagedTipe = paginate(tipeList, tipePage, 5);
  const pagedKamar = paginate(kamarList, kamarPage, 5);

  return (
    <AdminShell
      title="Kamar & Tipe Kamar"
      badge={
        canMutate
          ? `${kamarList.length} unit`
          : `${kamarList.length} unit · Lihat Saja`
      }
      initialUser={initialUser}
      initialStats={initialStats}
    >
      <div className="space-y-6">
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border/70">
            <CardTitle className="text-lg">Tipe Kamar</CardTitle>
            {canMutate && (
              <Button
                size="sm"
                onClick={() =>
                  setTipeDialog({
                    nama_tipe: "",
                    harga_per_malam: "",
                    kapasitas: 2,
                    fasilitas: "",
                    deskripsi: "",
                  })
                }
              >
                <Plus className="size-4" />
                Tambah Tipe
              </Button>
            )}
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama Tipe</TableHead>
                  <TableHead>Harga / Malam</TableHead>
                  <TableHead>Kapasitas</TableHead>
                  <TableHead>Unit Ready</TableHead>
                  {canMutate && (
                    <TableHead className="text-right">Aksi</TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagedTipe.rows.map((t) => (
                  <TableRow key={t.id_tipe}>
                    <TableCell>
                      <div className="font-medium">{t.nama_tipe}</div>
                      <div className="text-xs text-muted-foreground">
                        {t.fasilitas}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono font-semibold tabular-nums">
                      {formatRupiah(t.harga_per_malam)}
                    </TableCell>
                    <TableCell>{t.kapasitas} tamu</TableCell>
                    <TableCell className="font-mono text-xs tabular-nums">
                      {t.unit_tersedia} / {t.total_unit}
                    </TableCell>
                    {canMutate && (
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() =>
                              setTipeDialog({
                                ...t,
                                harga_per_malam: onlyDigits(
                                  Math.round(Number(t.harga_per_malam || 0)),
                                  12,
                                ),
                                kapasitas: onlyDigits(t.kapasitas, 2),
                              })
                            }
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() =>
                              setDeleteTarget({
                                url: `/api/tipe-kamar/${t.id_tipe}`,
                                label: `Hapus tipe ${t.nama_tipe}?`,
                              })
                            }
                          >
                            <Trash2 className="size-3.5 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <TablePagination
              totalItems={tipeList.length}
              page={pagedTipe.page}
              pageSize={5}
              onPageChange={setTipePage}
            />
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border/70">
            <CardTitle className="text-lg">Unit Kamar</CardTitle>
            {canMutate && (
              <Button
                size="sm"
                onClick={() =>
                  setKamarDialog({
                    id_tipe: tipeList[0]?.id_tipe || "",
                    nomor_kamar: "",
                    lantai: 1,
                    status_kamar: "Tersedia",
                  })
                }
              >
                <Plus className="size-4" />
                Tambah Kamar
              </Button>
            )}
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nomor</TableHead>
                  <TableHead>Tipe</TableHead>
                  <TableHead>Lantai</TableHead>
                  <TableHead>Status</TableHead>
                  {canMutate && (
                    <TableHead className="text-right">Aksi</TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagedKamar.rows.map((k) => (
                  <TableRow key={k.id_kamar}>
                    <TableCell>
                      <span className="inline-flex size-8 items-center justify-center rounded-full bg-warm-cream font-mono text-xs font-semibold">
                        {k.nomor_kamar}
                      </span>
                    </TableCell>
                    <TableCell className="font-medium">{k.nama_tipe}</TableCell>
                    <TableCell>Lantai {k.lantai}</TableCell>
                    <TableCell>
                      <Badge
                        variant={ROOM_BADGE[k.status_kamar] || "secondary"}
                      >
                        {k.status_kamar}
                      </Badge>
                    </TableCell>
                    {canMutate && (
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => setKamarDialog(k)}
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() =>
                              setDeleteTarget({
                                url: `/api/kamar/${k.id_kamar}`,
                                label: `Hapus kamar ${k.nomor_kamar}?`,
                              })
                            }
                          >
                            <Trash2 className="size-3.5 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <TablePagination
              totalItems={kamarList.length}
              page={pagedKamar.page}
              pageSize={5}
              onPageChange={setKamarPage}
            />
          </CardContent>
        </Card>
      </div>

      <Dialog
        open={Boolean(tipeDialog)}
        onOpenChange={(open) => !open && setTipeDialog(null)}
        title={tipeDialog?.id_tipe ? "Edit Tipe Kamar" : "Tambah Tipe Kamar"}
      >
        {tipeDialog && (
          <form onSubmit={saveTipe} className="space-y-3">
            <div className="space-y-1.5">
              <Label>Nama Tipe</Label>
              <Input
                value={tipeDialog.nama_tipe}
                onChange={(e) =>
                  setTipeDialog({ ...tipeDialog, nama_tipe: e.target.value })
                }
                required
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Harga per Malam (Rp)</Label>
                <Input
                  type="text"
                  inputMode="numeric"
                  maxLength={12}
                  value={tipeDialog.harga_per_malam}
                  onChange={(e) =>
                    setTipeDialog({
                      ...tipeDialog,
                      harga_per_malam: onlyDigits(e.target.value, 12),
                    })
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Kapasitas Tamu</Label>
                <Input
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  value={tipeDialog.kapasitas}
                  onChange={(e) =>
                    setTipeDialog({
                      ...tipeDialog,
                      kapasitas: onlyDigits(e.target.value, 2),
                    })
                  }
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Fasilitas (pisahkan dengan koma)</Label>
              <Input
                value={tipeDialog.fasilitas}
                onChange={(e) =>
                  setTipeDialog({ ...tipeDialog, fasilitas: e.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Deskripsi</Label>
              <Textarea
                value={tipeDialog.deskripsi}
                onChange={(e) =>
                  setTipeDialog({ ...tipeDialog, deskripsi: e.target.value })
                }
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setTipeDialog(null)}>
                Batal
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Menyimpan..." : "Simpan"}
              </Button>
            </div>
          </form>
        )}
      </Dialog>

      <Dialog
        open={Boolean(kamarDialog)}
        onOpenChange={(open) => !open && setKamarDialog(null)}
        title={kamarDialog?.id_kamar ? "Edit Unit Kamar" : "Tambah Unit Kamar"}
      >
        {kamarDialog && (
          <form onSubmit={saveKamar} className="space-y-3">
            <div className="space-y-1.5">
              <Label>Tipe Kamar</Label>
              <Select
                value={kamarDialog.id_tipe}
                onChange={(e) =>
                  setKamarDialog({ ...kamarDialog, id_tipe: e.target.value })
                }
                required
              >
                {tipeList.map((t) => (
                  <option key={t.id_tipe} value={t.id_tipe}>
                    {t.nama_tipe}
                  </option>
                ))}
              </Select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Nomor Kamar</Label>
                <Input
                  maxLength={20}
                  value={kamarDialog.nomor_kamar}
                  onChange={(e) =>
                    setKamarDialog({
                      ...kamarDialog,
                      nomor_kamar: cleanRoomNumber(e.target.value),
                    })
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Lantai</Label>
                <Input
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  value={kamarDialog.lantai}
                  onChange={(e) =>
                    setKamarDialog({
                      ...kamarDialog,
                      lantai: onlyDigits(e.target.value, 2),
                    })
                  }
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Status Kamar</Label>
              <Select
                value={kamarDialog.status_kamar}
                onChange={(e) =>
                  setKamarDialog({
                    ...kamarDialog,
                    status_kamar: e.target.value,
                  })
                }
              >
                <option value="Tersedia">Tersedia</option>
                <option value="Terisi">Terisi</option>
                <option value="Maintenance">Maintenance</option>
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setKamarDialog(null)}>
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
        title={deleteTarget?.label}
        description="Data yang masih direferensikan oleh riwayat reservasi akan ditolak oleh aturan ON DELETE RESTRICT."
        variant="destructive"
        confirmLabel="Hapus"
        loading={saving}
        onConfirm={confirmDelete}
      />
    </AdminShell>
  );
}

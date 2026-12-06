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
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn, formatTanggal } from "@/lib/utils";
import { stripDigits, validatePenggunaInput } from "@/lib/validation";

const ROLE_TABS = [
  { value: "all", label: "Semua" },
  { value: "resepsionis", label: "Staf (Resepsionis)" },
  { value: "pelanggan", label: "Tamu (Pelanggan)" },
];

const ROLE_BADGE = {
  resepsionis: { label: "Resepsionis", variant: "info" },
  pelanggan: { label: "Pelanggan", variant: "secondary" },
};

function initials(name = "") {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function AdminPenggunaClient({
  initialUser,
  initialStats,
  initialRows,
}) {
  const [rows, setRows] = useState(initialRows);
  const [roleFilter, setRoleFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const skippedInitial = useRef(false);

  const loadData = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (roleFilter !== "all") params.set("role", roleFilter);
      if (search.trim()) params.set("q", search.trim());
      const res = await fetch(`/api/pengguna?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memuat data pengguna.");
      setRows(data);
    } catch (err) {
      toast.error(err.message);
    }
  }, [roleFilter, search]);

  useEffect(() => {
    if (!skippedInitial.current) {
      skippedInitial.current = true;
      return;
    }
    setPage(1);
    loadData();
  }, [loadData]);

  async function savePengguna(e) {
    e.preventDefault();
    const isEdit = Boolean(dialog.id_pengguna);
    const validationError = validatePenggunaInput({ ...dialog, isEdit });
    if (validationError) {
      toast.error(validationError);
      return;
    }
    setSaving(true);
    try {
      const payload = isEdit
        ? {
            nama: dialog.nama,
            email: dialog.email,
            ...(dialog.password ? { password: dialog.password } : {}),
          }
        : {
            nama: dialog.nama,
            email: dialog.email,
            password: dialog.password,
            role: dialog.role,
          };

      const res = await fetch(
        isEdit ? `/api/pengguna/${dialog.id_pengguna}` : "/api/pengguna",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan akun.");
      toast.success(`Akun pengguna ${isEdit ? "diperbarui" : "ditambahkan"}.`);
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
      const res = await fetch(`/api/pengguna/${deleteTarget.id_pengguna}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menghapus pengguna.");
      toast.success("Akun pengguna berhasil dihapus.");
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
      title="Kelola Pengguna"
      badge={`${rows.length} akun`}
      initialUser={initialUser}
      initialStats={initialStats}
      action={
        <Button
          size="sm"
          onClick={() =>
            setDialog({
              nama: "",
              email: "",
              password: "",
              role: "resepsionis",
            })
          }
        >
          <Plus className="size-4" />
          Tambah Pengguna
        </Button>
      }
    >
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 p-5">
          <div className="flex flex-wrap items-center gap-1.5">
            {ROLE_TABS.map((tab) => {
              const active = roleFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setRoleFilter(tab.value)}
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
              placeholder="Cari nama atau email..."
              className="h-9 pl-9 text-xs"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Pengguna</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Dibuat</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="py-8 text-center text-muted-foreground"
                >
                  Tidak ada akun staf atau tamu yang sesuai.
                </TableCell>
              </TableRow>
            ) : (
              paginated.rows.map((u) => {
                const badgeCfg = ROLE_BADGE[u.role] || {
                  label: u.role,
                  variant: "secondary",
                };
                return (
                  <TableRow key={u.id_pengguna}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-warm-cream text-xs font-semibold text-foreground">
                          {initials(u.nama)}
                        </span>
                        <span className="font-medium">{u.nama}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {u.email}
                    </TableCell>
                    <TableCell>
                      <Badge variant={badgeCfg.variant}>{badgeCfg.label}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground tabular-nums">
                      {formatTanggal(u.dibuat_pada)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setDialog({ ...u, password: "" })}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setDeleteTarget(u)}
                        >
                          <Trash2 className="size-3.5 text-destructive" />
                        </Button>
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
        open={Boolean(dialog)}
        onOpenChange={(open) => !open && setDialog(null)}
        title={
          dialog?.id_pengguna ? "Edit Akun Pengguna" : "Tambah Akun Staf / Tamu"
        }
      >
        {dialog && (
          <form onSubmit={savePengguna} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="usr-nama">Nama Lengkap (tanpa angka)</Label>
              <Input
                id="usr-nama"
                maxLength={150}
                value={dialog.nama}
                onChange={(e) =>
                  setDialog({
                    ...dialog,
                    nama: stripDigits(e.target.value, 150),
                  })
                }
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="usr-email">Email</Label>
              <Input
                id="usr-email"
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
              <Label htmlFor="usr-pass">
                {dialog.id_pengguna
                  ? "Kata Sandi Baru (opsional)"
                  : "Kata Sandi (min. 6 karakter)"}
              </Label>
              <Input
                id="usr-pass"
                type="password"
                value={dialog.password}
                onChange={(e) =>
                  setDialog({ ...dialog, password: e.target.value })
                }
                placeholder={
                  dialog.id_pengguna ? "Kosongkan jika tidak diubah" : "••••••"
                }
                required={!dialog.id_pengguna}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="usr-role">Role Akun</Label>
              {dialog.id_pengguna ? (
                <>
                  <Input
                    id="usr-role"
                    value={ROLE_BADGE[dialog.role]?.label || dialog.role}
                    readOnly
                    disabled
                    className="bg-muted capitalize"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Role akun tidak dapat diubah saat mengedit pengguna.
                  </p>
                </>
              ) : (
                <Select
                  id="usr-role"
                  value={dialog.role}
                  onChange={(e) =>
                    setDialog({ ...dialog, role: e.target.value })
                  }
                >
                  <option value="resepsionis">Staf (Resepsionis)</option>
                  <option value="pelanggan">Tamu (Pelanggan)</option>
                </Select>
              )}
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
        title={`Hapus akun ${deleteTarget?.nama || ""}?`}
        description="Akun staf atau tamu yang dihapus tidak akan bisa masuk lagi ke sistem."
        variant="destructive"
        confirmLabel="Hapus"
        loading={saving}
        onConfirm={confirmDelete}
      />
    </AdminShell>
  );
}

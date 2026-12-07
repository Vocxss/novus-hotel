"use client";

import { Navbar } from "@/components/navbar";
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
import { Select } from "@/components/ui/select";
import { formatRupiah, hitungMalam } from "@/lib/utils";
import {
  onlyDigits,
  stripDigits,
  validateReservasiInput,
} from "@/lib/validation";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Footer } from "../footer";

export function BookingClient({
  initialUser,
  initialRooms,
  initialRoomId,
  initialCheckin,
  initialCheckout,
}) {
  const [checkin, setCheckin] = useState(initialCheckin);
  const [checkout, setCheckout] = useState(initialCheckout);
  const [rooms, setRooms] = useState(initialRooms);
  const [idKamar, setIdKamar] = useState(() => {
    if (
      initialRoomId &&
      initialRooms.some((r) => String(r.id_kamar) === String(initialRoomId))
    ) {
      return String(initialRoomId);
    }
    return initialRooms[0] ? String(initialRooms[0].id_kamar) : "";
  });

  const [nik, setNik] = useState("");
  const [namaLengkap, setNamaLengkap] = useState("");
  const [email, setEmail] = useState("");
  const [noTelepon, setNoTelepon] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const skippedInitial = useRef(false);

  useEffect(() => {
    if (!skippedInitial.current) {
      skippedInitial.current = true;
      return;
    }
    if (!checkin || !checkout || hitungMalam(checkin, checkout) <= 0) return;
    fetch(`/api/kamar/available?checkin=${checkin}&checkout=${checkout}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setRooms(data);
          setIdKamar((curr) =>
            data.some((r) => String(r.id_kamar) === String(curr))
              ? curr
              : data[0]
                ? String(data[0].id_kamar)
                : "",
          );
        }
      })
      .catch(() => toast.error("Gagal memuat daftar kamar tersedia."));
  }, [checkin, checkout]);

  const selectedRoom = useMemo(
    () => rooms.find((r) => String(r.id_kamar) === String(idKamar)),
    [rooms, idKamar],
  );
  const malam = hitungMalam(checkin, checkout);
  const totalHarga = selectedRoom
    ? malam * Number(selectedRoom.harga_per_malam)
    : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    const validationError = validateReservasiInput({
      nik,
      nama_lengkap: namaLengkap,
      email,
      no_telepon: noTelepon,
      id_kamar: idKamar,
      tgl_checkin: checkin,
      tgl_checkout: checkout,
    });
    if (validationError) {
      toast.error(validationError);
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/reservasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nik,
          nama_lengkap: namaLengkap,
          email,
          no_telepon: noTelepon,
          id_kamar: Number(idKamar),
          tgl_checkin: checkin,
          tgl_checkout: checkout,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal membuat reservasi.");
      toast.success("Reservasi berhasil dibuat!");
      setReceipt({
        ...data.reservasi,
        room: selectedRoom,
        nama_lengkap: namaLengkap,
        malam,
      });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar initialUser={initialUser} />
      <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-10 sm:px-8">
        {receipt ? (
          <Card className="mx-auto max-w-xl animate-enter">
            <CardHeader>
              <div className="flex items-center gap-2 text-[#1d6b34]">
                <CheckCircle2 className="size-5" />
                <CardTitle className="text-xl">Reservasi Tercatat</CardTitle>
              </div>
              <CardDescription>
                Kode Reservasi{" "}
                <span className="font-mono font-semibold">
                  #{receipt.id_reservasi}
                </span>{" "}
                berstatus <Badge variant="warning">Dipesan</Badge>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="rounded-[16px] border border-border bg-warm-cream p-5 text-sm space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Nama Tamu</span>
                  <span className="font-medium">{receipt.nama_lengkap}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Kamar</span>
                  <span className="font-mono font-medium">
                    {receipt.room?.nomor_kamar} ({receipt.room?.nama_tipe})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Jadwal</span>
                  <span className="tabular-nums">
                    {checkin} → {checkout} ({receipt.malam} malam)
                  </span>
                </div>
                <div className="flex justify-between border-t border-border pt-3">
                  <span className="font-medium">
                    Total Tagihan (Tidak Lunas)
                  </span>
                  <span className="font-mono text-base font-bold tabular-nums">
                    {formatRupiah(receipt.total_harga)}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href="/">
                  <Button variant="outline">Kembali ke Beranda</Button>
                </Link>
                <Button
                  onClick={() => {
                    setReceipt(null);
                    setNik("");
                    setNamaLengkap("");
                    setEmail("");
                    setNoTelepon("");
                  }}
                >
                  Buat Reservasi Lain
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-normal tracking-display sm:text-5xl">
                Formulir Reservasi
              </h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Lengkapi data identitas tamu untuk mengunci kamar dan tarif
                menginap.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
              <Card>
                <CardHeader>
                  <CardTitle>Detail Pemesanan</CardTitle>
                  <CardDescription>
                    Satu transaksi reservasi berlaku untuk satu unit kamar.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="bk-checkin">Tanggal Check-In</Label>
                        <Input
                          id="bk-checkin"
                          type="date"
                          value={checkin}
                          onChange={(e) => setCheckin(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="bk-checkout">Tanggal Check-Out</Label>
                        <Input
                          id="bk-checkout"
                          type="date"
                          value={checkout}
                          onChange={(e) => setCheckout(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="bk-kamar">Unit Kamar Tersedia</Label>
                      <Select
                        id="bk-kamar"
                        value={idKamar}
                        onChange={(e) => setIdKamar(e.target.value)}
                        required
                      >
                        {rooms.length === 0 && (
                          <option value="">Tidak ada kamar tersedia</option>
                        )}
                        {rooms.map((r) => (
                          <option key={r.id_kamar} value={r.id_kamar}>
                            Kamar {r.nomor_kamar} — {r.nama_tipe} (
                            {formatRupiah(r.harga_per_malam)}
                            /malam)
                          </option>
                        ))}
                      </Select>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="bk-nik">NIK (16 digit angka)</Label>
                        <Input
                          id="bk-nik"
                          type="text"
                          inputMode="numeric"
                          maxLength={16}
                          value={nik}
                          onChange={(e) =>
                            setNik(onlyDigits(e.target.value, 16))
                          }
                          placeholder="317401xxxxxxxxxx"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="bk-nama">
                          Nama Lengkap (tanpa angka)
                        </Label>
                        <Input
                          id="bk-nama"
                          maxLength={150}
                          value={namaLengkap}
                          onChange={(e) =>
                            setNamaLengkap(stripDigits(e.target.value, 150))
                          }
                          placeholder="Sesuai kartu identitas"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="bk-email">Email</Label>
                        <Input
                          id="bk-email"
                          type="email"
                          maxLength={150}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="nama@email.com"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="bk-telp">No. Telepon / WhatsApp</Label>
                        <Input
                          id="bk-telp"
                          type="text"
                          inputMode="numeric"
                          maxLength={15}
                          value={noTelepon}
                          onChange={(e) =>
                            setNoTelepon(onlyDigits(e.target.value, 15))
                          }
                          placeholder="08xxxxxxxxxx"
                          required
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full"
                      size="lg"
                      disabled={submitting || !idKamar}
                    >
                      {submitting
                        ? "Memproses Reservasi..."
                        : "Konfirmasi Reservasi"}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card className="bg-obsidian text-white border-obsidian lg:sticky lg:top-24">
                <CardHeader>
                  <CardTitle className="text-white">Ringkasan Biaya</CardTitle>
                  <CardDescription className="text-white/65">
                    Harga historis dikunci otomatis saat transaksi dibuat.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-white/65">Kamar Dipilih</span>
                    <span className="font-medium">
                      {selectedRoom
                        ? `${selectedRoom.nomor_kamar} (${selectedRoom.nama_tipe})`
                        : "-"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/65">Tarif / Malam</span>
                    <span className="font-mono tabular-nums">
                      {selectedRoom
                        ? formatRupiah(selectedRoom.harga_per_malam)
                        : "-"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/65">Durasi Menginap</span>
                    <span className="tabular-nums">{malam} malam</span>
                  </div>
                  <div className="flex justify-between border-t border-white/15 pt-4 text-base font-bold">
                    <span>Total Tagihan</span>
                    <span className="font-mono text-accent tabular-nums">
                      {formatRupiah(totalHarga)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

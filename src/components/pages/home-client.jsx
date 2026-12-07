"use client";

import { Navbar } from "@/components/navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { canAccess } from "@/lib/auth";
import { formatRupiah, hitungMalam } from "@/lib/utils";
import { onlyDigits } from "@/lib/validation";
import {
  BedDouble,
  Calendar,
  Check,
  Layers,
  MapPin,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Footer } from "../footer";

function getRoomImage(namaTipe = "") {
  const lower = namaTipe.toLowerCase();
  if (lower.includes("suite") || lower.includes("family"))
    return "/images/room-suite.jpg";
  if (lower.includes("deluxe")) return "/images/room-deluxe.jpg";
  return "/images/room-standard.jpg";
}

export function HomeClient({
  initialUser,
  initialTipeList,
  initialRooms,
  initialCheckin,
  initialCheckout,
}) {
  const [tipeList] = useState(initialTipeList);
  const [availableRooms, setAvailableRooms] = useState(initialRooms);
  const [loadingRooms, setLoadingRooms] = useState(false);

  const [checkin, setCheckin] = useState(initialCheckin);
  const [checkout, setCheckout] = useState(initialCheckout);
  const [idTipe, setIdTipe] = useState("all");
  const [kapasitas, setKapasitas] = useState("");

  async function searchAvailability(e) {
    e.preventDefault();
    if (!checkin || !checkout || hitungMalam(checkin, checkout) <= 0) {
      toast.error("Tanggal check-out harus lebih besar dari tanggal check-in.");
      return;
    }
    setLoadingRooms(true);
    try {
      const params = new URLSearchParams({ checkin, checkout });
      if (idTipe && idTipe !== "all") params.set("id_tipe", idTipe);
      if (kapasitas) params.set("kapasitas", kapasitas);
      const res = await fetch(`/api/kamar/available?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mencari kamar.");
      setAvailableRooms(data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoadingRooms(false);
    }
  }

  const malam = hitungMalam(checkin, checkout);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar initialUser={initialUser} />

      <main className="mx-auto w-full max-w-[1360px] flex-1 space-y-16 px-4 py-10 sm:px-8 sm:py-12">
        <section className="animate-enter space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h1 className="text-4xl font-normal tracking-display text-foreground sm:text-6xl leading-none">
              Temukan kamar terbaik Anda
            </h1>
            <p className="max-w-sm text-sm text-muted-foreground">
              Ketersediaan real-time anti-bentrok untuk setiap unit Novus Hotel.
            </p>
          </div>

          <div className="relative overflow-hidden rounded-[20px] border border-border/80 bg-card">
            <div className="relative h-[340px] w-full sm:h-[420px]">
              <Image
                src="/images/hero-hotel.jpg"
                alt="Interior ruang utama Novus Hotel"
                fill
                priority
                className="object-cover"
              />
              <div className="absolute inset-0 bg-black/15" />

              <div className="absolute inset-0 flex items-center justify-center p-4 sm:p-8">
                <form
                  onSubmit={searchAvailability}
                  className="grid w-full max-w-4xl grid-cols-1 gap-2 rounded-[24px] border border-border/90 bg-card/95 p-3 backdrop-blur-md md:grid-cols-[1fr_1fr_1fr_0.8fr_auto] md:items-center md:rounded-full md:p-2"
                >
                  <label className="flex items-center gap-2.5 rounded-full px-3.5 py-2 hover:bg-muted/60">
                    <Calendar className="size-4 shrink-0 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] text-muted-foreground">
                        Check-In
                      </div>
                      <input
                        type="date"
                        value={checkin}
                        onChange={(e) => setCheckin(e.target.value)}
                        required
                        className="w-full bg-transparent text-xs font-medium text-foreground outline-none"
                      />
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 rounded-full px-3.5 py-2 md:border-l md:border-border/80 hover:bg-muted/60">
                    <Calendar className="size-4 shrink-0 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] text-muted-foreground">
                        Check-Out
                      </div>
                      <input
                        type="date"
                        value={checkout}
                        onChange={(e) => setCheckout(e.target.value)}
                        required
                        className="w-full bg-transparent text-xs font-medium text-foreground outline-none"
                      />
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 rounded-full px-3.5 py-2 md:border-l md:border-border/80 hover:bg-muted/60">
                    <SlidersHorizontal className="size-4 shrink-0 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] text-muted-foreground">
                        Tipe Kamar
                      </div>
                      <select
                        value={idTipe}
                        onChange={(e) => setIdTipe(e.target.value)}
                        className="w-full bg-transparent text-xs font-medium text-foreground outline-none"
                      >
                        <option value="all">Semua Tipe</option>
                        {tipeList.map((t) => (
                          <option key={t.id_tipe} value={t.id_tipe}>
                            {t.nama_tipe}
                          </option>
                        ))}
                      </select>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 rounded-full px-3.5 py-2 md:border-l md:border-border/80 hover:bg-muted/60">
                    <Users className="size-4 shrink-0 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] text-muted-foreground">
                        Tamu
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="Bebas"
                        value={kapasitas}
                        onChange={(e) =>
                          setKapasitas(onlyDigits(e.target.value, 2))
                        }
                        className="w-full bg-transparent text-xs font-medium text-foreground placeholder:text-muted-foreground outline-none"
                      />
                    </div>
                  </label>

                  <Button
                    type="submit"
                    size="lg"
                    className="h-11 px-7"
                    disabled={loadingRooms}
                  >
                    <Search className="size-4" />
                    {loadingRooms ? "Mencari..." : "Cari"}
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-normal tracking-editorial sm:text-[34px] leading-tight">
                Akomodasi Tersedia
              </h2>
              {malam > 0 && (
                <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                  {availableRooms.length} unit tersedia untuk {malam} malam (
                  {checkin} → {checkout})
                </p>
              )}
            </div>
            <Badge variant="ember">
              {availableRooms.length} unit siap dipesan
            </Badge>
          </div>

          {loadingRooms ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-[390px] w-full rounded-[20px]" />
              ))}
            </div>
          ) : availableRooms.length === 0 ? (
            <Card className="p-10 text-center">
              <p className="text-sm text-muted-foreground">
                Tidak ada unit kamar yang tersedia pada rentang tanggal atau
                filter tersebut.
              </p>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {availableRooms.map((room) => (
                <Card
                  key={room.id_kamar}
                  className="group flex flex-col overflow-hidden p-3.5 transition-colors hover:border-foreground/30"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[16px] bg-muted">
                    <Image
                      src={getRoomImage(room.nama_tipe)}
                      alt={`Kamar ${room.nomor_kamar} ${room.nama_tipe}`}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-card/95 px-2.5 py-0.5 font-mono text-xs font-medium text-foreground">
                      #{room.nomor_kamar}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between pt-4 px-1">
                    <div className="space-y-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <div>
                          <span className="font-mono text-xl font-bold tracking-editorial text-foreground tabular-nums">
                            {formatRupiah(room.harga_per_malam)}
                          </span>
                          <span className="ml-1 text-xs text-muted-foreground">
                            / malam
                          </span>
                        </div>
                        <span className="text-xs font-mono text-muted-foreground tabular-nums">
                          {formatRupiah(
                            Number(room.harga_per_malam) * (malam || 1),
                          )}{" "}
                          total
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <MapPin className="size-3.5 shrink-0" />
                        <span>
                          {room.nama_tipe} · Kamar {room.nomor_kamar}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant="success">
                          <Check className="size-3" />
                          Tersedia
                        </Badge>
                        <Badge variant="secondary">
                          <ShieldCheck className="size-3" />
                          Harga Terkunci
                        </Badge>
                      </div>

                      <div className="flex items-center gap-4 border-t border-border/70 pt-3 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Users className="size-3.5" />
                          {room.kapasitas} tamu
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Layers className="size-3.5" />
                          Lantai {room.lantai}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <BedDouble className="size-3.5" />
                          {room.nama_tipe}
                        </span>
                      </div>
                    </div>

                    <div className="pt-4">
                      {!initialUser ||
                      canAccess(initialUser.role, "/booking") ? (
                        <Link
                          href={`/booking?id_kamar=${room.id_kamar}&checkin=${checkin}&checkout=${checkout}`}
                          className="block"
                        >
                          <Button className="w-full" size="default">
                            Pesan Kamar Ini
                          </Button>
                        </Link>
                      ) : (
                        <Button
                          className="w-full"
                          size="default"
                          variant="outline"
                          disabled
                        >
                          Khusus Pelanggan
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-6 pb-8">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 className="text-2xl font-normal tracking-editorial sm:text-[34px] leading-tight">
              Katalog Tipe Kamar
            </h2>
            <span className="text-sm text-muted-foreground">
              {tipeList.length} kategori terstandarisasi
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {tipeList.map((t) => (
              <Card
                key={t.id_tipe}
                className="flex flex-col justify-between p-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-medium tracking-editorial">
                      {t.nama_tipe}
                    </h3>
                    <Badge
                      variant={t.unit_tersedia > 0 ? "success" : "secondary"}
                    >
                      {t.unit_tersedia}/{t.total_unit} Ready
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {t.deskripsi}
                  </p>
                </div>
                <div className="mt-5 flex items-baseline justify-between border-t border-border/70 pt-4">
                  <span className="font-mono text-base font-bold tabular-nums">
                    {formatRupiah(t.harga_per_malam)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Maks {t.kapasitas} tamu
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </section>
      </main>
      <Footer/>
    </div>
  );
}

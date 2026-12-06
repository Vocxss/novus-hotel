const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DIGITS_RE = /^\d+$/;
const ROOM_NO_RE = /^[A-Za-z0-9-]{1,20}$/;

const ROOM_STATUSES = new Set(["Tersedia", "Terisi", "Maintenance"]);
const PAY_METHODS = new Set(["Tunai", "Transfer Bank", "QRIS", "Kartu Kredit"]);
const PAY_STATUSES = new Set(["Tidak Lunas", "Lunas"]);
const MANAGED_ROLES = new Set(["pelanggan", "resepsionis"]);

export function onlyDigits(value, maxLength) {
  const cleaned = String(value ?? "").replace(/\D/g, "");
  return maxLength ? cleaned.slice(0, maxLength) : cleaned;
}

export function stripDigits(value, maxLength) {
  const cleaned = String(value ?? "").replace(/\d/g, "");
  return maxLength ? cleaned.slice(0, maxLength) : cleaned;
}

export function cleanRoomNumber(value) {
  return String(value ?? "")
    .replace(/[^A-Za-z0-9-]/g, "")
    .toUpperCase()
    .slice(0, 20);
}

export function parseStrictInt(value) {
  if (typeof value === "number") {
    return Number.isInteger(value) ? value : null;
  }
  const str = String(value ?? "").trim();
  if (!DIGITS_RE.test(str)) return null;
  const num = Number(str);
  return Number.isSafeInteger(num) ? num : null;
}

export function validatePositiveInt(value, label, { min = 1, max } = {}) {
  const num = parseStrictInt(value);
  if (num === null)
    return `${label} harus berupa angka bulat tanpa huruf atau simbol.`;
  if (num < min) return `${label} minimal ${min}.`;
  if (max && num > max) return `${label} maksimal ${max}.`;
  return null;
}

export function validateNonNegativeInt(value, label) {
  const num = parseStrictInt(value);
  if (num === null)
    return `${label} harus berupa angka bulat tanpa huruf atau simbol.`;
  if (num < 0) return `${label} tidak boleh negatif.`;
  return null;
}

export function validateDateRange(checkin, checkout) {
  if (
    !DATE_RE.test(String(checkin || "")) ||
    !DATE_RE.test(String(checkout || ""))
  ) {
    return "Format tanggal check-in dan check-out tidak valid.";
  }
  if (checkout <= checkin) {
    return "Tanggal check-out harus lebih besar dari tanggal check-in (minimal 1 malam).";
  }
  return null;
}

export function validateTamuInput({ nik, nama_lengkap, email, no_telepon }) {
  const cleanNik = String(nik ?? "").trim();
  if (!/^\d{16}$/.test(cleanNik)) {
    return "NIK harus terdiri dari tepat 16 digit angka.";
  }
  const cleanName = String(nama_lengkap ?? "").trim();
  if (cleanName.length < 2 || cleanName.length > 150 || /\d/.test(cleanName)) {
    return "Nama lengkap minimal 2 karakter dan tidak boleh mengandung angka.";
  }
  const cleanEmail = String(email ?? "")
    .trim()
    .toLowerCase();
  if (!EMAIL_RE.test(cleanEmail) || cleanEmail.length > 150) {
    return "Format email tidak valid.";
  }
  const cleanPhone = String(no_telepon ?? "").trim();
  if (!/^\d{9,15}$/.test(cleanPhone)) {
    return "No. telepon harus berupa 9–15 digit angka.";
  }
  return null;
}

export function validateTipeKamarInput({
  nama_tipe,
  harga_per_malam,
  kapasitas,
}) {
  const name = String(nama_tipe ?? "").trim();
  if (name.length < 2 || name.length > 100) {
    return "Nama tipe kamar harus 2–100 karakter.";
  }
  return (
    validatePositiveInt(harga_per_malam, "Harga per malam", { min: 1 }) ||
    validatePositiveInt(kapasitas, "Kapasitas tamu", { min: 1, max: 20 })
  );
}

export function validateKamarInput({
  id_tipe,
  nomor_kamar,
  lantai,
  status_kamar = "Tersedia",
}) {
  const tipeErr = validatePositiveInt(id_tipe, "Tipe kamar", { min: 1 });
  if (tipeErr) return tipeErr;
  const nomor = String(nomor_kamar ?? "").trim();
  if (!ROOM_NO_RE.test(nomor)) {
    return "Nomor kamar hanya boleh berisi huruf, angka, atau tanda hubung (maks 20 karakter).";
  }
  const lantaiErr = validatePositiveInt(lantai, "Lantai", { min: 1, max: 99 });
  if (lantaiErr) return lantaiErr;
  if (!ROOM_STATUSES.has(status_kamar)) {
    return "Status kamar tidak valid.";
  }
  return null;
}

export function validateReservasiInput({
  nik,
  nama_lengkap,
  email,
  no_telepon,
  id_kamar,
  tgl_checkin,
  tgl_checkout,
}) {
  return (
    validateDateRange(tgl_checkin, tgl_checkout) ||
    validatePositiveInt(id_kamar, "Unit kamar", { min: 1 }) ||
    validateTamuInput({ nik, nama_lengkap, email, no_telepon })
  );
}

export function validatePembayaranInput({
  id_reservasi,
  jumlah_bayar,
  metode_bayar,
  status_bayar,
}) {
  const resvErr = validatePositiveInt(id_reservasi, "ID Reservasi", { min: 1 });
  if (resvErr) return resvErr;
  const amtErr = validateNonNegativeInt(jumlah_bayar, "Jumlah bayar");
  if (amtErr) return amtErr;
  if (!PAY_METHODS.has(metode_bayar)) return "Metode pembayaran tidak valid.";
  if (!PAY_STATUSES.has(status_bayar)) return "Status pembayaran tidak valid.";
  if (status_bayar === "Lunas" && parseStrictInt(jumlah_bayar) <= 0) {
    return `Jumlah bayar harus lebih dari 0 untuk status ${status_bayar}.`;
  }
  return null;
}

export function validatePenggunaInput({
  nama,
  email,
  password,
  role,
  isEdit = false,
}) {
  const cleanName = String(nama ?? "").trim();
  if (cleanName.length < 2 || cleanName.length > 150 || /\d/.test(cleanName)) {
    return "Nama pengguna minimal 2 karakter dan tidak boleh mengandung angka.";
  }
  const cleanEmail = String(email ?? "")
    .trim()
    .toLowerCase();
  if (!EMAIL_RE.test(cleanEmail) || cleanEmail.length > 150) {
    return "Format email tidak valid.";
  }
  if (!isEdit) {
    if (String(password ?? "").length < 6) {
      return "Kata sandi minimal 6 karakter.";
    }
    if (!MANAGED_ROLES.has(role)) {
      return "Role pengguna hanya boleh pelanggan atau resepsionis.";
    }
  } else if (password && String(password).length < 6) {
    return "Kata sandi baru minimal 6 karakter.";
  }
  return null;
}

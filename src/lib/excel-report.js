import ExcelJS from "exceljs";

const IDR_FMT = '"Rp "#,##0';

function styleHeaderRow(row) {
  row.font = { bold: true, color: { argb: "FFFFFFFF" } };
  row.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF181411" },
  };
  row.alignment = { vertical: "middle" };
  row.height = 24;
}

function formatDate(val) {
  if (!val) return "-";
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? String(val) : d.toISOString().slice(0, 10);
}

export async function buildHotelReportBuffer({
  laporan,
  tipeList,
  kamarList,
  tamuList,
  penggunaList,
  reservasiList,
}) {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Novus Hotel";
  wb.created = new Date();

  const summary = wb.addWorksheet("Ringkasan Keuangan");
  summary.columns = [
    { header: "Metrik", key: "label", width: 32 },
    { header: "Nilai", key: "value", width: 24 },
  ];
  styleHeaderRow(summary.getRow(1));

  const r = laporan?.ringkasan || {};
  const revRow = summary.addRow({
    label: "Total Pendapatan (Lunas)",
    value: Number(r.total_pendapatan || 0),
  });
  revRow.getCell("value").numFmt = IDR_FMT;

  summary.addRows([
    { label: "Kamar Tersedia", value: Number(r.kamar_tersedia || 0) },
    { label: "Kamar Terisi", value: Number(r.kamar_terisi || 0) },
    { label: "Kamar Maintenance", value: Number(r.kamar_maintenance || 0) },
    { label: "Reservasi Aktif", value: Number(r.reservasi_aktif || 0) },
    { label: "Total Tipe Kamar", value: tipeList.length },
    { label: "Total Unit Kamar", value: kamarList.length },
    { label: "Total Tamu Terdaftar", value: tamuList.length },
    { label: "Total Akun Pengguna (Staf & Tamu)", value: penggunaList.length },
  ]);

  summary.addRow({});
  const typeHdr = summary.addRow([
    "Rekap Pendapatan per Tipe Kamar",
    "Transaksi",
    "Pendapatan Lunas",
  ]);
  styleHeaderRow(typeHdr);
  summary.getColumn(3).width = 24;
  for (const row of laporan?.per_tipe || []) {
    const added = summary.addRow([
      row.nama_tipe,
      Number(row.total_transaksi || 0),
      Number(row.total_pendapatan || 0),
    ]);
    added.getCell(3).numFmt = IDR_FMT;
  }

  summary.addRow({});
  const monthHdr = summary.addRow([
    "Rekap Pendapatan Bulanan",
    "Transaksi Lunas",
    "Total Pemasukan",
  ]);
  styleHeaderRow(monthHdr);
  for (const row of laporan?.per_bulan || []) {
    const added = summary.addRow([
      row.bulan,
      Number(row.total_transaksi || 0),
      Number(row.total_pendapatan || 0),
    ]);
    added.getCell(3).numFmt = IDR_FMT;
  }

  const txSheet = wb.addWorksheet("Transaksi & Keuangan");
  txSheet.columns = [
    { header: "ID", key: "id_reservasi", width: 8 },
    { header: "Nama Tamu", key: "nama_lengkap", width: 24 },
    { header: "NIK", key: "nik", width: 20 },
    { header: "Kamar", key: "nomor_kamar", width: 10 },
    { header: "Tipe", key: "nama_tipe", width: 16 },
    { header: "Check-In", key: "tgl_checkin", width: 14 },
    { header: "Check-Out", key: "tgl_checkout", width: 14 },
    { header: "Total Tagihan", key: "total_harga", width: 18 },
    { header: "Status Reservasi", key: "status_reservasi", width: 16 },
    { header: "Jumlah Bayar", key: "jumlah_bayar", width: 18 },
    { header: "Metode", key: "metode_bayar", width: 16 },
    { header: "Status Bayar", key: "status_bayar", width: 14 },
  ];
  styleHeaderRow(txSheet.getRow(1));
  for (const row of reservasiList) {
    const added = txSheet.addRow({
      id_reservasi: row.id_reservasi,
      nama_lengkap: row.nama_lengkap,
      nik: row.nik,
      nomor_kamar: row.nomor_kamar,
      nama_tipe: row.nama_tipe,
      tgl_checkin: formatDate(row.tgl_checkin),
      tgl_checkout: formatDate(row.tgl_checkout),
      total_harga: Number(row.total_harga || 0),
      status_reservasi: row.status_reservasi,
      jumlah_bayar: Number(row.jumlah_bayar || 0),
      metode_bayar: row.metode_bayar,
      status_bayar: row.status_bayar,
    });
    added.getCell("total_harga").numFmt = IDR_FMT;
    added.getCell("jumlah_bayar").numFmt = IDR_FMT;
  }

  const tipeSheet = wb.addWorksheet("Master Tipe Kamar");
  tipeSheet.columns = [
    { header: "ID", key: "id_tipe", width: 8 },
    { header: "Nama Tipe", key: "nama_tipe", width: 20 },
    { header: "Harga / Malam", key: "harga_per_malam", width: 18 },
    { header: "Kapasitas", key: "kapasitas", width: 12 },
    { header: "Unit Tersedia", key: "unit_tersedia", width: 14 },
    { header: "Total Unit", key: "total_unit", width: 12 },
    { header: "Fasilitas", key: "fasilitas", width: 34 },
    { header: "Deskripsi", key: "deskripsi", width: 42 },
  ];
  styleHeaderRow(tipeSheet.getRow(1));
  for (const row of tipeList) {
    const added = tipeSheet.addRow({
      ...row,
      harga_per_malam: Number(row.harga_per_malam || 0),
    });
    added.getCell("harga_per_malam").numFmt = IDR_FMT;
  }

  const kamarSheet = wb.addWorksheet("Master Kamar");
  kamarSheet.columns = [
    { header: "ID", key: "id_kamar", width: 8 },
    { header: "Nomor Kamar", key: "nomor_kamar", width: 14 },
    { header: "Tipe Kamar", key: "nama_tipe", width: 18 },
    { header: "Lantai", key: "lantai", width: 10 },
    { header: "Harga / Malam", key: "harga_per_malam", width: 18 },
    { header: "Status Kamar", key: "status_kamar", width: 16 },
  ];
  styleHeaderRow(kamarSheet.getRow(1));
  for (const row of kamarList) {
    const added = kamarSheet.addRow({
      ...row,
      harga_per_malam: Number(row.harga_per_malam || 0),
    });
    added.getCell("harga_per_malam").numFmt = IDR_FMT;
  }

  const tamuSheet = wb.addWorksheet("Master Tamu");
  tamuSheet.columns = [
    { header: "ID", key: "id_tamu", width: 8 },
    { header: "NIK", key: "nik", width: 20 },
    { header: "Nama Lengkap", key: "nama_lengkap", width: 26 },
    { header: "Email", key: "email", width: 28 },
    { header: "No. Telepon", key: "no_telepon", width: 18 },
    { header: "Total Reservasi", key: "total_reservasi", width: 16 },
  ];
  styleHeaderRow(tamuSheet.getRow(1));
  tamuSheet.addRows(tamuList);

  const userSheet = wb.addWorksheet("Master Pengguna");
  userSheet.columns = [
    { header: "ID", key: "id_pengguna", width: 8 },
    { header: "Nama", key: "nama", width: 24 },
    { header: "Email", key: "email", width: 28 },
    { header: "Role", key: "role", width: 14 },
    { header: "Dibuat Pada", key: "dibuat_pada", width: 16 },
  ];
  styleHeaderRow(userSheet.getRow(1));
  for (const row of penggunaList) {
    userSheet.addRow({
      id_pengguna: row.id_pengguna,
      nama: row.nama,
      email: row.email,
      role: row.role,
      dibuat_pada: formatDate(row.dibuat_pada),
    });
  }

  return wb.xlsx.writeBuffer();
}

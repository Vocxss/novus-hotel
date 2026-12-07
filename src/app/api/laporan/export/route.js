import { fail, handleError } from "@/lib/api";
import { ROLES, SESSION_COOKIE, verifySession } from "@/lib/auth";
import { buildHotelReportBuffer } from "@/lib/excel-report";
import {
  getKamarList,
  getLaporanRingkasan,
  getPenggunaList,
  getReservasiList,
  getTamuList,
  getTipeKamarList,
} from "@/lib/server-data";

export async function GET(request) {
  try {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const user = await verifySession(token);
    if (!user || user.role !== ROLES.ADMIN) {
      return fail(
        "Hanya admin yang diperbolehkan mengunduh laporan Excel.",
        403,
      );
    }

    const [
      laporan,
      tipeList,
      kamarList,
      tamuList,
      penggunaList,
      reservasiList,
    ] = await Promise.all([
      getLaporanRingkasan(),
      getTipeKamarList(),
      getKamarList(),
      getTamuList(),
      getPenggunaList(),
      getReservasiList(),
    ]);

    const buffer = await buildHotelReportBuffer({
      laporan,
      tipeList,
      kamarList,
      tamuList,
      penggunaList,
      reservasiList,
    });

    const stamp = new Date().toISOString().slice(0, 10);
    return new Response(buffer, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="laporan-novus-hotel-${stamp}.xlsx"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return handleError(err);
  }
}

import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import {
  ingestOfficialExternalDataset,
  OfficialDatasetInput,
  syncBmkgAndNotify,
  syncBnpbOrBpbdLiveSource,
} from "@/lib/services/officialDisasterSyncService";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function POST(req: NextRequest) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Autentikasi diperlukan.", "UNAUTHORIZED", 401);
    }

    const allowed =
      user.role === "admin" ||
      authorizeDbUser(user, "emergency_alert.create").allowed ||
      authorizeDbUser(user, "incident.manage").allowed;
    if (!allowed) {
      return apiFail(
        "Hanya Officer berwenang atau Super Admin yang dapat menjalankan sinkronisasi sumber resmi.",
        "FORBIDDEN",
        403
      );
    }

    const body = (await req.json().catch(() => ({}))) as {
      source?: "BMKG" | "BNPB" | "BPBD";
      mode?: "SYNC" | "DATASET";
      items?: OfficialDatasetInput[];
    };

    const source = body.source || "BMKG";
    if (!["BMKG", "BNPB", "BPBD"].includes(source)) {
      return apiFail("Sumber resmi harus BMKG, BNPB, atau BPBD.", "VALIDATION_ERROR", 400);
    }

    if (body.mode === "DATASET") {
      if (source === "BMKG") {
        return apiFail("Import dataset JSON dikhususkan untuk kanal BNPB atau BPBD.", "VALIDATION_ERROR", 400);
      }
      const res = await ingestOfficialExternalDataset(source, body.items || []);
      return apiOk(
        res,
        `${res.insertedAlerts.length} informasi resmi ${source} berhasil diimpor dan dinotifikasikan.`
      );
    }

    if (source === "BMKG") {
      const res = await syncBmkgAndNotify(true);
      return apiOk(
        res,
        res.success
          ? `Sinkronisasi BMKG selesai (${res.alerts.length} peringatan aktif, ${res.notificationsSent} notifikasi).`
          : "Sinkronisasi BMKG gagal mengambil peringatan aktif."
      );
    }

    const res = await syncBnpbOrBpbdLiveSource(source);
    return apiOk(res, res.message);
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal menyinkronkan sumber eksternal resmi",
      "INTERNAL_ERROR",
      400
    );
  }
}

import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  handleCorsOptions,
  requirePermission,
} from "@/lib/api/http";
import {
  createEmergencyAlertInDb,
  listEmergencyAlerts,
} from "@/lib/db/domains/communityDomain";
import { BmkgService } from "@/lib/services/bmkgService";
import { AlertUrgency, EmergencyAlertStatus } from "@/types/alerts";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const force = searchParams.get("sync") === "1" || searchParams.get("refresh") === "1";
  const incidentId = searchParams.get("incidentId") || undefined;
  const status = searchParams.get("status") || undefined;
  const urgency = searchParams.get("urgency") || undefined;

  const syncResult = await BmkgService.syncAlertsToSystem(force).catch(() => ({
    success: false,
    alerts: [] as never[],
    syncedCount: 0,
  }));

  try {
    const alerts = await listEmergencyAlerts({ incidentId, status, urgency });
    return apiOk(alerts, "Daftar peringatan darurat dimuat.", {
      sourceStatus: syncResult.success ? "LIVE" : "OFFLINE",
      syncedCount: syncResult.syncedCount,
    });
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat daftar peringatan darurat",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requirePermission(req, "emergency_alert.create");
    if ("response" in auth) return auth.response;

    const body = (await req.json()) as {
      incidentId?: string;
      title?: string;
      message?: string;
      targetArea?: string;
      urgency?: AlertUrgency;
      status?: EmergencyAlertStatus;
    };

    if (!body.title?.trim() || !body.message?.trim() || !body.targetArea?.trim()) {
      return apiFail(
        "Judul, pesan peringatan, dan area terdampak wajib diisi.",
        "VALIDATION_ERROR",
        400
      );
    }

    const created = await createEmergencyAlertInDb(
      {
        incidentId: body.incidentId || "",
        title: body.title.trim(),
        message: body.message.trim(),
        targetArea: body.targetArea.trim(),
        urgency: body.urgency || "HIGH",
        status: body.status || "DRAFT",
      },
      { id: auth.user.id, name: auth.user.name }
    );

    return apiOk(created, "Peringatan darurat berhasil dibuat.", undefined, 201);
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal membuat peringatan darurat",
      "INTERNAL_ERROR",
      500
    );
  }
}

import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  handleCorsOptions,
  requirePermission,
} from "@/lib/api/http";
import {
  getEmergencyAlertById,
  updateEmergencyAlertInDb,
} from "@/lib/db/domains/communityDomain";
import { AlertUrgency, EmergencyAlertStatus } from "@/types/alerts";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const alert = await getEmergencyAlertById(id);
    if (!alert) {
      return apiFail("Peringatan darurat tidak ditemukan.", "NOT_FOUND", 404);
    }
    return apiOk(alert, "Detail peringatan darurat dimuat.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat detail peringatan darurat",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requirePermission(req, "emergency_alert.create");
    if ("response" in auth) return auth.response;

    const { id } = await context.params;
    const body = (await req.json()) as {
      action?: "approve" | "send" | "resolve";
      title?: string;
      message?: string;
      targetArea?: string;
      urgency?: AlertUrgency;
      status?: EmergencyAlertStatus;
      resolutionNote?: string;
    };

    const updated = await updateEmergencyAlertInDb(id, body, {
      id: auth.user.id,
      name: auth.user.name,
    });
    if (!updated) {
      return apiFail("Peringatan darurat tidak ditemukan.", "NOT_FOUND", 404);
    }
    return apiOk(updated, "Peringatan darurat berhasil diperbarui.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memperbarui peringatan darurat",
      "INTERNAL_ERROR",
      500
    );
  }
}

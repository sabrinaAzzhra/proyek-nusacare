import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  requirePermission,
} from "@/lib/api/http";
import {
  getIncidentDetail,
  updateIncidentStatusInDb,
} from "@/lib/db/domains/civicDomain";
import { IncidentStatus } from "@/types/incidents";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const detail = await getIncidentDetail(id);
    if (!detail) {
      return apiFail("Insiden bencana tidak ditemukan.", "NOT_FOUND", 404);
    }
    return apiOk(detail, "Detail insiden dimuat.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat detail insiden",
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
    const auth = await requirePermission(req, "incident.manage");
    if ("response" in auth) return auth.response;

    const { id } = await context.params;
    const existing = await getIncidentDetail(id);
    if (!existing) {
      return apiFail("Insiden bencana tidak ditemukan.", "NOT_FOUND", 404);
    }

    const scopeCheck = authorizeDbUser(auth.user, "incident.manage", existing.scope);
    if (!scopeCheck.allowed) {
      return apiFail(scopeCheck.reason || "Akses ditolak untuk wilayah kasus ini.", "FORBIDDEN", 403);
    }

    const body = (await req.json()) as { status?: IncidentStatus; note?: string };
    if (!body.status) {
      return apiFail("Status baru wajib disertakan.", "VALIDATION_ERROR", 400);
    }

    const updated = await updateIncidentStatusInDb(id, body.status, auth.user, body.note);
    return apiOk(updated, "Status kasus bencana berhasil diperbarui.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memperbarui status insiden",
      "INTERNAL_ERROR",
      500
    );
  }
}

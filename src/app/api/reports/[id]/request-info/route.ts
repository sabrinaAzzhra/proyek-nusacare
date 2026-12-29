import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  requireAuthenticatedUser,
} from "@/lib/api/http";
import {
  getReportById,
  requestMoreInfoForReport,
} from "@/lib/db/domains/civicDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuthenticatedUser(req);
    if ("response" in auth) return auth.response;
    const { user } = auth;

    const { id } = await context.params;
    const existing = await getReportById(id);
    if (!existing) {
      return apiFail("Laporan tidak ditemukan.", "NOT_FOUND", 404);
    }

    const perm = authorizeDbUser(user, "evidence.request", existing.scope);
    if (!perm.allowed) {
      return apiFail(
        perm.reason || "Anda tidak memiliki izin untuk meminta informasi tambahan.",
        "FORBIDDEN",
        403
      );
    }

    const body = (await req.json().catch(() => ({}))) as {
      requestedEvidence?: string;
      deadline?: string;
    };
    if (!body.requestedEvidence?.trim()) {
      return apiFail("Rincian informasi tambahan wajib diisi.", "VALIDATION_ERROR", 400);
    }

    const updated = await requestMoreInfoForReport(
      id,
      { id: user.id, name: user.name },
      body.requestedEvidence,
      body.deadline
    );
    return apiOk(updated, "Permintaan informasi tambahan berhasil dikirim ke pelapor.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal mengirim permintaan informasi tambahan",
      "INTERNAL_ERROR",
      500
    );
  }
}

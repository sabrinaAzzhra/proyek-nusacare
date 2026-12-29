import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  requireAuthenticatedUser,
} from "@/lib/api/http";
import { getReportById, rejectCitizenReport } from "@/lib/db/domains/civicDomain";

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

    const perm = authorizeDbUser(user, "report.verify", existing.scope);
    if (!perm.allowed) {
      return apiFail(
        perm.reason || "Anda tidak memiliki izin untuk menolak laporan ini.",
        "FORBIDDEN",
        403
      );
    }

    const body = (await req.json().catch(() => ({}))) as { reason?: string };
    if (!body.reason?.trim()) {
      return apiFail("Alasan penolakan wajib diisi.", "VALIDATION_ERROR", 400);
    }

    const updated = await rejectCitizenReport(id, { id: user.id, name: user.name }, body.reason);
    return apiOk(updated, "Laporan telah ditolak.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal menolak laporan",
      "INTERNAL_ERROR",
      500
    );
  }
}

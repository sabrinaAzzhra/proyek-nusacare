import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  requireAuthenticatedUser,
} from "@/lib/api/http";
import { getReportById, verifyCitizenReport } from "@/lib/db/domains/civicDomain";
import { VerifiedLevel } from "@/types/reports";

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
        perm.reason || "Anda tidak memiliki izin atau kewenangan wilayah untuk memverifikasi laporan ini.",
        "FORBIDDEN",
        403
      );
    }

    const body = (await req.json().catch(() => ({}))) as {
      level?: VerifiedLevel;
      reason?: string;
      evacuationInstruction?: string;
      targetArea?: string;
    };

    const result = await verifyCitizenReport(
      id,
      { id: user.id, name: user.name, email: user.email },
      body
    );

    if (!result) {
      return apiFail("Laporan tidak ditemukan.", "NOT_FOUND", 404);
    }

    return apiOk(result, "Laporan berhasil diverifikasi dan diterbitkan.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memverifikasi laporan",
      "INTERNAL_ERROR",
      500
    );
  }
}

import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  requireAuthenticatedUser,
} from "@/lib/api/http";
import { getReportById } from "@/lib/db/domains/civicDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuthenticatedUser(req);
    if ("response" in auth) return auth.response;
    const { user } = auth;

    const { id } = await context.params;
    const report = await getReportById(id);
    if (!report) {
      return apiFail("Laporan tidak ditemukan.", "NOT_FOUND", 404);
    }

    const isOwner = report.reporter.id === user.id;
    const canReview =
      authorizeDbUser(user, "report.review", report.scope).allowed ||
      authorizeDbUser(user, "partner.verification", report.scope).allowed ||
      user.role === "admin";

    if (!isOwner && !canReview) {
      return apiFail(
        "Anda tidak memiliki izin untuk melihat detail laporan ini.",
        "FORBIDDEN",
        403
      );
    }

    return apiOk(report, "Detail laporan dimuat.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat detail laporan",
      "INTERNAL_ERROR",
      500
    );
  }
}

import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  requireAuthenticatedUser,
} from "@/lib/api/http";
import { appendReportEvidence, getReportById } from "@/lib/db/domains/civicDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const auth = await requireAuthenticatedUser(req);
    if ("response" in auth) return auth.response;
    const { user } = auth;

    const existing = await getReportById(id);
    if (!existing) {
      return apiFail("Laporan tidak ditemukan.", "NOT_FOUND", 404);
    }
    const isOwner = existing.reporter.id === user.id;
    const isOfficer = authorizeDbUser(user, "report.review", existing.scope).allowed || user.role === "admin";
    if (!isOwner && !isOfficer) {
      return apiFail("Anda hanya dapat menambahkan bukti pada laporan milik Anda sendiri.", "FORBIDDEN", 403);
    }

    const body = (await req.json().catch(() => ({}))) as {
      notes?: string;
      mediaFiles?: Array<{ fileName?: string; fileSize?: number; mimeType?: string; mediaUrl: string; caption?: string }>;
    };

    if (!body.notes?.trim() && (!body.mediaFiles || body.mediaFiles.length === 0)) {
      return apiFail(
        "Unggah minimal satu foto atau tuliskan catatan kondisi tambahan.",
        "VALIDATION_ERROR",
        400
      );
    }

    const updated = await appendReportEvidence(id, user, body);
    if (!updated) {
      return apiFail("Laporan tidak ditemukan.", "NOT_FOUND", 404);
    }
    return apiOk(updated, "Bukti tambahan berhasil dikirim ke petugas.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal mengunggah bukti tambahan",
      "INTERNAL_ERROR",
      500
    );
  }
}

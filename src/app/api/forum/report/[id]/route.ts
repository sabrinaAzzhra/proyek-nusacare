import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import { moderateForumReportInDb } from "@/lib/db/domains/communityDomain";
import { ModerationAction } from "@/types/forum";

const VALID_ACTIONS: ModerationAction[] = ["KEEP", "HIDE", "REMOVE", "ESCALATE"];

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Silakan login untuk memproses moderasi konten.", "UNAUTHORIZED", 401);
    }

    const canModerate =
      user.role === "admin" || authorizeDbUser(user, "forum.moderate").allowed;
    if (!canModerate) {
      return apiFail(
        "Hanya Officer atau Admin berwenang yang dapat melakukan tindakan moderasi.",
        "FORBIDDEN",
        403
      );
    }

    const { id } = await context.params;
    const body = (await req.json().catch(() => ({}))) as {
      action?: ModerationAction;
      note?: string;
    };

    if (!body.action || !VALID_ACTIONS.includes(body.action)) {
      return apiFail(
        "Tindakan moderasi harus berupa KEEP, HIDE, REMOVE, atau ESCALATE.",
        "VALIDATION_ERROR",
        400
      );
    }

    const updated = await moderateForumReportInDb(
      id,
      body.action,
      { id: user.id, name: user.name, role: user.role },
      body.note
    );

    if (!updated) {
      return apiFail("Laporan moderasi tidak ditemukan.", "NOT_FOUND", 404);
    }

    return apiOk(updated, `Tindakan moderasi ${body.action} berhasil diterapkan.`);
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memproses tindakan moderasi",
      "INTERNAL_ERROR",
      500
    );
  }
}

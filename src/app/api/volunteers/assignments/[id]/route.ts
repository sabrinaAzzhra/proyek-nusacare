import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import { updateVolunteerAssignmentStatus } from "@/lib/db/domains/reliefDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Silakan login untuk memperbarui penugasan.", "UNAUTHORIZED", 401);
    }

    const body = (await req.json().catch(() => ({}))) as {
      action?:
        | "CHECK_IN"
        | "START"
        | "CHECK_OUT"
        | "CANCEL"
        | "CHECKED_IN"
        | "IN_PROGRESS"
        | "CHECKED_OUT"
        | "COMPLETED"
        | "CANCELLED";
    };
    if (!body.action) {
      return apiFail("action (CHECK_IN / CHECK_OUT / CANCEL) wajib diisi.", "VALIDATION_ERROR", 400);
    }

    const canManageAll =
      user.role === "admin" ||
      authorizeDbUser(user, "volunteer.manage").allowed ||
      authorizeDbUser(user, "partner.volunteer").allowed;

    const updated = await updateVolunteerAssignmentStatus(
      id,
      { id: user.id, canManageAll },
      body.action
    );
    if (!updated) {
      return apiFail("Penugasan tidak ditemukan.", "NOT_FOUND", 404);
    }
    return apiOk(updated, "Status penugasan diperbarui.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memperbarui penugasan",
      "INTERNAL_ERROR",
      500
    );
  }
}

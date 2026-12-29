import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  requireAuthenticatedUser,
} from "@/lib/api/http";
import {
  getVolunteerApplicationById,
  reviewVolunteerApplicationInDb,
} from "@/lib/db/domains/reliefDomain";
import { VolunteerApplicationStatus } from "@/types/volunteers";
import { notifyVolunteerApplicationEvent } from "@/features/notifications/services/notificationDispatcher";

const ALLOWED_REVIEW_STATUSES: VolunteerApplicationStatus[] = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "WAITLISTED",
];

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
    const isOfficerOrAdmin =
      authorizeDbUser(user, "volunteer.manage").allowed ||
      authorizeDbUser(user, "partner.volunteer").allowed ||
      user.role === "admin";

    const dbApp = await getVolunteerApplicationById(id);
    if (!dbApp) {
      return apiFail("Pendaftaran relawan tidak ditemukan.", "NOT_FOUND", 404);
    }
    if (!isOfficerOrAdmin && dbApp.userId !== user.id) {
      return apiFail("Anda tidak berhak melihat pendaftaran ini.", "FORBIDDEN", 403);
    }
    return apiOk(dbApp, "Detail pendaftaran relawan dimuat.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat detail pendaftaran",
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
    const auth = await requireAuthenticatedUser(req);
    if ("response" in auth) return auth.response;
    const { user } = auth;

    if (!authorizeDbUser(user, "volunteer.manage").allowed) {
      return apiFail(
        "Hanya Officer berwenang yang dapat memproses pendaftaran relawan.",
        "FORBIDDEN",
        403
      );
    }

    const { id } = await context.params;
    const body = (await req.json().catch(() => ({}))) as {
      status?: VolunteerApplicationStatus;
      reviewNotes?: string;
    };

    if (!body.status || !ALLOWED_REVIEW_STATUSES.includes(body.status)) {
      return apiFail("Status review pendaftaran tidak valid.", "VALIDATION_ERROR", 400);
    }

    const updated = await reviewVolunteerApplicationInDb(id, body.status, body.reviewNotes);
    if (!updated) {
      return apiFail("Pendaftaran relawan tidak ditemukan.", "NOT_FOUND", 404);
    }

    try {
      await notifyVolunteerApplicationEvent(
        updated as Parameters<typeof notifyVolunteerApplicationEvent>[0],
        true
      );
    } catch {
      // Do not fail API response if notification dispatch encounters error
    }

    return apiOk(updated, "Status pendaftaran relawan diperbarui.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memperbarui status pendaftaran",
      "INTERNAL_ERROR",
      500
    );
  }
}

import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import {
  deleteNotification,
  updateNotificationStatus,
} from "@/lib/db/domains/communityDomain";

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
      return apiFail("Silakan login terlebih dahulu.", "UNAUTHORIZED", 401);
    }

    const { id } = await context.params;
    const body = (await req.json()) as {
      status?: "UNREAD" | "READ" | "ARCHIVED";
      read?: boolean;
      isRead?: boolean;
    };

    const nextStatus: "UNREAD" | "READ" | "ARCHIVED" =
      body.status === "ARCHIVED" || body.status === "READ" || body.status === "UNREAD"
        ? body.status
        : body.read === false || body.isRead === false
          ? "UNREAD"
          : "READ";

    const updated = await updateNotificationStatus(id, user.id, nextStatus);
    if (!updated) {
      return apiFail("Notifikasi tidak ditemukan.", "NOT_FOUND", 404);
    }
    return apiOk(updated, "Status notifikasi diperbarui.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memperbarui status notifikasi",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Silakan login terlebih dahulu.", "UNAUTHORIZED", 401);
    }

    const { id } = await context.params;
    const result = await deleteNotification(id, user.id);
    return apiOk(result, "Notifikasi berhasil dihapus.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal menghapus notifikasi",
      "INTERNAL_ERROR",
      500
    );
  }
}

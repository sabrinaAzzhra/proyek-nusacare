import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import {
  createUserNotification,
  listUserNotifications,
} from "@/lib/db/domains/communityDomain";
import {
  NotificationCategory,
  NotificationPriority,
  NotificationSourceType,
} from "@/types/notifications";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Silakan login untuk melihat notifikasi.", "UNAUTHORIZED", 401);
    }

    const status = req.nextUrl.searchParams.get("status") || undefined;
    const category = req.nextUrl.searchParams.get("category") || undefined;
    const data = await listUserNotifications(user.id, { status, category });
    return apiOk(data, "Daftar notifikasi dimuat.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat notifikasi",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Autentikasi diperlukan.", "UNAUTHORIZED", 401);
    }

    const body = (await req.json()) as {
      userId?: string;
      recipientRole?: string;
      category?: NotificationCategory;
      priority?: NotificationPriority;
      source?: string;
      externalId?: string;
      title?: string;
      message?: string;
      sourceType?: NotificationSourceType;
      sourceId?: string;
      deepLink?: string;
    };

    const targetUserId = body.userId?.trim() || user.id;
    const canDispatchToOthers =
      user.role === "admin" ||
      user.role === "officer" ||
      authorizeDbUser(user, "emergency_alert.create").allowed;

    if (targetUserId !== user.id && !canDispatchToOthers) {
      return apiFail(
        "Tidak memiliki izin mengirim notifikasi ke pengguna lain.",
        "FORBIDDEN",
        403
      );
    }

    if (!body.title?.trim() || !body.message?.trim()) {
      return apiFail("Judul dan isi notifikasi wajib diisi.", "VALIDATION_ERROR", 400);
    }

    const created = await createUserNotification({
      userId: targetUserId,
      recipientRole: body.recipientRole,
      category: body.category || "System Notification",
      priority: body.priority || "MEDIUM",
      source: body.source || "NusaCare System",
      externalId: body.externalId,
      title: body.title.trim(),
      message: body.message.trim(),
      sourceType: body.sourceType || "system",
      sourceId: body.sourceId || "",
      deepLink: body.deepLink || "/app",
    });

    return apiOk(created, "Notifikasi berhasil dibuat.", undefined, 201);
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal membuat notifikasi",
      "INTERNAL_ERROR",
      500
    );
  }
}

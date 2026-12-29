import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import {
  getDbNotificationPreferences,
  upsertDbNotificationPreferences,
} from "@/lib/db/domains/communityDomain";
import { NotificationPreference } from "@/types/notifications";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Silakan login terlebih dahulu.", "UNAUTHORIZED", 401);
    }
    const pref = await getDbNotificationPreferences(user.id);
    return apiOk(pref, "Preferensi notifikasi dimuat.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat preferensi notifikasi",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Silakan login terlebih dahulu.", "UNAUTHORIZED", 401);
    }

    const body = (await req.json()) as Partial<NotificationPreference> & {
      pushNotificationsEnabled?: boolean;
      emergencyAlerts?: boolean;
      reportStatusUpdates?: boolean;
      volunteerAssignments?: boolean;
    };

    const current = await getDbNotificationPreferences(user.id);
    const updated: NotificationPreference = {
      userId: user.id,
      inAppEnabled: body.inAppEnabled ?? body.pushNotificationsEnabled ?? current.inAppEnabled,
      emailEnabled: body.emailEnabled ?? current.emailEnabled,
      citizenReportEnabled:
        body.citizenReportEnabled ?? body.reportStatusUpdates ?? current.citizenReportEnabled,
      bmkgEnabled: body.bmkgEnabled ?? body.emergencyAlerts ?? current.bmkgEnabled,
      bnpbBpbdEnabled:
        body.bnpbBpbdEnabled ?? body.emergencyAlerts ?? current.bnpbBpbdEnabled,
      volunteerEnabled:
        body.volunteerEnabled ?? body.volunteerAssignments ?? current.volunteerEnabled,
      systemEnabled: body.systemEnabled ?? current.systemEnabled,
      updatedAt: new Date().toISOString(),
    };

    const saved = await upsertDbNotificationPreferences(updated);
    return apiOk(saved, "Preferensi notifikasi berhasil disimpan.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memperbarui preferensi notifikasi",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function PATCH(req: NextRequest) {
  return PUT(req);
}

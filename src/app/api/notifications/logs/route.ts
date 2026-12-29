import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import {
  listDbExternalSourceLogs,
  listDbNotificationLogs,
} from "@/lib/db/domains/communityDomain";
import { mockStore } from "@/lib/data/mockStore";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Autentikasi diperlukan.", "UNAUTHORIZED", 401);
    }

    const canAudit =
      user.role === "admin" ||
      user.role === "officer" ||
      authorizeDbUser(user, "audit.view").allowed;
    if (!canAudit) {
      return apiFail("Akses log notifikasi hanya untuk Officer atau Super Admin.", "FORBIDDEN", 403);
    }

    const mockDeliveryLogs = mockStore.getNotificationLogs();
    const mockSourceLogs = mockStore.getExternalSourceLogs();

    try {
      const [dbDelivery, dbSource] = await Promise.all([
        listDbNotificationLogs(50),
        listDbExternalSourceLogs(30),
      ]);
      return apiOk(
        {
          deliveryLogs: dbDelivery.length > 0 ? dbDelivery : mockDeliveryLogs,
          externalSourceLogs: dbSource.length > 0 ? dbSource : mockSourceLogs,
        },
        "Log pengiriman notifikasi dan integrasi sumber eksternal dimuat."
      );
    } catch {
      return apiOk(
        {
          deliveryLogs: mockDeliveryLogs,
          externalSourceLogs: mockSourceLogs,
        },
        "Log pengiriman notifikasi dimuat."
      );
    }
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat log notifikasi",
      "INTERNAL_ERROR",
      500
    );
  }
}

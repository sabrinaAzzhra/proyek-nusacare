import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import { listDbExternalSourceLogs } from "@/lib/db/domains/communityDomain";
import { mockStore } from "@/lib/data/mockStore";
import { getOfficialIntegrationStatus } from "@/lib/services/officialDisasterSyncService";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Autentikasi diperlukan.", "UNAUTHORIZED", 401);
    }

    const allowed =
      user.role === "admin" ||
      user.role === "officer" ||
      authorizeDbUser(user, "emergency_alert.create").allowed;
    if (!allowed) {
      return apiFail("Akses status integrasi hanya untuk Officer dan Super Admin.", "FORBIDDEN", 403);
    }

    const integrationStatus = getOfficialIntegrationStatus();
    const mockLogs = mockStore.getExternalSourceLogs();

    try {
      const dbLogs = await listDbExternalSourceLogs(30);
      return apiOk(
        {
          integrationStatus,
          logs: dbLogs.length > 0 ? dbLogs : mockLogs,
        },
        "Status integrasi dan log sumber resmi dimuat."
      );
    } catch {
      return apiOk(
        {
          integrationStatus,
          logs: mockLogs,
        },
        "Status integrasi dan log sumber resmi dimuat."
      );
    }
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat log integrasi sumber resmi",
      "INTERNAL_ERROR",
      500
    );
  }
}

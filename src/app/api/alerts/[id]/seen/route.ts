import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import { markEmergencyAlertSeen } from "@/lib/db/domains/communityDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await resolveAuthenticatedUser(req);
    const result = await markEmergencyAlertSeen(id, user?.id || "guest-viewer");
    if (!result) {
      return apiFail("Peringatan darurat tidak ditemukan.", "NOT_FOUND", 404);
    }
    return apiOk(result, "Status pembacaan peringatan diperbarui.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal menandai peringatan",
      "INTERNAL_ERROR",
      500
    );
  }
}

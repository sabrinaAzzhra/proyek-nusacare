import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import { markAllNotificationsRead } from "@/lib/db/domains/communityDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function POST(req: NextRequest) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Silakan login terlebih dahulu.", "UNAUTHORIZED", 401);
    }
    const result = await markAllNotificationsRead(user.id);
    return apiOk(result, "Semua notifikasi ditandai sudah dibaca.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memperbarui notifikasi",
      "INTERNAL_ERROR",
      500
    );
  }
}

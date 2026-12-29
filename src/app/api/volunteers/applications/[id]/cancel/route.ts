import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import { cancelVolunteerApplication } from "@/lib/db/domains/reliefDomain";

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
    if (!user) {
      return apiFail("Silakan login untuk membatalkan pendaftaran.", "UNAUTHORIZED", 401);
    }

    const updated = await cancelVolunteerApplication(id, user.id);
    if (!updated) {
      return apiFail("Pendaftaran relawan tidak ditemukan.", "NOT_FOUND", 404);
    }
    return apiOk(updated, "Pendaftaran relawan berhasil dibatalkan.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal membatalkan pendaftaran",
      "INTERNAL_ERROR",
      500
    );
  }
}

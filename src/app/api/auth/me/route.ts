import { NextRequest } from "next/server";
import { apiFail, apiOk, handleCorsOptions, resolveAuthenticatedUser } from "@/lib/api/http";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  const user = await resolveAuthenticatedUser(req);
  if (!user) {
    return apiFail("Sesi tidak aktif atau token tidak valid.", "UNAUTHORIZED", 401);
  }
  return apiOk(user, "Sesi pengguna terverifikasi.");
}

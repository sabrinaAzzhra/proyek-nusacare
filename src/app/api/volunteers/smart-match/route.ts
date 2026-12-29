import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import { getVolunteerSmartMatches } from "@/lib/db/domains/reliefDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const user = await resolveAuthenticatedUser(req);
    const matches = await getVolunteerSmartMatches(user);
    return apiOk(matches, "Rekomendasi kecocokan relawan dimuat.", { total: matches.length });
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal menghitung kecocokan relawan",
      "INTERNAL_ERROR",
      500
    );
  }
}

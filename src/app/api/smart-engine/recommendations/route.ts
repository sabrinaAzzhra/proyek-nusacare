import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import { getUserDashboardSummary } from "@/lib/db/domains/civicDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const user = await resolveAuthenticatedUser(req);
    const dashboard = await getUserDashboardSummary(user);
    return apiOk(dashboard.recommendations, "Rekomendasi cerdas pengguna dimuat.", {
      total: dashboard.recommendations.length,
    });
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat rekomendasi cerdas",
      "INTERNAL_ERROR",
      500
    );
  }
}

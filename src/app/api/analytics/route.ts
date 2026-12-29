import { NextRequest } from "next/server";
import { apiFail, apiOk, handleCorsOptions } from "@/lib/api/http";
import { getOperationalAnalytics } from "@/lib/db/domains/civicDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const region = sp.get("region") || undefined;
    const period = sp.get("period") || undefined;
    const disasterType = sp.get("disasterType") || undefined;

    const analytics = await getOperationalAnalytics({ region, period, disasterType });
    return apiOk(analytics, "Statistik analitik dampak dimuat.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat data analitik",
      "INTERNAL_ERROR",
      500
    );
  }
}

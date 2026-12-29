import { NextRequest } from "next/server";
import { apiFail, apiOk, handleCorsOptions } from "@/lib/api/http";
import { getAidSummaryFromDb } from "@/lib/db/domains/reliefDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const incidentId = req.nextUrl.searchParams.get("incidentId") || undefined;
    const summary = await getAidSummaryFromDb(incidentId);
    return apiOk(summary, "Ringkasan statistik bantuan dimuat.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat ringkasan bantuan",
      "INTERNAL_ERROR",
      500
    );
  }
}

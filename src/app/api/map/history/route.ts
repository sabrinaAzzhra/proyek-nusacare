import { NextRequest } from "next/server";
import { apiFail, apiOk, handleCorsOptions } from "@/lib/api/http";
import { getDisasterHistoryMapFromDb } from "@/lib/db/domains/civicDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const disasterType = sp.get("disasterType") || undefined;
    const riskLevel = sp.get("riskLevel") || undefined;
    const status = sp.get("status") || undefined;
    const search = sp.get("search") || undefined;
    const includeArchived = sp.get("includeArchived") !== "false";

    const result = await getDisasterHistoryMapFromDb({
      disasterType,
      riskLevel,
      status,
      includeArchived,
      search,
    });

    return apiOk(result, "Peta riwayat bencana & penilaian risiko BNPB/InaRISK dimuat.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat peta riwayat bencana",
      "INTERNAL_ERROR",
      500
    );
  }
}

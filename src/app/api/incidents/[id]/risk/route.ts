import { NextRequest } from "next/server";
import { apiFail, apiOk, handleCorsOptions } from "@/lib/api/http";
import { getIncidentRiskDetailFromDb } from "@/lib/db/domains/civicDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const risk = await getIncidentRiskDetailFromDb(id);
    if (!risk) {
      return apiFail("Insiden bencana tidak ditemukan.", "NOT_FOUND", 404);
    }
    return apiOk(risk, "Hasil penilaian risiko BNPB/InaRISK dimuat.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal menghitung penilaian risiko insiden",
      "INTERNAL_ERROR",
      500
    );
  }
}

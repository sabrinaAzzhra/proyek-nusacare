import { NextRequest } from "next/server";
import { apiFail, apiOk, handleCorsOptions } from "@/lib/api/http";
import { getVolunteerOpportunityById } from "@/lib/db/domains/reliefDomain";
import { toPublicVolunteerOpportunity } from "@/features/volunteers/utils";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const opportunity = await getVolunteerOpportunityById(id);
    if (!opportunity) {
      return apiFail("Kegiatan relawan tidak ditemukan.", "NOT_FOUND", 404);
    }
    return apiOk(toPublicVolunteerOpportunity(opportunity), "Detail kegiatan relawan dimuat.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat detail peluang relawan",
      "INTERNAL_ERROR",
      500
    );
  }
}

import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  handleCorsOptions,
  requirePermission,
} from "@/lib/api/http";
import {
  createDonationCampaignInDb,
  listDonationCampaigns,
} from "@/lib/db/domains/reliefDomain";
import { CreateDonationCampaignDTO } from "@/types/donations";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const campaigns = await listDonationCampaigns({
      incidentId: sp.get("incidentId") || undefined,
      status: sp.get("status") || undefined,
      search: sp.get("search") || undefined,
    });
    return apiOk(campaigns, "Daftar informasi & transparansi kampanye donasi dimuat.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat kampanye donasi",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requirePermission(req, "donation_campaign.create");
    if ("response" in auth) return auth.response;

    const body = (await req.json()) as Partial<CreateDonationCampaignDTO>;
    if (!body.incidentId?.trim() || !body.title?.trim() || !body.description?.trim()) {
      return apiFail(
        "incidentId, title, dan description kampanye wajib diisi.",
        "VALIDATION_ERROR",
        400
      );
    }

    const created = await createDonationCampaignInDb(
      {
        incidentId: body.incidentId.trim(),
        title: body.title.trim(),
        description: body.description.trim(),
        disasterType: body.disasterType,
        category: body.category,
        location: body.location,
        imageUrl: body.imageUrl,
        targetAmount: Number(body.targetAmount || 0),
        purpose: body.purpose || body.description,
        beneficiaryDescription: body.beneficiaryDescription || "Warga terdampak bencana",
        startDate: body.startDate || new Date().toISOString(),
        endDate: body.endDate || new Date(Date.now() + 30 * 86400 * 1000).toISOString(),
        status: body.status || "ACTIVE",
        transparencySummary: body.transparencySummary,
        needsBreakdown: body.needsBreakdown,
        bankAccounts: body.bankAccounts,
      },
      { id: auth.user.id, name: auth.user.name, role: auth.user.role }
    );

    return apiOk(created, "Kampanye transparansi donasi berhasil dibuat.", undefined, 201);
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal membuat kampanye donasi",
      "INTERNAL_ERROR",
      500
    );
  }
}

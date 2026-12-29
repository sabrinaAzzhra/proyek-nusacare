import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import {
  addCampaignUpdateInDb,
  createFundAllocationInDb,
  createFundUsageInDb,
  getDonationCampaignDetail,
  recordVerifiedFundReceiptInDb,
  updateDonationCampaignInDb,
} from "@/lib/db/domains/reliefDomain";
import {
  CampaignNeedItem,
  CampaignUpdateItem,
  CreateCampaignUpdateDTO,
  CreateFundAllocationDTO,
  CreateFundUsageDTO,
  DonationCampaignStatus,
  RecordVerifiedFundReceiptDTO,
} from "@/types/donations";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const detail = await getDonationCampaignDetail(id);
    if (!detail) {
      return apiFail("Kampanye donasi tidak ditemukan.", "NOT_FOUND", 404);
    }
    return apiOk(detail, "Detail transparansi kampanye donasi dimuat.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat detail kampanye donasi",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Autentikasi diperlukan.", "UNAUTHORIZED", 401);
    }

    const canManage =
      authorizeDbUser(user, "donation_campaign.manage").allowed ||
      authorizeDbUser(user, "donation_finance.manage").allowed;
    if (!canManage) {
      return apiFail("Hanya Officer/Admin berwenang yang dapat memperbarui kampanye.", "FORBIDDEN", 403);
    }

    const { id } = await context.params;
    const body = (await req.json()) as {
      action?: "add_update" | "record_receipt" | "add_allocation" | "add_usage";
      title?: string;
      description?: string;
      disasterType?: string;
      category?: string;
      location?: string;
      imageUrl?: string;
      targetAmount?: number;
      purpose?: string;
      beneficiaryDescription?: string;
      status?: DonationCampaignStatus;
      transparencySummary?: string;
      needsBreakdown?: CampaignNeedItem[];
      updates?: CampaignUpdateItem[];
      update?: CreateCampaignUpdateDTO;
      receipt?: Omit<RecordVerifiedFundReceiptDTO, "campaignId">;
      allocation?: Omit<CreateFundAllocationDTO, "campaignId">;
      usage?: Omit<CreateFundUsageDTO, "campaignId">;
    };

    const officer = { id: user.id, name: user.name, role: user.role };

    if (body.action === "add_update" && body.update) {
      const updated = await addCampaignUpdateInDb(id, body.update, officer);
      if (!updated) return apiFail("Kampanye tidak ditemukan.", "NOT_FOUND", 404);
      return apiOk(updated, "Pembaruan transparansi kampanye ditambahkan.");
    }

    if (body.action === "record_receipt" && body.receipt) {
      const updated = await recordVerifiedFundReceiptInDb(
        { ...body.receipt, campaignId: id },
        officer
      );
      if (!updated) return apiFail("Kampanye tidak ditemukan.", "NOT_FOUND", 404);
      return apiOk(updated, "Penerimaan dana terverifikasi dicatat.");
    }

    if (body.action === "add_allocation" && body.allocation) {
      const allocation = await createFundAllocationInDb(
        { ...body.allocation, campaignId: id },
        officer
      );
      if (!allocation) return apiFail("Kampanye tidak ditemukan.", "NOT_FOUND", 404);
      return apiOk(allocation, "Alokasi dana kampanye berhasil dicatat.");
    }

    if (body.action === "add_usage" && body.usage) {
      const usage = await createFundUsageInDb({ ...body.usage, campaignId: id }, officer);
      if (!usage) return apiFail("Kampanye tidak ditemukan.", "NOT_FOUND", 404);
      return apiOk(usage, "Laporan penggunaan dana berhasil dicatat.");
    }

    const updated = await updateDonationCampaignInDb(id, {
      title: body.title,
      description: body.description,
      disasterType: body.disasterType,
      category: body.category,
      location: body.location,
      imageUrl: body.imageUrl,
      targetAmount: body.targetAmount,
      purpose: body.purpose,
      beneficiaryDescription: body.beneficiaryDescription,
      status: body.status,
      transparencySummary: body.transparencySummary,
      needsBreakdown: body.needsBreakdown,
      updates: body.updates,
    });

    if (!updated) {
      return apiFail("Kampanye donasi tidak ditemukan.", "NOT_FOUND", 404);
    }

    return apiOk(updated, "Kampanye transparansi donasi berhasil diperbarui.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memperbarui kampanye donasi",
      "INTERNAL_ERROR",
      500
    );
  }
}

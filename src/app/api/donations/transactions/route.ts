import { NextRequest } from "next/server";
import {
  apiCorsJson,
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import {
  createDonationTransaction,
  DuplicateEventDonationError,
  InactiveCampaignError,
  listDonationTransactions,
  listPublicCampaignDonations,
} from "@/lib/db/domains/reliefDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const user = await resolveAuthenticatedUser(req);
    const sp = req.nextUrl.searchParams;
    const mine = sp.get("mine") === "true" || sp.get("scope") === "mine";
    const isPublic = sp.get("public") === "true";
    const campaignId = sp.get("campaignId") || undefined;
    const status = sp.get("status") || undefined;

    if (isPublic && campaignId) {
      const publicItems = await listPublicCampaignDonations(campaignId, user?.id);
      return apiOk(publicItems, "Riwayat donasi event dimuat.", {
        total: publicItems.length,
      });
    }

    if (!user) {
      return apiFail("Silakan login terlebih dahulu.", "UNAUTHORIZED", 401);
    }

    if (mine) {
      const mineItems = await listDonationTransactions({
        donorId: user.id,
        campaignId,
        status,
      });
      return apiOk(mineItems, "Riwayat donasi akun Anda dimuat.", {
        total: mineItems.length,
      });
    }

    const canAuditFinance =
      authorizeDbUser(user, "donation_finance.manage").allowed ||
      authorizeDbUser(user, "audit.view").allowed;

    if (!canAuditFinance) {
      const mineItems = await listDonationTransactions({
        donorId: user.id,
        campaignId,
        status,
      });
      return apiOk(mineItems, "Riwayat donasi akun Anda dimuat.", {
        total: mineItems.length,
      });
    }

    const transactions = await listDonationTransactions({
      campaignId,
      status,
    });
    return apiOk(transactions, "Catatan historis dana kampanye dimuat.", {
      total: transactions.length,
    });
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat catatan dana",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Silakan login terlebih dahulu untuk berdonasi.", "UNAUTHORIZED", 401);
    }

    const body = (await req.json().catch(() => ({}))) as {
      campaignId?: string;
      amount?: number;
      nominal?: number;
      paymentMethod?: string;
      isAnonymous?: boolean;
      prayerNotes?: string;
      notes?: string;
      supportNote?: string;
    };

    const campaignId = (body.campaignId || "").trim();
    const amount = Number(body.amount ?? body.nominal ?? 0);
    const paymentMethod = (body.paymentMethod || "QRIS").trim();

    if (!campaignId) {
      return apiFail("Kampanye donasi wajib dipilih.", "VALIDATION_ERROR", 400);
    }
    if (!Number.isFinite(amount) || amount < 10000) {
      return apiFail("Nominal donasi minimal Rp 10.000.", "VALIDATION_ERROR", 400);
    }

    const created = await createDonationTransaction(user, {
      campaignId,
      amount,
      paymentMethod,
      isAnonymous: Boolean(body.isAnonymous),
      prayerNotes: body.prayerNotes ?? body.supportNote ?? body.notes,
      notes: body.notes ?? body.supportNote ?? body.prayerNotes,
    });

    if (!created) {
      return apiFail("Kampanye donasi tidak ditemukan.", "NOT_FOUND", 404);
    }

    return apiOk(created, "Transaksi donasi berhasil dibuat.", undefined, 201);
  } catch (err: unknown) {
    if (err instanceof DuplicateEventDonationError) {
      return apiCorsJson(
        {
          success: false,
          message: "Kamu sudah melakukan donasi untuk event ini.",
          code: "DUPLICATE_EVENT_DONATION",
          error_code: "DUPLICATE_EVENT_DONATION",
          existingTransaction: err.existingTransaction,
        },
        409
      );
    }
    if (err instanceof InactiveCampaignError) {
      return apiFail(err.message, "CAMPAIGN_INACTIVE", 400);
    }
    return apiFail(
      err instanceof Error ? err.message : "Gagal membuat transaksi donasi",
      "INTERNAL_ERROR",
      500
    );
  }
}

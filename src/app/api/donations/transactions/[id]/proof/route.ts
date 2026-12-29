import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import {
  getDonationTransactionById,
  submitCitizenPaymentConfirmation,
} from "@/lib/db/domains/reliefDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Autentikasi diperlukan.", "UNAUTHORIZED", 401);
    }

    const { id } = await context.params;
    const tx = await getDonationTransactionById(id);
    if (!tx) {
      return apiFail("Transaksi donasi tidak ditemukan.", "NOT_FOUND", 404);
    }

    const canAudit =
      authorizeDbUser(user, "donation_finance.manage").allowed || user.role === "admin";
    const isOwner = tx.donorId === user.id;
    if (!isOwner && !canAudit) {
      return apiFail("Anda tidak berhak mengunggah bukti transaksi ini.", "FORBIDDEN", 403);
    }

    const body = (await req.json().catch(() => ({}))) as {
      proofUrl?: string;
      autoVerify?: boolean;
    };
    const proofUrl = (body.proofUrl || "").trim();
    if (!proofUrl) {
      return apiFail("URL bukti pembayaran wajib disertakan.", "VALIDATION_ERROR", 400);
    }

    const updated = await submitCitizenPaymentConfirmation(id, proofUrl, {
      id: user.id,
      name: user.name,
      role: user.role,
    });
    return apiOk(
      updated,
      "Bukti pembayaran tersimpan. Status transaksi kini menunggu verifikasi petugas."
    );
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal mengunggah bukti pembayaran donasi",
      "INTERNAL_ERROR",
      500
    );
  }
}

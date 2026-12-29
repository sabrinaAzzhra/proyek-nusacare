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
  verifyDonationTransactionByAdminOrOfficer,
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
      return apiFail("Autentikasi petugas diperlukan.", "UNAUTHORIZED", 401);
    }

    const canVerify =
      user.role === "admin" || authorizeDbUser(user, "donation_finance.manage").allowed;
    if (!canVerify) {
      return apiFail(
        "Hanya Admin atau Officer berwenang yang dapat memverifikasi pembayaran donasi.",
        "FORBIDDEN",
        403
      );
    }

    const { id } = await context.params;
    const tx = await getDonationTransactionById(id);
    if (!tx) {
      return apiFail("Transaksi donasi tidak ditemukan.", "NOT_FOUND", 404);
    }

    const body = (await req.json().catch(() => ({}))) as {
      decision?: string;
      status?: string;
      note?: string;
      reason?: string;
    };

    const rawDecision = (body.decision || body.status || "").toUpperCase();
    let decision: "APPROVE" | "REJECT" | null = null;
    if (["APPROVE", "APPROVED", "SUCCESS", "PAID", "VALID"].includes(rawDecision)) {
      decision = "APPROVE";
    } else if (["REJECT", "REJECTED", "INVALID", "DENY"].includes(rawDecision)) {
      decision = "REJECT";
    }

    if (!decision) {
      return apiFail(
        "Keputusan verifikasi harus APPROVE atau REJECT.",
        "VALIDATION_ERROR",
        400
      );
    }

    const updated = await verifyDonationTransactionByAdminOrOfficer(
      id,
      { id: user.id, name: user.name, role: user.role },
      decision,
      body.note || body.reason
    );

    return apiOk(
      updated,
      decision === "APPROVE"
        ? "Pembayaran donasi disetujui (SUCCESS)."
        : "Pembayaran donasi ditolak (REJECTED)."
    );
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memverifikasi transaksi donasi",
      "INTERNAL_ERROR",
      500
    );
  }
}

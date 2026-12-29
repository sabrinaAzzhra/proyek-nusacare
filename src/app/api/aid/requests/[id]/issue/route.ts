import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import { getAidRequestDetail, reportAidDeliveryIssue } from "@/lib/db/domains/reliefDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Silakan login untuk melaporkan kendala pengiriman.", "UNAUTHORIZED", 401);
    }

    const existing = await getAidRequestDetail(id);
    if (!existing) {
      return apiFail("Permohonan bantuan tidak ditemukan.", "NOT_FOUND", 404);
    }

    const isOwner = existing.requesterId === user.id;
    const isStaff =
      user.role === "admin" ||
      authorizeDbUser(user, "aid.manage").allowed ||
      authorizeDbUser(user, "partner.distribution").allowed ||
      authorizeDbUser(user, "partner.aid_fulfillment").allowed;

    if (!isOwner && !isStaff) {
      return apiFail("Anda tidak berhak melaporkan kendala untuk permohonan pengguna lain.", "FORBIDDEN", 403);
    }

    const body = (await req.json().catch(() => ({}))) as {
      note?: string;
      proofUrl?: string;
    };
    if (!body.note?.trim()) {
      return apiFail("Deskripsi kendala pengiriman wajib diisi.", "VALIDATION_ERROR", 400);
    }

    const updated = await reportAidDeliveryIssue(id, user, {
      note: body.note,
      proofUrl: body.proofUrl,
    });
    if (!updated) {
      return apiFail("Permohonan bantuan tidak ditemukan.", "NOT_FOUND", 404);
    }
    return apiOk(updated, "Kendala pengiriman berhasil dilaporkan ke koordinator logistik.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal melaporkan kendala",
      "INTERNAL_ERROR",
      500
    );
  }
}

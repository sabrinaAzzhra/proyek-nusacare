import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import { confirmAidReceived, getAidRequestDetail } from "@/lib/db/domains/reliefDomain";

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
      return apiFail("Silakan login untuk mengonfirmasi penerimaan bantuan.", "UNAUTHORIZED", 401);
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
      return apiFail("Anda tidak berhak mengonfirmasi permohonan milik pengguna lain.", "FORBIDDEN", 403);
    }

    const body = (await req.json().catch(() => ({}))) as {
      note?: string;
      proofUrl?: string;
    };

    const updated = await confirmAidReceived(id, user, body);
    if (!updated) {
      return apiFail("Permohonan bantuan tidak ditemukan.", "NOT_FOUND", 404);
    }
    return apiOk(updated, "Penerimaan bantuan logistik telah dikonfirmasi.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal mengonfirmasi penerimaan",
      "INTERNAL_ERROR",
      500
    );
  }
}

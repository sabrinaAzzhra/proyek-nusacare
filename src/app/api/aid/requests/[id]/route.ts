import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  AuthenticatedDbUser,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import {
  assignAidDeliveryInDb,
  cancelAidRequestInDb,
  deliverAidInDb,
  getAidRequestDetail,
  matchAidRequestInDb,
  rejectAidRequestInDb,
  requestAidInfoInDb,
  reviewAidRequestInDb,
  reviseAidRequestInDb,
  startAidDeliveryInDb,
  verifyAidRequestInDb,
} from "@/lib/db/domains/reliefDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

function canManageAidWorkflow(user: AuthenticatedDbUser): boolean {
  if (user.role === "admin") return true;
  if (user.role !== "officer") return false;
  return authorizeDbUser(user, "aid.manage").allowed;
}

function canOperateDeliveryTracking(user: AuthenticatedDbUser): boolean {
  return (
    canManageAidWorkflow(user) ||
    authorizeDbUser(user, "aid_tracking.update").allowed ||
    authorizeDbUser(user, "partner.distribution").allowed ||
    authorizeDbUser(user, "partner.aid_fulfillment").allowed
  );
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await resolveAuthenticatedUser(req);
    const detail = await getAidRequestDetail(id);
    if (!detail) {
      return apiFail("Permohonan bantuan tidak ditemukan.", "NOT_FOUND", 404);
    }
    const sanitized = !user && detail.requesterRole === "User"
      ? { ...detail, requesterName: "Warga Terdampak" }
      : detail;
    return apiOk(sanitized, "Detail permohonan bantuan & pelacakan dimuat.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat detail bantuan",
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
    const { id } = await context.params;
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Silakan login untuk memperbarui permohonan bantuan.", "UNAUTHORIZED", 401);
    }

    const body = (await req.json().catch(() => ({}))) as {
      action?: string;
      description?: string;
      quantity?: number;
      location?: string;
      urgencyReason?: string;
      revisionNote?: string;
      attachmentUrl?: string;
      reason?: string;
      source?: string;
      courier?: string;
      proofUrl?: string;
    };

    const action = (body.action || "").trim().toLowerCase();
    if (!action) {
      return apiFail("Aksi pembaruan permohonan bantuan wajib ditentukan.", "VALIDATION_ERROR", 400);
    }

    if (action === "revise") {
      const res = await reviseAidRequestInDb(id, user, {
        description: body.description,
        quantity: body.quantity,
        location: body.location,
        urgencyReason: body.urgencyReason,
        revisionNote: body.revisionNote,
        attachmentUrl: body.attachmentUrl,
      });
      if (res.error === "NOT_FOUND") {
        return apiFail("Permohonan bantuan tidak ditemukan.", "NOT_FOUND", 404);
      }
      if (res.error === "FORBIDDEN") {
        return apiFail("Anda hanya dapat merevisi permohonan milik Anda sendiri.", "FORBIDDEN", 403);
      }
      if (res.error === "INVALID_STATUS") {
        return apiFail("Permohonan dengan status saat ini tidak dapat direvisi.", "INVALID_STATUS", 400);
      }
      return apiOk(res.data, "Revisi permohonan bantuan berhasil disimpan.");
    }

    if (action === "cancel") {
      const res = await cancelAidRequestInDb(id, user, body.reason);
      if (res.error === "NOT_FOUND") {
        return apiFail("Permohonan bantuan tidak ditemukan.", "NOT_FOUND", 404);
      }
      if (res.error === "FORBIDDEN") {
        return apiFail("Anda hanya dapat membatalkan permohonan milik Anda sendiri.", "FORBIDDEN", 403);
      }
      if (res.error === "INVALID_STATUS") {
        return apiFail("Permohonan yang sudah selesai atau dibatalkan tidak dapat dibatalkan ulang.", "INVALID_STATUS", 400);
      }
      return apiOk(res.data, "Permohonan bantuan berhasil dibatalkan.");
    }

    if (["review", "verify", "reject", "request_info", "match", "assign"].includes(action)) {
      if (!canManageAidWorkflow(user)) {
        return apiFail("Anda tidak memiliki izin verifikasi atau pengelolaan logistik.", "FORBIDDEN", 403);
      }

      if (action === "review") {
        const updated = await reviewAidRequestInDb(id, user);
        if (!updated) return apiFail("Permohonan bantuan tidak ditemukan.", "NOT_FOUND", 404);
        return apiOk(updated, "Permohonan bantuan ditandai sedang ditinjau.");
      }
      if (action === "verify") {
        const updated = await verifyAidRequestInDb(id, user);
        if (!updated) return apiFail("Permohonan bantuan tidak ditemukan.", "NOT_FOUND", 404);
        return apiOk(updated, "Permohonan bantuan berhasil diverifikasi.");
      }
      if (action === "request_info") {
        const note = (body.revisionNote || body.reason || "").trim();
        if (!note) {
          return apiFail("Catatan informasi tambahan / revisi wajib diisi.", "VALIDATION_ERROR", 400);
        }
        const updated = await requestAidInfoInDb(id, user, note);
        if (!updated) return apiFail("Permohonan bantuan tidak ditemukan.", "NOT_FOUND", 404);
        return apiOk(updated, "Permintaan revisi / informasi tambahan dikirim ke pemohon.");
      }
      if (action === "reject") {
        if (!body.reason?.trim()) {
          return apiFail("Alasan penolakan permohonan wajib diisi.", "VALIDATION_ERROR", 400);
        }
        const updated = await rejectAidRequestInDb(id, user, body.reason);
        if (!updated) return apiFail("Permohonan bantuan tidak ditemukan.", "NOT_FOUND", 404);
        return apiOk(updated, "Permohonan bantuan ditolak.");
      }
      if (action === "match") {
        if (!body.source?.trim()) {
          return apiFail("Sumber gudang atau logistik wajib diisi.", "VALIDATION_ERROR", 400);
        }
        const updated = await matchAidRequestInDb(id, user, body.source);
        if (!updated) return apiFail("Permohonan bantuan tidak ditemukan.", "NOT_FOUND", 404);
        return apiOk(updated, "Sumber logistik berhasil dicocokkan.");
      }
      if (action === "assign") {
        if (!body.courier?.trim()) {
          return apiFail("Nama kurir atau armada pengantar wajib diisi.", "VALIDATION_ERROR", 400);
        }
        const updated = await assignAidDeliveryInDb(id, user, body.courier);
        if (!updated) return apiFail("Permohonan bantuan tidak ditemukan.", "NOT_FOUND", 404);
        return apiOk(updated, "Kurir pengiriman berhasil ditugaskan.");
      }
    }

    if (action === "start_delivery" || action === "deliver") {
      if (!canOperateDeliveryTracking(user)) {
        return apiFail("Anda tidak memiliki izin operasi penyaluran logistik.", "FORBIDDEN", 403);
      }
      if (action === "start_delivery") {
        const updated = await startAidDeliveryInDb(id, user);
        if (!updated) return apiFail("Permohonan bantuan tidak ditemukan.", "NOT_FOUND", 404);
        return apiOk(updated, "Pengiriman logistik dimulai.");
      }
      const updated = await deliverAidInDb(id, user, body.proofUrl);
      if (!updated) return apiFail("Permohonan bantuan tidak ditemukan.", "NOT_FOUND", 404);
      return apiOk(updated, "Bantuan logistik ditandai telah tiba.");
    }

    return apiFail(`Aksi "${action}" tidak dikenali.`, "VALIDATION_ERROR", 400);
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memperbarui permohonan bantuan",
      "INTERNAL_ERROR",
      500
    );
  }
}

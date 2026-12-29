import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import {
  deleteDonationTransactionByAdmin,
  getDonationTransactionById,
} from "@/lib/db/domains/reliefDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Autentikasi petugas diperlukan.", "UNAUTHORIZED", 401);
    }

    const { id } = await context.params;
    const tx = await getDonationTransactionById(id);
    if (!tx) {
      return apiFail("Catatan dana tidak ditemukan.", "NOT_FOUND", 404);
    }

    const canAudit =
      authorizeDbUser(user, "donation_finance.manage").allowed ||
      authorizeDbUser(user, "audit.view").allowed;
    const isOwner = tx.donorId === user.id;

    if (!canAudit && !isOwner) {
      return apiFail(
        "Anda tidak memiliki akses ke transaksi donasi milik akun lain.",
        "FORBIDDEN",
        403
      );
    }
    return apiOk(tx, "Detail transaksi donasi dimuat.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat catatan dana",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Autentikasi administrator diperlukan.", "UNAUTHORIZED", 401);
    }

    const canManage =
      user.role === "admin" || authorizeDbUser(user, "donation_finance.manage").allowed;
    if (!canManage) {
      return apiFail(
        "Hanya administrator berwenang yang dapat menghapus transaksi donasi.",
        "FORBIDDEN",
        403
      );
    }

    const { id } = await context.params;
    const body = (await req.json().catch(() => ({}))) as { reason?: string };
    const deleted = await deleteDonationTransactionByAdmin(
      id,
      { id: user.id, name: user.name, role: user.role },
      body.reason
    );
    if (!deleted) {
      return apiFail("Transaksi donasi tidak ditemukan.", "NOT_FOUND", 404);
    }

    return apiOk(deleted, "Transaksi donasi berhasil dihapus dan dicatat di audit log.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal menghapus transaksi donasi",
      "INTERNAL_ERROR",
      500
    );
  }
}

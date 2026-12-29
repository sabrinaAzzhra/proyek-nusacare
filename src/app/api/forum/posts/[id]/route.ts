import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import {
  deleteForumPost,
  getForumPostDetail,
  updateForumPost,
  updateForumPostStatusInDb,
} from "@/lib/db/domains/communityDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await resolveAuthenticatedUser(req);
    const wantsHidden = req.nextUrl.searchParams.get("includeHidden") === "true";
    const canModerate = Boolean(
      user && (user.role === "admin" || authorizeDbUser(user, "forum.moderate").allowed)
    );
    const detail = await getForumPostDetail(id, user?.id, wantsHidden && canModerate);
    if (!detail) {
      return apiFail("Diskusi tidak ditemukan.", "NOT_FOUND", 404);
    }
    return apiOk(detail, "Detail diskusi forum dimuat.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat detail diskusi",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Silakan login terlebih dahulu.", "UNAUTHORIZED", 401);
    }

    const body = (await req.json().catch(() => ({}))) as {
      title?: string;
      content?: string;
      category?: string;
    };
    const result = await updateForumPost(id, user, body);
    if ("error" in result && result.error) {
      return apiFail(result.error, "FORUM_UPDATE_ERROR", result.status);
    }
    return apiOk(result.post, "Diskusi diperbarui.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memperbarui diskusi",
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
    const { id } = await context.params;
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Silakan login terlebih dahulu.", "UNAUTHORIZED", 401);
    }
    const result = await deleteForumPost(id, user);
    if ("error" in result && result.error) {
      return apiFail(result.error, "FORUM_DELETE_ERROR", result.status);
    }
    return apiOk(result, "Diskusi berhasil dihapus.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal menghapus diskusi",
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
      return apiFail("Silakan login terlebih dahulu.", "UNAUTHORIZED", 401);
    }
    const canModerate =
      user.role === "admin" || authorizeDbUser(user, "forum.moderate").allowed;
    if (!canModerate) {
      return apiFail(
        "Hanya Petugas/Admin berwenang yang dapat mengubah status moderasi diskusi.",
        "FORBIDDEN",
        403
      );
    }

    const body = (await req.json().catch(() => ({}))) as {
      status?: "PUBLISHED" | "HIDDEN" | "REMOVED";
    };
    if (!body.status || !["PUBLISHED", "HIDDEN", "REMOVED"].includes(body.status)) {
      return apiFail("Status moderasi diskusi tidak valid.", "VALIDATION_ERROR", 400);
    }

    const updated = await updateForumPostStatusInDb(id, body.status, user);
    if (!updated) {
      return apiFail("Diskusi tidak ditemukan.", "NOT_FOUND", 404);
    }
    return apiOk(updated, "Status diskusi diperbarui.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memperbarui status diskusi",
      "INTERNAL_ERROR",
      500
    );
  }
}

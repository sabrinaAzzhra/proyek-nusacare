import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import { addForumComment, getForumPostDetail } from "@/lib/db/domains/communityDomain";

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
    return apiOk(detail.comments, "Komentar diskusi dimuat.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat komentar",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Silakan login untuk mengirim komentar.", "UNAUTHORIZED", 401);
    }

    const body = (await req.json().catch(() => ({}))) as { content?: string };
    if (!body.content?.trim()) {
      return apiFail("Isi komentar tidak boleh kosong.", "VALIDATION_ERROR", 400);
    }

    const comment = await addForumComment(id, user, body.content);
    if (!comment) {
      return apiFail("Diskusi tidak ditemukan atau sudah dihapus.", "NOT_FOUND", 404);
    }
    return apiOk(comment, "Komentar berhasil dikirim.", undefined, 201);
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal mengirim komentar",
      "INTERNAL_ERROR",
      500
    );
  }
}

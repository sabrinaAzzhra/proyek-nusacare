import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import { createForumPost, listForumPosts } from "@/lib/db/domains/communityDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const user = await resolveAuthenticatedUser(req);
    const sp = req.nextUrl.searchParams;
    const mine = sp.get("mine") === "true";
    if (mine && !user) {
      return apiFail("Silakan login untuk melihat diskusi Anda.", "UNAUTHORIZED", 401);
    }

    const wantsHidden = sp.get("includeHidden") === "true";
    const canModerate = Boolean(
      user && (user.role === "admin" || authorizeDbUser(user, "forum.moderate").allowed)
    );

    const posts = await listForumPosts({
      category: sp.get("category") || undefined,
      incidentId: sp.get("incidentId") || undefined,
      authorId: mine ? user?.id : sp.get("authorId") || undefined,
      search: sp.get("search") || undefined,
      currentUserId: user?.id,
      includeHidden: wantsHidden && canModerate,
    });
    return apiOk(posts, "Daftar diskusi forum dimuat.", { total: posts.length });
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat forum komunitas",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Silakan login untuk membuat diskusi baru.", "UNAUTHORIZED", 401);
    }

    const body = (await req.json().catch(() => ({}))) as {
      title?: string;
      content?: string;
      category?: string;
      incidentId?: string;
      incidentTitle?: string;
      locationTag?: string;
      attachmentName?: string;
      attachments?: string[];
    };

    if (!body.title?.trim() || !body.content?.trim()) {
      return apiFail("Judul dan isi diskusi wajib diisi.", "VALIDATION_ERROR", 400);
    }

    const post = await createForumPost(user, {
      title: body.title,
      content: body.content,
      category: body.category || "DISKUSI_UMUM",
      incidentId: body.incidentId,
      incidentTitle: body.incidentTitle,
      locationTag: body.locationTag,
      attachmentName: body.attachmentName,
      attachments: body.attachments,
    });

    return apiOk(post, "Diskusi berhasil dipublikasikan.", undefined, 201);
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal membuat postingan forum",
      "INTERNAL_ERROR",
      500
    );
  }
}

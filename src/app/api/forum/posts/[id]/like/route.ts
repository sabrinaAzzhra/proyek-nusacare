import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import { toggleForumLike } from "@/lib/db/domains/communityDomain";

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
      return apiFail("Silakan login untuk menyukai diskusi.", "UNAUTHORIZED", 401);
    }

    const result = await toggleForumLike(id, user.id);
    if (!result) {
      return apiFail("Diskusi tidak ditemukan.", "NOT_FOUND", 404);
    }
    return apiOk(result, result.liked ? "Diskusi disukai." : "Suka dibatalkan.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal mengubah status suka",
      "INTERNAL_ERROR",
      500
    );
  }
}

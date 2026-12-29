import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import { deleteForumComment } from "@/lib/db/domains/communityDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string; commentId: string }> }
) {
  try {
    const { commentId } = await context.params;
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Silakan login terlebih dahulu.", "UNAUTHORIZED", 401);
    }

    const result = await deleteForumComment(commentId, user);
    if ("error" in result && result.error) {
      return apiFail(result.error, "COMMENT_DELETE_ERROR", result.status);
    }
    return apiOk(result, "Komentar dihapus.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal menghapus komentar",
      "INTERNAL_ERROR",
      500
    );
  }
}

import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import { ensureUserSchemaReady } from "@/lib/db/migrations";
import { query } from "@/lib/db/mysql";
import { hashPassword, verifyPassword } from "@/lib/auth/password";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function POST(req: NextRequest) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Sesi pengguna tidak ditemukan.", "UNAUTHORIZED", 401);
    }
    await ensureUserSchemaReady();

    const body = (await req.json().catch(() => ({}))) as {
      currentPassword?: string;
      newPassword?: string;
    };
    const currentPassword = body.currentPassword || "";
    const newPassword = body.newPassword || "";

    if (!currentPassword || newPassword.length < 8) {
      return apiFail(
        "Kata sandi lama wajib diisi dan kata sandi baru minimal 8 karakter.",
        "VALIDATION_ERROR",
        400
      );
    }

    const rows = await query<{ id: string; password_hash: string | null }[]>(
      "SELECT id, password_hash FROM users WHERE id = ? LIMIT 1",
      [user.id]
    );
    if (!rows.length || !verifyPassword(currentPassword, rows[0].password_hash)) {
      return apiFail("Kata sandi saat ini tidak sesuai.", "INVALID_PASSWORD", 400);
    }

    const nextHash = hashPassword(newPassword);
    await query("UPDATE users SET password_hash = ? WHERE id = ?", [nextHash, user.id]);

    return apiOk({ changed: true }, "Kata sandi berhasil diperbarui.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal mengganti kata sandi",
      "INTERNAL_ERROR",
      500
    );
  }
}

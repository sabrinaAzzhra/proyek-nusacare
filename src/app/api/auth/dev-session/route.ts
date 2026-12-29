import { NextRequest } from "next/server";
import {
  apiCorsJson,
  attachSessionCookie,
  handleCorsOptions,
  mapDbUserRow,
} from "@/lib/api/http";
import { signAuthToken } from "@/lib/auth/jwt";
import { ensureUserSchemaReady } from "@/lib/db/migrations";
import { Role } from "@/types/role";
import { RowDataPacket } from "mysql2/promise";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function POST(req: NextRequest) {
  if (
    process.env.NODE_ENV === "production" ||
    process.env.NEXT_PUBLIC_ENABLE_ROLE_TEST_PANEL !== "true"
  ) {
    return apiCorsJson(
      { success: false, message: "Endpoint dev-session dinonaktifkan." },
      403
    );
  }

  try {
    const body = (await req.json().catch(() => ({}))) as { role?: Role; email?: string };
    const role = body.role || "user";
    const defaultEmail =
      role === "admin"
        ? "admin@nusacare.id"
        : role === "officer"
        ? "officer@nusacare.id"
        : role === "partner"
        ? "partner@nusacare.id"
        : "user@nusacare.id";
    const email = (body.email || defaultEmail).toLowerCase();

    await ensureUserSchemaReady();
    const { getPool } = await import("@/lib/db/mysql");
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM users WHERE LOWER(email) = ? OR role = ? LIMIT 1",
      [email, role]
    );
    if (!rows || rows.length === 0) {
      return apiCorsJson(
        { success: false, message: "Akun demo tidak ditemukan di database." },
        404
      );
    }

    const mapped = mapDbUserRow(rows[0]);
    const token = signAuthToken({
      sub: mapped.id,
      role: mapped.role,
      email: mapped.email,
    });

    const res = apiCorsJson({
      success: true,
      token,
      user: mapped,
    });
    return attachSessionCookie(res, token);
  } catch (err: unknown) {
    return apiCorsJson(
      {
        success: false,
        message: err instanceof Error ? err.message : "Gagal membuat dev session",
      },
      500
    );
  }
}

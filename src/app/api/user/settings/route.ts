import { NextRequest } from "next/server";
import {
  UserSettingsPayload,
  apiFail,
  apiOk,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import { ensureUserSchemaReady } from "@/lib/db/migrations";
import { updateUserSettings } from "@/lib/db/domains/civicDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    await ensureUserSchemaReady();
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Sesi pengguna tidak ditemukan.", "UNAUTHORIZED", 401);
    }
    return apiOk(user.settings, "Pengaturan pengguna dimuat.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat pengaturan",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    await ensureUserSchemaReady();
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Sesi pengguna tidak ditemukan.", "UNAUTHORIZED", 401);
    }

    const body = (await req.json().catch(() => ({}))) as Partial<UserSettingsPayload>;
    const updated = await updateUserSettings(user.id, body);
    if (!updated) {
      return apiFail("Pengguna tidak ditemukan.", "NOT_FOUND", 404);
    }
    return apiOk(updated, "Pengaturan akun berhasil disimpan.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal menyimpan pengaturan",
      "INTERNAL_ERROR",
      500
    );
  }
}

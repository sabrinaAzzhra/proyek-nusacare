import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import { ensureUserSchemaReady } from "@/lib/db/migrations";
import { updateUserProfile } from "@/lib/db/domains/civicDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Sesi pengguna tidak ditemukan atau belum login.", "UNAUTHORIZED", 401);
    }
    await ensureUserSchemaReady();
    return apiOk(user, "Profil pengguna dimuat.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat profil",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Sesi pengguna tidak ditemukan atau belum login.", "UNAUTHORIZED", 401);
    }
    await ensureUserSchemaReady();

    const body = (await req.json().catch(() => ({}))) as {
      name?: string;
      phone?: string;
      location?: string;
      profileArea?: string;
      bio?: string;
      avatarUrl?: string;
      volunteerProfile?: {
        skills?: string[];
        availability?: string;
        experience?: string;
        preferredTasks?: string[];
      };
    };

    const updated = await updateUserProfile(user.id, body);
    if (!updated) {
      return apiFail("Pengguna tidak ditemukan.", "NOT_FOUND", 404);
    }
    return apiOk(updated, "Profil berhasil diperbarui.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memperbarui profil",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function PATCH(req: NextRequest) {
  return PUT(req);
}

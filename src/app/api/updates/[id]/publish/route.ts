import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  handleCorsOptions,
  requirePermission,
} from "@/lib/api/http";
import { publishOfficialUpdateInDb } from "@/lib/db/domains/civicDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requirePermission(req, "incident_update.create");
    if ("response" in auth) return auth.response;

    const { id } = await context.params;
    const updated = await publishOfficialUpdateInDb(id, {
      id: auth.user.id,
      name: auth.user.name,
      role: auth.user.role === "admin" ? "Admin Operasional" : "Petugas Lapangan",
    });

    if (!updated) {
      return apiFail("Pembaruan resmi tidak ditemukan.", "NOT_FOUND", 404);
    }
    return apiOk(updated, "Pembaruan resmi berhasil dipublikasikan.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal mempublikasikan pembaruan",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return PATCH(req, context);
}

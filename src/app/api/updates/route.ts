import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  requirePermission,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import {
  createOfficialUpdateInDb,
  listOfficialUpdates,
} from "@/lib/db/domains/civicDomain";
import { OfficialUpdateStatus } from "@/types/updates";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const incidentId = req.nextUrl.searchParams.get("incidentId") || undefined;
    const requestedStatus = req.nextUrl.searchParams.get("status") || undefined;

    let statusFilter: string | undefined = "PUBLISHED";
    if (requestedStatus && requestedStatus.toUpperCase() !== "PUBLISHED") {
      const user = await resolveAuthenticatedUser(req);
      const isOfficer = user && authorizeDbUser(user, "incident_update.create").allowed;
      if (isOfficer) {
        statusFilter = requestedStatus.toUpperCase();
      }
    }

    const updates = await listOfficialUpdates(incidentId, statusFilter);
    return apiOk(updates, "Pembaruan resmi insiden dimuat.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat pembaruan resmi",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requirePermission(req, "incident_update.create");
    if ("response" in auth) return auth.response;

    const body = (await req.json()) as {
      incidentId?: string;
      title?: string;
      content?: string;
      mediaUrl?: string;
      status?: OfficialUpdateStatus;
    };

    if (!body.incidentId?.trim() || !body.title?.trim() || !body.content?.trim()) {
      return apiFail(
        "incidentId, title, dan content pembaruan wajib diisi.",
        "VALIDATION_ERROR",
        400
      );
    }

    const created = await createOfficialUpdateInDb(
      {
        incidentId: body.incidentId.trim(),
        title: body.title.trim(),
        content: body.content.trim(),
        mediaUrl: body.mediaUrl,
        status: body.status,
      },
      {
        id: auth.user.id,
        name: auth.user.name,
        role: auth.user.role === "admin" ? "Admin Operasional" : "Petugas Lapangan",
      }
    );

    return apiOk(created, "Pembaruan resmi insiden berhasil disimpan.", undefined, 201);
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal menyimpan pembaruan resmi",
      "INTERNAL_ERROR",
      500
    );
  }
}

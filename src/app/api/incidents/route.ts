import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  handleCorsOptions,
  requirePermission,
} from "@/lib/api/http";
import { createIncidentInDb, listIncidents } from "@/lib/db/domains/civicDomain";
import { IncidentPriority, IncidentStatus } from "@/types/incidents";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const scope = searchParams.get("scope") || undefined;
    const status = searchParams.get("status") || undefined;
    const disasterType = searchParams.get("disasterType") || undefined;
    const search = searchParams.get("search") || undefined;

    const incidents = await listIncidents({ status, disasterType, search });
    const filtered = scope
      ? incidents.filter((inc) =>
          (inc.scope?.name || "").toLowerCase().includes(scope.toLowerCase()) ||
          inc.address.toLowerCase().includes(scope.toLowerCase())
        )
      : incidents;
    return apiOk(filtered, "Daftar insiden bencana resmi berhasil dimuat.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat daftar insiden",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requirePermission(req, "incident.create");
    if ("response" in auth) return auth.response;

    const body = (await req.json()) as {
      title?: string;
      disasterType?: string;
      address?: string;
      province?: string;
      regency?: string;
      description?: string;
      impacts?: unknown[];
      priority?: IncidentPriority;
      status?: IncidentStatus;
      affectedPeople?: number;
      occurredAt?: string;
      photos?: string[];
      latitude?: number;
      longitude?: number;
      sourceReportId?: string;
      verifiedLevel?: "RENDAH" | "TINGGI" | "WASPADA";
    };

    if (!body.title?.trim() || !body.disasterType?.trim() || !body.address?.trim() || !body.description?.trim()) {
      return apiFail(
        "Judul, jenis bencana, alamat, dan deskripsi wajib diisi.",
        "VALIDATION_ERROR",
        400
      );
    }

    const created = await createIncidentInDb(auth.user, {
      title: body.title,
      disasterType: body.disasterType,
      address: body.address,
      province: body.province,
      regency: body.regency,
      description: body.description,
      impacts: Array.isArray(body.impacts) ? (body.impacts as never[]) : [],
      priority: body.priority,
      status: body.status,
      affectedPeople: body.affectedPeople,
      occurredAt: body.occurredAt,
      photos: Array.isArray(body.photos) ? body.photos : [],
      latitude: body.latitude,
      longitude: body.longitude,
      sourceReportId: body.sourceReportId,
      verifiedLevel: body.verifiedLevel,
    });

    return apiOk(created, "Kasus bencana resmi berhasil dibuat.", undefined, 201);
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal membuat insiden bencana",
      "INTERNAL_ERROR",
      500
    );
  }
}

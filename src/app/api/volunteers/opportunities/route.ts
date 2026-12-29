import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  handleCorsOptions,
  requirePermission,
} from "@/lib/api/http";
import {
  createVolunteerOpportunityInDb,
  listVolunteerOpportunities,
} from "@/lib/db/domains/reliefDomain";
import { toPublicVolunteerOpportunity } from "@/features/volunteers/utils";
import { CreateVolunteerOpportunityDTO } from "@/types/volunteers";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const opportunities = await listVolunteerOpportunities({
      incidentId: sp.get("incidentId") || undefined,
      category: sp.get("category") || undefined,
      search: sp.get("search") || undefined,
    });
    const sanitized = opportunities.map(toPublicVolunteerOpportunity);
    return apiOk(sanitized, "Daftar peluang kegiatan relawan dimuat.", {
      total: sanitized.length,
    });
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat peluang relawan",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requirePermission(req, "volunteer.manage");
    if ("response" in auth) return auth.response;

    const body = (await req.json().catch(() => ({}))) as Partial<CreateVolunteerOpportunityDTO> & {
      incidentId?: string;
    };
    if (!body.taskTitle?.trim() || !body.location?.trim()) {
      return apiFail("Judul tugas dan lokasi penugasan wajib diisi.", "VALIDATION_ERROR", 400);
    }

    const created = await createVolunteerOpportunityInDb({
      campaignId: body.campaignId || "vcamp-01",
      incidentId: body.incidentId,
      taskTitle: body.taskTitle.trim(),
      taskCategory: body.taskCategory || "Lainnya",
      description: body.description?.trim() || "",
      requiredSkills: body.requiredSkills || [],
      quantityNeeded: Number(body.quantityNeeded || 10),
      scheduleStartDate: body.scheduleStartDate || new Date().toISOString(),
      scheduleEndDate: body.scheduleEndDate || new Date(Date.now() + 7 * 86400000).toISOString(),
      location: body.location.trim(),
      instructions: body.instructions || "",
      safetyGuidelines: body.safetyGuidelines || "",
    });

    return apiOk(created, "Posisi relawan baru berhasil ditambahkan.", undefined, 201);
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal menambahkan posisi relawan",
      "INTERNAL_ERROR",
      500
    );
  }
}

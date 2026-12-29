import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  requireAuthenticatedUser,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import {
  createVolunteerCampaignInDb,
  listVolunteerCampaignsFromDb,
} from "@/lib/db/domains/reliefDomain";
import { toPublicVolunteerCampaign } from "@/features/volunteers/utils";
import { VolunteerCampaignStatus } from "@/types/volunteers";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const status = (sp.get("status") || undefined) as VolunteerCampaignStatus | undefined;
    const incidentId = sp.get("incidentId") || undefined;
    const includeDrafts = sp.get("includeDrafts") === "true";

    let allowDrafts = false;
    if (includeDrafts) {
      const user = await resolveAuthenticatedUser(req);
      allowDrafts = Boolean(
        user &&
          (authorizeDbUser(user, "volunteer.manage").allowed ||
            authorizeDbUser(user, "partner.volunteer").allowed ||
            user.role === "admin")
      );
    }

    const dbCampaigns = await listVolunteerCampaignsFromDb({ status, incidentId });
    const filtered = allowDrafts
      ? dbCampaigns
      : dbCampaigns.filter((c) => c.status !== "DRAFT").map(toPublicVolunteerCampaign);

    return apiOk(filtered, "Daftar kegiatan relawan dimuat.", {
      total: filtered.length,
    });
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat daftar kegiatan relawan",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuthenticatedUser(req);
    if ("response" in auth) return auth.response;
    const { user } = auth;

    const canCreate =
      authorizeDbUser(user, "volunteer_campaign.create").allowed ||
      authorizeDbUser(user, "volunteer.manage").allowed;
    if (!canCreate) {
      return apiFail("Anda tidak memiliki izin membuat kegiatan relawan.", "FORBIDDEN", 403);
    }

    const body = (await req.json().catch(() => ({}))) as {
      incidentId?: string;
      isGeneralActivity?: boolean;
      disasterType?: string;
      location?: string;
      imageUrl?: string;
      title?: string;
      description?: string;
      startDate?: string;
      endDate?: string;
      status?: VolunteerCampaignStatus;
    };

    if (!body.title?.trim() || !body.description?.trim()) {
      return apiFail("Judul dan deskripsi kegiatan wajib diisi.", "VALIDATION_ERROR", 400);
    }

    const created = await createVolunteerCampaignInDb(user, {
      incidentId: body.incidentId,
      isGeneralActivity: body.isGeneralActivity,
      disasterType: body.disasterType,
      location: body.location,
      imageUrl: body.imageUrl,
      title: body.title.trim(),
      description: body.description.trim(),
      startDate: body.startDate || new Date().toISOString(),
      endDate: body.endDate || new Date(Date.now() + 14 * 86400000).toISOString(),
      status: body.status || "ACTIVE",
    });

    return apiOk(created, "Kegiatan relawan berhasil dibuat.", undefined, 201);
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal membuat kegiatan relawan",
      "INTERNAL_ERROR",
      500
    );
  }
}

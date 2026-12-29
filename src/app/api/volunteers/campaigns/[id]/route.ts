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
  getVolunteerCampaignByIdFromDb,
  updateVolunteerCampaignInDb,
} from "@/lib/db/domains/reliefDomain";
import { toPublicVolunteerCampaign } from "@/features/volunteers/utils";
import { VolunteerCampaignStatus } from "@/types/volunteers";
import { notifyVolunteerActivityUpdate } from "@/features/notifications/services/notificationDispatcher";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const camp = await getVolunteerCampaignByIdFromDb(id);
    if (!camp) {
      return apiFail("Kegiatan relawan tidak ditemukan.", "NOT_FOUND", 404);
    }

    const user = await resolveAuthenticatedUser(req);
    const isManager = Boolean(
      user &&
        (authorizeDbUser(user, "volunteer.manage").allowed ||
          authorizeDbUser(user, "partner.volunteer").allowed ||
          user.role === "admin")
    );

    if (camp.status === "DRAFT" && !isManager) {
      return apiFail("Kegiatan relawan tidak ditemukan.", "NOT_FOUND", 404);
    }

    return apiOk(
      isManager ? camp : toPublicVolunteerCampaign(camp),
      "Detail kegiatan relawan dimuat."
    );
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat detail kegiatan",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuthenticatedUser(req);
    if ("response" in auth) return auth.response;
    const { user } = auth;

    if (!authorizeDbUser(user, "volunteer.manage").allowed) {
      return apiFail("Izin volunteer.manage diperlukan.", "FORBIDDEN", 403);
    }

    const { id } = await context.params;
    const body = (await req.json().catch(() => ({}))) as {
      title?: string;
      description?: string;
      disasterType?: string;
      location?: string;
      imageUrl?: string;
      startDate?: string;
      endDate?: string;
      activityResultSummary?: string;
      documentationUrls?: string[];
      status?: VolunteerCampaignStatus;
    };

    const updated = await updateVolunteerCampaignInDb(id, body);
    if (!updated) {
      return apiFail("Kegiatan relawan tidak ditemukan.", "NOT_FOUND", 404);
    }

    try {
      await notifyVolunteerActivityUpdate(
        updated,
        body.status ? `Status Kegiatan: ${body.status}` : "Pembaruan Informasi Kegiatan",
        user.name
      );
    } catch {
      // Non-fatal
    }

    return apiOk(updated, "Informasi kegiatan relawan diperbarui.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memperbarui kegiatan relawan",
      "INTERNAL_ERROR",
      500
    );
  }
}

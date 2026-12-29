import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  requireAuthenticatedUser,
} from "@/lib/api/http";
import {
  addVolunteerUpdateInDb,
  getVolunteerCampaignByIdFromDb,
  listVolunteerUpdatesFromDb,
} from "@/lib/db/domains/reliefDomain";
import { notifyVolunteerActivityUpdate } from "@/features/notifications/services/notificationDispatcher";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const updates = await listVolunteerUpdatesFromDb(id);
    return apiOk(updates, "Daftar perkembangan kegiatan dimuat.", { total: updates.length });
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat perkembangan kegiatan",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuthenticatedUser(req);
    if ("response" in auth) return auth.response;
    const { user } = auth;

    const allowed =
      authorizeDbUser(user, "volunteer.manage").allowed ||
      authorizeDbUser(user, "partner.volunteer").allowed;
    if (!allowed) {
      return apiFail("Anda tidak memiliki izin memperbarui kegiatan relawan.", "FORBIDDEN", 403);
    }

    const { id } = await context.params;
    const body = (await req.json().catch(() => ({}))) as {
      title?: string;
      content?: string;
      activityResult?: string;
      documentationUrls?: string[];
      opportunityId?: string;
    };

    if (!body.title?.trim() || !body.content?.trim()) {
      return apiFail("Judul dan isi perkembangan wajib diisi.", "VALIDATION_ERROR", 400);
    }

    const created = await addVolunteerUpdateInDb(
      {
        campaignId: id,
        opportunityId: body.opportunityId,
        title: body.title.trim(),
        content: body.content.trim(),
        activityResult: body.activityResult?.trim(),
        documentationUrls: body.documentationUrls,
      },
      { id: user.id, name: user.name, role: user.role }
    );

    const camp = await getVolunteerCampaignByIdFromDb(id);
    if (camp) {
      await notifyVolunteerActivityUpdate(camp, created.title, user.name).catch(() => {});
    }

    return apiOk(created, "Perkembangan kegiatan relawan dipublikasikan.", undefined, 201);
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal mempublikasikan perkembangan kegiatan",
      "INTERNAL_ERROR",
      500
    );
  }
}

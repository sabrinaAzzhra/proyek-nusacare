import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  requireAuthenticatedUser,
  requirePermission,
} from "@/lib/api/http";
import {
  applyAsVolunteer,
  listVolunteerApplications,
} from "@/lib/db/domains/reliefDomain";
import { notifyVolunteerApplicationEvent } from "@/features/notifications/services/notificationDispatcher";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuthenticatedUser(req);
    if ("response" in auth) return auth.response;
    const { user } = auth;

    const sp = req.nextUrl.searchParams;
    const mineOnly = sp.get("mine") === "true" || sp.get("scope") === "mine";
    const isManager =
      authorizeDbUser(user, "volunteer.manage").allowed ||
      authorizeDbUser(user, "partner.volunteer").allowed ||
      user.role === "admin";

    const items = await listVolunteerApplications(
      mineOnly || !isManager ? user.id : undefined
    );
    return apiOk(items, "Daftar pendaftaran relawan dimuat.", { total: items.length });
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat lamaran relawan",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requirePermission(req, "volunteer.apply");
    if ("response" in auth) return auth.response;
    const { user } = auth;

    const body = (await req.json().catch(() => ({}))) as {
      opportunityId?: string;
      opportunity_id?: string;
      skills?: string[];
      relevantSkills?: string[];
      experience?: string;
      healthHistory?: string;
      availability?: string;
      scheduleAvailability?: string;
      preferredTasks?: string[];
      emergencyContact?: string;
      emergencyContactName?: string;
      emergencyContactPhone?: string;
      motivation?: string;
      agreedSafety?: boolean;
      safetyAgreementAccepted?: boolean;
      isWaitlist?: boolean;
    };

    const opportunityId = body.opportunityId || body.opportunity_id;
    if (!opportunityId) {
      return apiFail("Posisi relawan wajib dipilih.", "VALIDATION_ERROR", 400);
    }
    if (body.agreedSafety === false || body.safetyAgreementAccepted === false) {
      return apiFail(
        "Anda harus menyetujui pedoman keselamatan relawan NusaCare.",
        "VALIDATION_ERROR",
        400
      );
    }

    const result = await applyAsVolunteer(user, {
      opportunityId,
      skills: body.skills || body.relevantSkills,
      experience: body.experience || body.healthHistory,
      availability: body.availability || body.scheduleAvailability,
      preferredTasks: body.preferredTasks,
      emergencyContact: body.emergencyContact,
      emergencyContactName: body.emergencyContactName,
      emergencyContactPhone: body.emergencyContactPhone,
      motivation: body.motivation,
      isWaitlist: body.isWaitlist,
    });

    if ("error" in result && result.error) {
      return apiFail(result.error, "VOLUNTEER_APPLY_ERROR", result.status);
    }

    try {
      await notifyVolunteerApplicationEvent(
        result.application as Parameters<typeof notifyVolunteerApplicationEvent>[0],
        true
      );
    } catch {
      // Do not fail application API if notification dispatch errors
    }

    return apiOk(result.application, "Pendaftaran relawan berhasil dikirim.", undefined, 201);
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal mengirim pendaftaran relawan",
      "INTERNAL_ERROR",
      500
    );
  }
}

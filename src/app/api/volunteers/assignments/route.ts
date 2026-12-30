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
  assignVolunteerInDb,
  listVolunteerAssignments,
  updateVolunteerAssignmentStatus,
} from "@/lib/db/domains/reliefDomain";
import { AssignVolunteerDTO } from "@/types/volunteers";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuthenticatedUser(req);
    if ("response" in auth) return auth.response;
    const { user } = auth;

    const mineOnly = req.nextUrl.searchParams.get("mine") === "true";
    const isManager =
      authorizeDbUser(user, "volunteer.manage").allowed ||
      authorizeDbUser(user, "partner.volunteer").allowed ||
      user.role === "admin";

    const items = await listVolunteerAssignments(
      mineOnly || !isManager ? user.id : undefined
    );
    return apiOk(items, "Daftar penugasan relawan dimuat.", { total: items.length });
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat penugasan relawan",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requirePermission(req, "volunteer.manage");
    if ("response" in auth) return auth.response;
    const { user } = auth;

    const body = (await req.json().catch(() => ({}))) as Partial<AssignVolunteerDTO> & {
      opportunityId?: string;
      volunteerId?: string;
      location?: string;
      coordinatorName?: string;
      coordinatorPhone?: string;
    };
    if (!body.applicationId && (!body.opportunityId || !body.volunteerId)) {
      return apiFail(
        "applicationId atau (opportunityId & volunteerId) wajib diisi.",
        "VALIDATION_ERROR",
        400
      );
    }

    const created = await assignVolunteerInDb(
      {
        applicationId: body.applicationId || "",
        opportunityId: body.opportunityId,
        volunteerId: body.volunteerId,
        location: body.location,
        startDate: body.startDate || new Date().toISOString(),
        endDate: body.endDate || new Date(Date.now() + 5 * 86400000).toISOString(),
        coordinator: body.coordinator || {
          id: user.id,
          name: body.coordinatorName || user.name,
          phone: body.coordinatorPhone || user.phone || "081399887766",
        },
        teamName: body.teamName || "Regu Tanggap Darurat",
        safetyInstructions: body.safetyInstructions || "",
      },
      { id: user.id, name: user.name, role: user.role }
    );

    return apiOk(created, "Surat penugasan relawan berhasil diterbitkan.", undefined, 201);
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal menerbitkan penugasan relawan",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireAuthenticatedUser(req);
    if ("response" in auth) return auth.response;
    const { user } = auth;

    const body = (await req.json().catch(() => ({}))) as {
      assignmentId?: string;
      action?:
        | "CHECK_IN"
        | "START"
        | "CHECK_OUT"
        | "CANCEL"
        | "CHECKED_IN"
        | "IN_PROGRESS"
        | "CHECKED_OUT"
        | "COMPLETED"
        | "CANCELLED";
    };
    if (!body.assignmentId || !body.action) {
      return apiFail("assignmentId dan action wajib diisi.", "VALIDATION_ERROR", 400);
    }

    const canManageAll =
      user.role === "admin" ||
      authorizeDbUser(user, "volunteer.manage").allowed ||
      authorizeDbUser(user, "partner.volunteer").allowed;

    const updated = await updateVolunteerAssignmentStatus(
      body.assignmentId,
      { id: user.id, canManageAll },
      body.action
    );
    if (!updated) {
      return apiFail("Penugasan tidak ditemukan.", "NOT_FOUND", 404);
    }
    return apiOk(updated, "Status penugasan relawan diperbarui.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memperbarui penugasan",
      "INTERNAL_ERROR",
      500
    );
  }
}

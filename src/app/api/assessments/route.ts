import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  handleCorsOptions,
  requirePermission,
} from "@/lib/api/http";
import {
  getAssessmentByIncidentIdFromDb,
  listAssessmentsFromDb,
  upsertAssessmentInDb,
} from "@/lib/db/domains/civicDomain";
import {
  AssessmentImpact,
  AssessmentPriority,
  NeedItem,
  ResponseFlags,
} from "@/types/assessments";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const incidentId = req.nextUrl.searchParams.get("incidentId");
    if (incidentId) {
      const item = await getAssessmentByIncidentIdFromDb(incidentId);
      return apiOk(item, "Detail asesmen kebutuhan dimuat.");
    }
    const list = await listAssessmentsFromDb();
    return apiOk(list, "Daftar asesmen kebutuhan dimuat.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat asesmen kebutuhan",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requirePermission(req, "assessment.manage");
    if ("response" in auth) return auth.response;

    const body = (await req.json()) as {
      incidentId?: string;
      impact?: AssessmentImpact;
      needs?: NeedItem[];
      priority?: AssessmentPriority;
      responseFlags?: ResponseFlags;
      isCompleted?: boolean;
    };

    if (!body.incidentId?.trim()) {
      return apiFail("incidentId wajib diisi.", "VALIDATION_ERROR", 400);
    }

    const saved = await upsertAssessmentInDb({
      incidentId: body.incidentId.trim(),
      impact: body.impact || {
        affectedPeople: 0,
        displacedPeople: 0,
        infrastructureImpact: "-",
        housingImpact: "-",
        publicFacilityImpact: "-",
        observations: "",
      },
      needs: Array.isArray(body.needs) ? body.needs : [],
      priority: body.priority || "High",
      responseFlags: body.responseFlags || {
        donation: false,
        volunteer: false,
        aidRequest: false,
        emergencyAlert: false,
      },
      officer: {
        id: auth.user.id,
        name: auth.user.name,
        role: auth.user.role,
      },
      isCompleted: body.isCompleted,
    });

    return apiOk(saved, "Asesmen kebutuhan berhasil disimpan.");
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal menyimpan asesmen kebutuhan",
      "INTERNAL_ERROR",
      500
    );
  }
}

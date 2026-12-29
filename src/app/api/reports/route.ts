import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  requireAuthenticatedUser,
  requirePermission,
} from "@/lib/api/http";
import { createCitizenReport, listReports } from "@/lib/db/domains/civicDomain";
import { notifyCitizenReportCreated } from "@/features/notifications/services/notificationDispatcher";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuthenticatedUser(req);
    if ("response" in auth) return auth.response;
    const { user } = auth;

    const sp = req.nextUrl.searchParams;
    const mineOnly =
      sp.get("mine") === "true" ||
      sp.get("scope") === "mine" ||
      user.role === "user";
    const status = sp.get("status") || undefined;

    const canReviewAll =
      authorizeDbUser(user, "report.review").allowed ||
      authorizeDbUser(user, "partner.verification").allowed ||
      user.role === "admin";

    if (!mineOnly && !canReviewAll) {
      return apiFail(
        "Anda tidak memiliki hak akses untuk melihat seluruh antrean laporan.",
        "FORBIDDEN",
        403
      );
    }

    let items = await listReports({
      reporterId: mineOnly ? user.id : sp.get("reporterId") || undefined,
      status,
    });

    if (!mineOnly && user.role !== "admin") {
      const perm = user.role === "partner" ? "partner.verification" : "report.review";
      items = items.filter((rep) => authorizeDbUser(user, perm, rep.scope).allowed);
    }

    return apiOk(items, "Daftar laporan warga dimuat.", { total: items.length });
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat laporan warga",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requirePermission(req, "report.create");
    if ("response" in auth) return auth.response;
    const { user } = auth;

    const body = (await req.json().catch(() => ({}))) as {
      disasterType?: string;
      disaster_type?: string;
      title?: string;
      occurredAt?: string;
      occurred_at?: string;
      address?: string;
      location?: string;
      locationName?: string;
      province?: string;
      regency?: string;
      coordinates?: string;
      latitude?: number;
      longitude?: number;
      description?: string;
      impacts?: string[];
      impact?: string;
      photos?: string[];
      mediaFiles?: Array<{
        fileName?: string;
        fileSize?: number;
        mimeType?: string;
        mediaUrl: string;
        caption?: string;
      }>;
      victimCount?: number;
      severity?: string;
      scope?: { type: "national" | "province" | "regency" | "incident"; id?: string; name: string };
    };

    const disasterType = body.disasterType || body.disaster_type;
    const address = (body.address || body.location || body.locationName || "").trim();
    const description = (body.description || "").trim();

    if (!disasterType || !address || !description) {
      return apiFail(
        "Jenis bencana, alamat lokasi, dan deskripsi kejadian wajib diisi.",
        "VALIDATION_ERROR",
        400
      );
    }

    const created = await createCitizenReport(user, {
      disasterType,
      title: body.title,
      occurredAt: body.occurredAt || body.occurred_at,
      address,
      province: body.province,
      regency: body.regency,
      coordinates: body.coordinates,
      latitude: body.latitude,
      longitude: body.longitude,
      description,
      impacts: body.impacts,
      impact: body.impact,
      photos: body.photos,
      mediaFiles: body.mediaFiles,
      victimCount: body.victimCount,
      severity: body.severity,
      scope: body.scope,
    });

    if (created) {
      try {
        await notifyCitizenReportCreated(
          {
            id: created.id,
            referenceNumber: created.referenceNumber || created.id,
            disasterType: created.disasterType as never,
            address: created.address,
            description: created.description,
            scope: {
              type: body.regency ? "regency" : "province",
              name:
                body.regency ||
                body.province ||
                created.location?.province ||
                created.address,
            },
            severity: body.severity,
          },
          true
        );
      } catch {
        // Do not fail report submission if notification dispatch fails
      }
    }

    return apiOk(created, "Laporan bencana berhasil dikirim.", undefined, 201);
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal mengirim laporan bencana",
      "INTERNAL_ERROR",
      500
    );
  }
}

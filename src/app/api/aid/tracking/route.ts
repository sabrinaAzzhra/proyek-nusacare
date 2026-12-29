import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import { addAidTrackingEventInDb, listAllAidTracking } from "@/lib/db/domains/reliefDomain";
import { AidTrackingStatus } from "@/types/aid";

export async function OPTIONS() {
  return handleCorsOptions();
}

const VALID_TRACKING_STATUSES: AidTrackingStatus[] = [
  "PLANNED",
  "PREPARING",
  "DISPATCHED",
  "IN_TRANSIT",
  "ARRIVED",
  "DELIVERED",
  "RECEIVED",
  "ISSUE_REPORTED",
];

export async function GET(req: NextRequest) {
  try {
    const requestId =
      req.nextUrl.searchParams.get("aidRequestId") ||
      req.nextUrl.searchParams.get("requestId") ||
      undefined;
    const events = await listAllAidTracking(requestId);
    return apiOk(events, "Riwayat pelacakan distribusi bantuan dimuat.", {
      total: events.length,
    });
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat pelacakan bantuan",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Silakan login untuk menambahkan riwayat tracking logistik.", "UNAUTHORIZED", 401);
    }

    const canTrack =
      user.role === "admin" ||
      authorizeDbUser(user, "aid.manage").allowed ||
      authorizeDbUser(user, "aid_tracking.update").allowed ||
      authorizeDbUser(user, "partner.distribution").allowed ||
      authorizeDbUser(user, "partner.aid_fulfillment").allowed;

    if (!canTrack) {
      return apiFail("Anda tidak memiliki izin memperbarui tracking logistik.", "FORBIDDEN", 403);
    }

    const body = (await req.json().catch(() => ({}))) as {
      aidRequestId?: string;
      incidentId?: string;
      eventLabel?: string;
      status?: string;
      location?: string;
      note?: string;
      proofUrl?: string;
      carrierName?: string;
    };

    const status = (body.status || "").trim().toUpperCase() as AidTrackingStatus;
    if (!body.aidRequestId?.trim() || !body.eventLabel?.trim() || !VALID_TRACKING_STATUSES.includes(status)) {
      return apiFail(
        "aidRequestId, eventLabel, dan status tracking yang valid wajib diisi.",
        "VALIDATION_ERROR",
        400
      );
    }

    const created = await addAidTrackingEventInDb(user, {
      aidRequestId: body.aidRequestId.trim(),
      incidentId: body.incidentId,
      eventLabel: body.eventLabel.trim(),
      status,
      location: body.location,
      note: body.note,
      proofUrl: body.proofUrl,
      carrierName: body.carrierName,
    });

    if (!created) {
      return apiFail("Permohonan bantuan tidak ditemukan.", "NOT_FOUND", 404);
    }

    return apiOk(created, "Event tracking bantuan berhasil ditambahkan.", undefined, 201);
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal menambahkan event tracking",
      "INTERNAL_ERROR",
      500
    );
  }
}

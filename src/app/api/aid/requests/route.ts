import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import { createAidRequest, listAidRequests } from "@/lib/db/domains/reliefDomain";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const user = await resolveAuthenticatedUser(req);
    const sp = req.nextUrl.searchParams;
    const mine = sp.get("mine") === "true";
    const publicOnly = sp.get("publicOnly") === "true";
    if (mine && !user) {
      return apiFail("Silakan login untuk melihat permohonan bantuan Anda.", "UNAUTHORIZED", 401);
    }

    const items = await listAidRequests({
      requesterId: mine ? user?.id : sp.get("requesterId") || undefined,
      incidentId: sp.get("incidentId") || undefined,
      status: sp.get("status") || undefined,
      urgency: sp.get("urgency") || undefined,
      publicOnly,
    });

    const sanitized = !user
      ? items.map((item) => ({
          ...item,
          requesterName: item.requesterRole === "User" ? "Warga Terdampak" : item.requesterName,
        }))
      : items;

    return apiOk(sanitized, "Daftar permohonan bantuan dimuat.", { total: sanitized.length });
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat permohonan bantuan",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Silakan login untuk mengajukan permohonan bantuan.", "UNAUTHORIZED", 401);
    }

    const body = (await req.json().catch(() => ({}))) as {
      incidentId?: string;
      title?: string;
      category?: string;
      quantity?: number;
      unit?: string;
      beneficiaryCount?: number;
      location?: string;
      shelterName?: string;
      urgency?: string;
      description?: string;
      attachmentUrl?: string;
    };

    if (!body.category || !body.location?.trim() || !body.description?.trim()) {
      return apiFail(
        "Kategori, lokasi pengiriman, dan deskripsi kebutuhan wajib diisi.",
        "VALIDATION_ERROR",
        400
      );
    }

    const created = await createAidRequest(user, {
      incidentId: body.incidentId || "inc-1",
      title: body.title,
      category: body.category,
      quantity: Number(body.quantity || 1),
      unit: body.unit || "Paket",
      beneficiaryCount: body.beneficiaryCount,
      location: body.location,
      shelterName: body.shelterName,
      urgency: body.urgency || "HIGH",
      description: body.description,
      attachmentUrl: body.attachmentUrl,
    });

    return apiOk(created, "Permohonan bantuan berhasil dikirim.", undefined, 201);
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal membuat permohonan bantuan",
      "INTERNAL_ERROR",
      500
    );
  }
}

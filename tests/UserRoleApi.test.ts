import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import {
  computeEmvCrc16,
  generateDynamicQrisPayload,
  generateDynamicQrisDataUrl,
} from "@/lib/payments/qris";
import {
  apiOk,
  apiFail,
  handleCorsOptions,
  extractTokenUserId,
  mapDbUserRow,
} from "@/lib/api/http";

describe("QRIS EMVCo Tag 54 Generator", () => {
  it("computes valid CRC-16/CCITT-FALSE and embeds dynamic Tag 54 amount", async () => {
    const payload = generateDynamicQrisPayload(75000);
    expect(payload).toContain("010212");
    expect(payload).toContain("540575000");

    const prefix = payload.slice(0, -4);
    const checksum = payload.slice(-4);
    expect(prefix.endsWith("6304")).toBe(true);
    expect(checksum).toBe(computeEmvCrc16(prefix));

    const generated = await generateDynamicQrisDataUrl(150000);
    expect(generated.qrisPayload).toContain("5406150000");
    expect(generated.qrCodeUrl.startsWith("data:image/png;base64,")).toBe(true);
  });
});

describe("API HTTP Envelope, CORS & Auth Token Extraction", () => {
  it("builds standard CORS headers and envelopes", async () => {
    const opt = handleCorsOptions();
    expect(opt.status).toBe(204);
    expect(opt.headers.get("Access-Control-Allow-Origin")).toBe("*");

    const ok = apiOk({ id: "1" }, "Berhasil", { total: 1 }, 201);
    expect(ok.status).toBe(201);
    const okJson = await ok.json();
    expect(okJson).toEqual({
      success: true,
      message: "Berhasil",
      data: { id: "1" },
      meta: { total: 1 },
    });

    const fail = apiFail("Tidak valid", "VALIDATION_ERROR", 422);
    expect(fail.status).toBe(422);
    expect(await fail.json()).toEqual({
      success: false,
      message: "Tidak valid",
      error_code: "VALIDATION_ERROR",
    });
  });

  it("extracts userId from Bearer session token, X-User-Id, and query params", () => {
    const bearerReq = new NextRequest("http://localhost:3000/api/user/profile", {
      headers: { Authorization: "Bearer nusa_session_user-99" },
    });
    expect(extractTokenUserId(bearerReq)).toBe("user-99");

    const headerReq = new NextRequest("http://localhost:3000/api/user/profile", {
      headers: { "X-User-Id": "user-77" },
    });
    expect(extractTokenUserId(headerReq)).toBe("user-77");

    const guestReq = new NextRequest("http://localhost:3000/api/user/profile", {
      headers: { Authorization: "Bearer guest-token" },
    });
    expect(extractTokenUserId(guestReq)).toBeNull();
  });

  it("maps DB user rows including JSON settings and volunteer foundation profile", () => {
    const mapped = mapDbUserRow({
      id: "user-1",
      name: "Sari",
      email: "sari@nusacare.id",
      phone: "08123",
      role: "user",
      status: "ACTIVE",
      is_active: 1,
      location: "Bandung",
      volunteer_skills: JSON.stringify(["P3K", "Logistik"]),
      volunteer_availability: "Akhir pekan",
      volunteer_experience: "2 tahun",
      volunteer_preferred_tasks: JSON.stringify(["Distribusi"]),
      settings_json: JSON.stringify({ anonymousDonationDefault: true, reducedMotion: true }),
    });

    expect(mapped.volunteerProfile.skills).toEqual(["P3K", "Logistik"]);
    expect(mapped.settings.anonymousDonationDefault).toBe(true);
    expect(mapped.settings.reducedMotion).toBe(true);
    expect(mapped.settings.bmkgPush).toBe(true);
  });
});

describe("Evacuation & Health Route Handlers", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("GET /api/evacuation returns expected Next.js structure with shelter and emergency contacts", async () => {
    const { GET } = await import("@/app/api/evacuation/route");
    const req = new NextRequest("http://localhost:3000/api/evacuation?type=Banjir");
    const res = await GET(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.alertInfo).toBeDefined();
    expect(json.data.route.shelter.name).toBe("Posko Kebangsaan");
    expect(Array.isArray(json.data.steps)).toBe(true);
    expect(Array.isArray(json.data.emergencyContacts)).toBe(true);
  });

  it("GET /api/health returns 503 JSON when database daemon is stopped", async () => {
    vi.doMock("@/lib/db/mysql", () => ({
      testConnection: vi.fn(async () => ({
        connected: false,
        message: "connect ECONNREFUSED",
      })),
      query: vi.fn(),
    }));
    const { GET } = await import("@/app/api/health/route");
    const res = await GET();
    expect(res.status).toBe(503);
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.error_code).toBe("DB_UNAVAILABLE");
  });
});

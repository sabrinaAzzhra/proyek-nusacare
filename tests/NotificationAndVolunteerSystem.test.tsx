import React from "react";
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { mockStore, STORAGE_KEYS } from "@/lib/data/mockStore";
import { AuthProvider } from "@/lib/auth/AuthContext";
import { VolunteerActivityCard } from "@/features/volunteers/components/VolunteerActivityCard";
import { VolunteerActivityDetailView } from "@/features/volunteers/components/VolunteerActivityDetailView";
import { NotificationCenterView } from "@/features/notifications/components/NotificationCenterView";
import { NotificationBellButton } from "@/features/notifications/components/NotificationBellButton";
import { toPublicVolunteerCampaign, toPublicVolunteerOpportunity } from "@/features/volunteers/utils";
import {
  notifyCitizenReportCreated,
  notifyBmkgEarlyWarning,
  notifyVolunteerApplicationEvent,
  sendNotificationEmail,
  resolveEligibleRecipients,
} from "@/features/notifications/services/notificationDispatcher";
import { isBmkgAlertExpired } from "@/lib/services/bmkgService";
import {
  ingestOfficialExternalDataset,
  syncBnpbOrBpbdLiveSource,
} from "@/lib/services/officialDisasterSyncService";
import { EmergencyAlert } from "@/types/alerts";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/app/volunteer",
  useSearchParams: () => new URLSearchParams(),
}));

describe("NOTIFICATION SYSTEM & VOLUNTEER INFO/MONITORING SUITE", () => {
  beforeEach(() => {
    localStorage.clear();
    mockStore.reset();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("10.1 & 10.2: Citizen Report triggers scoped Officer notification while out-of-scope Officer does not receive it", async () => {
    // Seed Jawa Tengah officer via mockStore admin officer list
    const officers = mockStore.getAdminOfficers();
    const jatengOfficer = {
      id: "officer-jateng-99",
      name: "Petugas Jateng",
      email: "jateng@nusacare.id",
      phone: "0812000099",
      permissions: ["report.verify"],
      scopes: [{ type: "province" as const, name: "Jawa Tengah" }],
      status: "ACTIVE" as const,
      assignedIncidentsCount: 0,
      createdAt: new Date().toISOString(),
    };
    mockStore.set(STORAGE_KEYS.ADMIN_OFFICERS, [...officers, jatengOfficer]);

    const sent = await notifyCitizenReportCreated(
      {
        id: "REP-TEST-JABAR",
        referenceNumber: "REP-2026-888",
        disasterType: "Banjir",
        address: "Dayeuhkolot, Kab. Bandung, Jawa Barat",
        description: "Banjir meluap setinggi 1 meter",
        scope: { type: "province", name: "Jawa Barat" },
        severity: "HIGH",
      },
      false
    );

    expect(sent.length).toBeGreaterThan(0);
    expect(sent.every((n) => n.category === "Citizen Report")).toBe(true);
    expect(sent.some((n) => n.userId === "officer-jateng-99")).toBe(false);
    expect(mockStore.getNotifications("officer-jateng-99").length).toBe(0);
  });

  it("10.3: Official BMKG update dispatches deduplicated BMKG Early Warning notification", async () => {
    const alert: EmergencyAlert = {
      id: "bmkg-dedup-test-1",
      title: "Peringatan Dini Cuaca Ekstrem BMKG",
      message: "Hujan lebat disertai angin kencang di Jawa Barat",
      targetArea: "Jawa Barat",
      urgency: "HIGH",
      status: "SENT",
      authorId: "bmkg-official",
      authorName: "BMKG",
      source: "BMKG",
      isBmkg: true,
      externalId: "bmkg-dedup-test-1",
      createdAt: new Date().toISOString(),
      seenCount: 0,
    };

    const first = await notifyBmkgEarlyWarning(alert, false);
    const second = await notifyBmkgEarlyWarning(alert, false);

    expect(first.length).toBeGreaterThan(0);
    expect(first[0].category).toBe("BMKG Early Warning");
    expect(second.length).toBe(0); // deduplicated via externalId
  });

  it("10.4: Expired BMKG alerts (>24h or past validUntil) are detected and excluded", () => {
    const expiredOld: Pick<EmergencyAlert, "createdAt" | "sentAt" | "validPeriod"> = {
      createdAt: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
      validPeriod: "Kemarin",
    };
    const expiredValidUntil: Pick<EmergencyAlert, "createdAt" | "sentAt" | "validPeriod"> = {
      createdAt: new Date().toISOString(),
      validPeriod: "validUntil: 2020-01-01T00:00:00Z",
    };
    const freshAlert: Pick<EmergencyAlert, "createdAt" | "sentAt" | "validPeriod"> = {
      createdAt: new Date().toISOString(),
      validPeriod: "Aktif Hari Ini",
    };

    expect(isBmkgAlertExpired(expiredOld)).toBe(true);
    expect(isBmkgAlertExpired(expiredValidUntil)).toBe(true);
    expect(isBmkgAlertExpired(freshAlert)).toBe(false);
  });

  it("10.5: BNPB/BPBD validated dataset imports cleanly, remains separated from Citizen Reports and Incidents", async () => {
    const initialReportsCount = mockStore.getReports().length;
    const initialIncidentsCount = mockStore.getIncidents().length;

    const res = await ingestOfficialExternalDataset("BPBD", [
      {
        externalId: "bpbd-test-001",
        title: "Buletin Siaga BPBD Jawa Barat",
        message: "Debit Sungai Citarum meningkat.",
        region: "Jawa Barat",
        disasterType: "Banjir",
        priority: "HIGH",
      },
    ]);

    expect(res.success).toBe(true);
    expect(res.insertedAlerts.length).toBe(1);
    expect(res.insertedAlerts[0].source).toBe("BPBD");
    expect(res.notificationsSent).toBeGreaterThan(0);
    expect(mockStore.getReports().length).toBe(initialReportsCount);
    expect(mockStore.getIncidents().length).toBe(initialIncidentsCount);
  });

  it("10.6: Unconfigured BNPB/BPBD live API reports honest UNAVAILABLE status without fake data", async () => {
    const prevEnv = process.env.BNPB_API_URL;
    delete process.env.BNPB_API_URL;

    const res = await syncBnpbOrBpbdLiveSource("BNPB");
    expect(res.success).toBe(false);
    expect(res.status).toBe("UNAVAILABLE");
    expect(res.log.status).toBe("UNAVAILABLE");

    if (prevEnv) process.env.BNPB_API_URL = prevEnv;
  });

  it("10.7: Multi-Role Notification Center & Bell support unread badges and Mark All Read", async () => {
    mockStore.createNotification({
      userId: "officer-1",
      recipientRole: "officer",
      category: "Citizen Report",
      title: "Laporan Baru Test",
      message: "Butuh verifikasi",
      sourceType: "report",
      sourceId: "REP-X",
      deepLink: "/officer/reports/REP-X",
    });

    render(
      <AuthProvider>
        <NotificationBellButton targetHref="/officer/notifications" />
        <NotificationCenterView userId="officer-1" role="officer" />
      </AuthProvider>
    );

    const matches = await screen.findAllByText(/Laporan Baru Test/i);
    expect(matches.length).toBeGreaterThan(0);
    const markAllBtn = screen.getByRole("button", { name: /Tandai Semua Dibaca/i });
    fireEvent.click(markAllBtn);
    expect(mockStore.getNotifications("officer-1").every((n) => n.status !== "UNREAD")).toBe(true);
  });

  it("10.8 & 10.9: Officer manages Volunteer Activity lifecycle & updates; Partner updates progress", () => {
    const created = mockStore.createVolunteerCampaign(
      {
        isGeneralActivity: true,
        disasterType: "Kesiapsiagaan",
        location: "Kab. Bandung",
        title: "Simulasi Evakuasi Desa Tangguh Bencana",
        description: "Pelatihan jalur evakuasi bersama warga",
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 7 * 86400000).toISOString(),
        status: "ACTIVE",
      },
      { id: "officer-1", name: "Rian Hidayat", role: "officer" }
    );

    expect(created.isGeneralActivity).toBe(true);

    const upd = mockStore.addVolunteerUpdate(
      {
        campaignId: created.id,
        title: "Hari 1: Pemetaan Jalur Aman",
        content: "Sebanyak 80 warga mengikuti simulasi posko.",
        activityResult: "80 peserta terlatih",
        documentationUrls: ["https://example.org/doc1.jpg"],
      },
      { id: "partner-1", name: "Relawan Nusantara (Partner)", role: "partner" }
    );

    expect(upd.campaignId).toBe(created.id);
    const updatedCampaign = mockStore.getVolunteerCampaignById(created.id)!;
    expect(updatedCampaign.updates?.[0]?.title).toBe("Hari 1: Pemetaan Jalur Aman");
    expect(updatedCampaign.activityResultSummary).toBe("80 peserta terlatih");
  });

  it("10.10: Public & User Volunteer Views show info without registration form or volunteer PII", () => {
    const camp = mockStore.getVolunteerCampaigns()[0];
    const sanitized = toPublicVolunteerCampaign(camp);
    expect(sanitized.id).toBe(camp.id);

    const opp = mockStore.getVolunteerOpportunities()[0];
    const sanitizedOpp = toPublicVolunteerOpportunity(opp as never);
    expect("userEmail" in sanitizedOpp).toBe(false);
    expect("userPhone" in sanitizedOpp).toBe(false);

    render(
      <>
        <VolunteerActivityCard campaign={sanitized} detailHref={`/volunteers/${sanitized.id}`} />
        <VolunteerActivityDetailView campaign={sanitized} backHref="/volunteers" />
      </>
    );

    expect(screen.queryByRole("button", { name: /Daftar Relawan/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/Formulir Pendaftaran Relawan/i)).not.toBeInTheDocument();
    expect(screen.getAllByText(/aplikasi mobile resmi NusaCare/i).length).toBeGreaterThan(0);
  });

  it("10.11: Backend Volunteer Application readiness emits Officer notifications on submit & applicant notify", async () => {
    const opp = mockStore.getVolunteerOpportunities()[0];
    const app = mockStore.applyVolunteer(
      {
        opportunityId: opp.id,
        profileSnapshot: {
          skills: ["Logistik"],
          experience: "2 tahun relawan",
          availability: "WEEKEND",
          preferredTasks: ["Logistik"],
          emergencyContact: "081111111",
        },
        motivation: "Ingin membantu warga",
      },
      { id: "mobile-user-9", name: "Relawan Mobile", email: "mobile@example.com", phone: "0819000" }
    );

    expect(app.status).toBe("PENDING");
    const sent = await notifyVolunteerApplicationEvent(app, false);
    const officerNotifs = mockStore
      .getNotifications("officer-1")
      .filter((n) => n.category === "Volunteer Application" && n.sourceId === app.id);
    expect(officerNotifs.length).toBe(1);
    expect(sent.length).toBe(0); // deduplicated since applyVolunteer already notified officer
    // Ensure PII from application is not leaked into public VolunteerActivityCard render
    const camp = toPublicVolunteerCampaign(mockStore.getVolunteerCampaigns()[0]);
    expect(JSON.stringify(camp)).not.toContain("mobile@example.com");
    expect(JSON.stringify(camp)).not.toContain("0819000");
  });

  it("10.12 & 10.13: Email failure logs FAILED, alerts Super Admin, and NEVER deletes website in-app notification", async () => {
    process.env.BREVO_API_KEY = "test-brevo-key";
    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response("Service Unavailable", { status: 503, statusText: "Service Unavailable" })
    );

    const notif = mockStore.createNotification({
      userId: "officer-1",
      recipientRole: "officer",
      category: "Citizen Report",
      title: "Laporan Urgent Email Test",
      message: "Uji ketahanan saat email provider gagal",
      sourceType: "report",
      sourceId: "REP-EMAIL-FAIL",
      deepLink: "/officer/reports/REP-EMAIL-FAIL",
    });

    const log = await sendNotificationEmail(notif, "officer@nusacare.id", "Officer");
    expect(log.status).toBe("FAILED");
    expect(mockStore.getNotifications("officer-1").some((n) => n.id === notif.id)).toBe(true);
    expect(
      mockStore
        .getNotifications("admin-1")
        .some((n) => n.category === "System Notification" && n.title.includes("Email"))
    ).toBe(true);

    delete process.env.BREVO_API_KEY;
  });

  it("10.14: Super Admin receives System Notification alerts without receiving routine officer Citizen Reports", () => {
    const targetsForCitizenReport = resolveEligibleRecipients({
      roles: ["officer"],
      permission: "report.verify",
      targetScope: { type: "province", name: "Jawa Barat" },
    });
    expect(targetsForCitizenReport.some((r) => r.role === "admin")).toBe(false);
  });
});

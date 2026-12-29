import { describe, it, expect } from "vitest";
import { getAidRepository } from "@/features/aid/repositories";
import { getOfficialUpdatesRepository } from "@/features/incidents/repositories";
import { getAlertsRepository } from "@/features/alerts/repositories";
import { getNotificationRepository } from "@/features/notifications/repositories";
import { volunteerRepository } from "@/features/volunteers/repositories";
import { donationsRepository } from "@/features/donations/repositories";

describe("Phase 3: Cross-Domain Integration", () => {
  const aidRepo = getAidRepository();
  const updatesRepo = getOfficialUpdatesRepository();
  const alertsRepo = getAlertsRepository();
  const notifRepo = getNotificationRepository();

  it("integrates Incident context across Aid, Updates, and Alerts without orphan objects", async () => {
    const incidentId = "INC-2026-001";

    // 1. Aid linked to Incident
    const aidList = await aidRepo.getAidRequests(incidentId);
    expect(aidList.length).toBeGreaterThan(0);
    aidList.forEach((req) => {
      expect(req.incidentId).toBe(incidentId);
    });

    // 2. Official Update linked to Incident
    const updateList = await updatesRepo.getUpdates(incidentId);
    expect(updateList.length).toBeGreaterThan(0);
    updateList.forEach((upd) => {
      expect(upd.incidentId).toBe(incidentId);
    });

    // 3. Emergency Alert linked to Incident
    const alertList = await alertsRepo.getAlerts(incidentId);
    expect(alertList.length).toBeGreaterThan(0);
    alertList.forEach((alt) => {
      expect(alt.incidentId).toBe(incidentId);
    });
  });

  it("integrates Volunteer assignment into Aid delivery courier role", async () => {
    // 1. Relawan registered in volunteer repo
    const opportunities = await volunteerRepository.getOpportunities("INC-2026-001");
    expect(opportunities.length).toBeGreaterThan(0);

    // 2. Aid courier assignment references volunteer
    const req = (await aidRepo.getAidRequests("INC-2026-001"))[0];
    if (req.status === "SUBMITTED" || req.status === "UNDER_REVIEW") {
      await aidRepo.verifyAidRequest(req.id, { id: "off-01", name: "Officer" });
    }
    if (req.status !== "MATCHED" && req.status !== "ASSIGNED") {
      await aidRepo.matchAidRequest(
        req.id,
        { sourceType: "STOCK_GUDANG", sourceName: "Gudang Soreang" },
        { id: "off-01", name: "Officer" }
      );
    }

    const assigned = await aidRepo.assignAidDelivery(
      req.id,
      {
        courierId: "vol-integrated-01",
        courierName: "Relawan Respon Cepat",
        courierPhone: "081299887766",
        vehicleType: "Perahu Karet Logistik",
      },
      { id: "off-01", name: "Officer" }
    );

    expect(assigned.assignedCourier?.courierId).toBe("vol-integrated-01");
    expect(assigned.assignedCourier?.vehicleType).toBe("Perahu Karet Logistik");
  });

  it("integrates Donation campaigns into Aid matching resource source", async () => {
    // Verified aid request can be matched with donation campaign funds allocation
    const campaigns = await donationsRepository.getCampaigns("INC-2026-001");
    expect(campaigns.length).toBeGreaterThan(0);

    const activeCampaign = campaigns[0];
    const createdReq = await aidRepo.createAidRequest(
      {
        incidentId: "INC-2026-001",
        category: "READY_TO_EAT",
        quantity: 300,
        unit: "Porsi",
        urgency: "HIGH",
        location: "Dapur Pengungsi Bojongsoang",
        description: "Makanan siap saji makan siang",
      },
      { id: "usr-donor-integrator", name: "Relawan Dapur" }
    );

    await aidRepo.verifyAidRequest(createdReq.id, { id: "off-01", name: "Officer" });

    const matched = await aidRepo.matchAidRequest(
      createdReq.id,
      {
        sourceType: "DONATION_ALLOCATION",
        sourceId: activeCampaign.id,
        sourceName: activeCampaign.title,
      },
      { id: "off-01", name: "Officer" }
    );

    expect(matched.assignedSource?.sourceType).toBe("DONATION_ALLOCATION");
    expect(matched.assignedSource?.sourceId).toBe(activeCampaign.id);
  });

  it("delivers notifications with correct deep-links for Aid, Updates, and Alerts", async () => {
    const notifs = await notifRepo.getNotifications();

    const aidNotifs = notifs.filter((n) => n.sourceType === "aid");
    const updateNotifs = notifs.filter((n) => n.sourceType === "incident_update");
    const alertNotifs = notifs.filter((n) => n.sourceType === "emergency_alert" || n.sourceType === "alert");

    aidNotifs.forEach((n) => {
      expect(n.deepLink).toMatch(/\/app\/aid\//);
    });

    updateNotifs.forEach((n) => {
      expect(n.deepLink).toMatch(/\/app\/incidents\//);
    });

    alertNotifs.forEach((n) => {
      expect(n.deepLink).toMatch(/\/app\/alerts\//);
    });
  });
});

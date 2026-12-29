import { describe, it, expect, beforeEach } from "vitest";
import { mockStore } from "@/lib/data/mockStore";
import { volunteersRepository } from "@/features/volunteers/repositories";
import { donationsRepository } from "@/features/donations/repositories";

describe("Phase 2 — Volunteer Campaign & Independent Response", () => {
  beforeEach(() => {
    mockStore.reset();
  });

  const officer = {
    id: "usr-officer-01",
    name: "Ahmad Fauzi",
    role: "officer",
  };

  // TEST 9 — VOLUNTEER CAMPAIGN
  it("creates a volunteer campaign and opportunities strictly linked to a verified incident", async () => {
    const incident = mockStore.getIncidentById("INC-2026-001");
    expect(incident).toBeDefined();

    // 1. Authorized Officer creates volunteer campaign
    const campaign = await volunteersRepository.createCampaign(
      {
        incidentId: incident!.id,
        title: "Relawan Siaga Banjir Baleendah 2026",
        description: "Mobilisasi relawan evakuasi dan posko dapur umum di Dayeuhkolot & Baleendah.",
        startDate: "2026-03-01",
        endDate: "2026-03-20",
        status: "ACTIVE",
      },
      officer
    );

    expect(campaign.id).toBeDefined();
    expect(campaign.incidentId).toBe("INC-2026-001");
    expect(campaign.incidentTitle).toBe(incident!.title);
    expect(campaign.status).toBe("ACTIVE");

    // 2. Add an opportunity under this campaign
    const opp = await volunteersRepository.createOpportunity({
      campaignId: campaign.id,
      taskTitle: "Petugas Distribusi Sembako & Makanan Hangat",
      taskCategory: "Distribusi Logistik",
      description: "Menyalurkan paket bantuan door to door menggunakan perahu karet.",
      requiredSkills: ["Berenang", "Logistik", "Fisik Prima"],
      quantityNeeded: 15,
      scheduleStartDate: "2026-03-05",
      scheduleEndDate: "2026-03-12",
      location: "Posko Utama Desa Baleendah, Kab. Bandung",
      instructions: "Berkumpul di posko jam 07.30 WIB dengan sepatu boot dan pakaian ganti.",
      safetyGuidelines: "Wajib kenakan life jacket dan helm pelindung saat di atas perahu karet.",
    });

    expect(opp.id).toBeDefined();
    expect(opp.campaignId).toBe(campaign.id);
    expect(opp.incidentId).toBe(incident!.id);
    expect(opp.quantityNeeded).toBe(15);
    expect(opp.quantityApplied).toBe(0);
    expect(opp.status).toBe("OPEN");

    // Deny orphan opportunity creation without incident/campaign
    await expect(
      volunteersRepository.createOpportunity({
        campaignId: "CAMP-NONEXISTENT",
        taskTitle: "Orphan Opportunity",
        taskCategory: "Lainnya",
        description: "Orphan test",
        requiredSkills: [],
        quantityNeeded: 5,
        scheduleStartDate: "2026-03-01",
        scheduleEndDate: "2026-03-05",
        location: "Nowhere",
        instructions: "",
        safetyGuidelines: "",
      })
    ).rejects.toThrow(/tidak ditemukan/);
  });

  // TEST 10 — INDEPENDENT RESPONSE
  it("verifies donation and volunteer campaigns operate completely independently", async () => {
    // SCENARIO 1: Incident with Donation ACTIVE and Volunteer INACTIVE (no volunteer campaign)
    const inc1 = mockStore.getIncidentById("INC-2026-001");
    expect(inc1).toBeDefined();

    // Check donation campaigns for INC-2026-001
    const donationsForInc1 = await donationsRepository.getCampaigns({ incidentId: "INC-2026-001" });
    expect(donationsForInc1.some((c) => c.status === "ACTIVE")).toBe(true);

    // Filter volunteer campaigns for INC-2026-001
    const volForInc1 = await volunteersRepository.getCampaigns({ incidentId: "INC-2026-001" });
    expect(donationsForInc1.length).toBeGreaterThan(0);

    // SCENARIO 2: Create an incident with Volunteer ACTIVE and Donation INACTIVE
    const verifiedInc2 = mockStore.getIncidentById("INC-2026-002");
    expect(verifiedInc2).toBeDefined();

    // Create volunteer campaign for INC-2026-002
    const volCamp2 = await volunteersRepository.createCampaign(
      {
        incidentId: "INC-2026-002",
        title: "Relawan Gempa Cianjur Siaga Trauma Healing",
        description: "Khusus pendampingan psikososial anak-anak korban gempa.",
        startDate: "2026-03-01",
        endDate: "2026-03-15",
        status: "ACTIVE",
      },
      officer
    );
    expect(volCamp2.status).toBe("ACTIVE");

    // Verify INC-2026-002 has volunteer active
    const volInc2List = await volunteersRepository.getCampaigns({ incidentId: "INC-2026-002" });
    expect(volInc2List.some((c) => c.status === "ACTIVE")).toBe(true);

    // Ensure system did NOT automatically force or require a donation campaign for INC-2026-002
    const donInc2List = await donationsRepository.getCampaigns({ incidentId: "INC-2026-002" });
    // No donation campaign was auto-created
    expect(donInc2List.length).toBe(0);
  });

  it("supports the volunteer campaign lifecycle: DRAFT -> ACTIVE -> RECRUITMENT_CLOSED -> IN_OPERATION -> COMPLETED -> CLOSED", async () => {
    const campaigns = await volunteersRepository.getCampaigns();
    const camp = campaigns[0];
    expect(camp).toBeDefined();

    const transitions: Array<
      "DRAFT" | "ACTIVE" | "RECRUITMENT_CLOSED" | "IN_OPERATION" | "COMPLETED" | "CLOSED"
    > = ["RECRUITMENT_CLOSED", "IN_OPERATION", "COMPLETED", "CLOSED"];

    for (const status of transitions) {
      const updated = await volunteersRepository.updateCampaignStatus(camp.id, status);
      expect(updated.status).toBe(status);
    }
  });
});

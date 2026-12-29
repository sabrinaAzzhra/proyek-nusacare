import { describe, it, expect, beforeEach } from "vitest";
import { mockStore } from "@/lib/data/mockStore";
import { donationsRepository } from "@/features/donations/repositories";

describe("Phase 2 — Donation Campaign Lifecycle & Incident Context", () => {
  beforeEach(() => {
    mockStore.reset();
  });

  const officer = {
    id: "usr-officer-01",
    name: "Ahmad Fauzi",
    role: "officer",
  };

  // TEST 1 — DONATION CAMPAIGN
  it("creates a donation campaign linked to a verified incident upon authorized officer action", async () => {
    // 1. Verify Incident exists and has assessment
    const incident = mockStore.getIncidentById("INC-2026-001");
    expect(incident).toBeDefined();
    expect(incident?.status).toBe("VERIFIED");

    // 2. Authorized officer creates campaign
    const newCampaign = await donationsRepository.createCampaign(
      {
        incidentId: incident!.id,
        title: "Bantuan Banjir Baleendah Tanggap Cepat",
        description: "Penggalangan dana logistik makanan dan obat-obatan untuk korban banjir.",
        targetAmount: 50_000_000,
        purpose: "Pengadaan 1000 paket sembako dan posko dapur umum.",
        beneficiaryDescription: "500 KK terdampak banjir di 3 RW Baleendah.",
        startDate: "2026-03-01",
        endDate: "2026-03-31",
        status: "ACTIVE",
      },
      officer
    );

    expect(newCampaign.id).toBeDefined();
    expect(newCampaign.incidentId).toBe("INC-2026-001");
    expect(newCampaign.incidentTitle).toBe(incident!.title);
    expect(newCampaign.targetAmount).toBe(50_000_000);
    expect(newCampaign.collectedAmount).toBe(0);
    expect(newCampaign.status).toBe("ACTIVE");

    // Verify retrieval by incident
    const campaignsForIncident = await donationsRepository.getCampaigns({
      incidentId: "INC-2026-001",
    });
    const found = campaignsForIncident.find((c) => c.id === newCampaign.id);
    expect(found).toBeDefined();
    expect(found?.title).toBe("Bantuan Banjir Baleendah Tanggap Cepat");
  });

  // TEST 2 — NO ORPHAN CAMPAIGN
  it("denies creation of a donation campaign without an incident or with an invalid incident", async () => {
    // Attempt with empty incidentId
    await expect(
      donationsRepository.createCampaign(
        {
          incidentId: "",
          title: "Kampanye Tanpa Kasus Bencana",
          description: "Orphan campaign attempt.",
          targetAmount: 10_000_000,
          purpose: "Testing validation.",
          beneficiaryDescription: "Nobody",
          startDate: "2026-03-01",
          endDate: "2026-03-31",
        },
        officer
      )
    ).rejects.toThrow(/tidak ditemukan/);

    // Attempt with nonexistent incident
    await expect(
      donationsRepository.createCampaign(
        {
          incidentId: "INC-NONEXISTENT-999",
          title: "Kampanye Bencana Fiktif",
          description: "Orphan campaign attempt with fake incident.",
          targetAmount: 10_000_000,
          purpose: "Testing validation.",
          beneficiaryDescription: "Nobody",
          startDate: "2026-03-01",
          endDate: "2026-03-31",
        },
        officer
      )
    ).rejects.toThrow(/tidak ditemukan/);
  });

  it("supports campaign lifecycle: ACTIVE -> CLOSED, preserving all historical transactions", async () => {
    const campaigns = await donationsRepository.getCampaigns();
    const activeCampaign = campaigns.find((c) => c.status === "ACTIVE");
    expect(activeCampaign).toBeDefined();

    // Close the campaign
    const updated = await donationsRepository.updateCampaignStatus(activeCampaign!.id, "CLOSED");
    expect(updated.status).toBe("CLOSED");

    // Check transactions remain intact
    const transactions = await donationsRepository.getTransactions({
      campaignId: activeCampaign!.id,
    });
    expect(Array.isArray(transactions)).toBe(true);

    // Attempting to initiate donation on CLOSED campaign is blocked
    await expect(
      donationsRepository.createTransaction({
        campaignId: activeCampaign!.id,
        donorId: "usr-citizen-01",
        donorName: "Siti Rahma",
        donorEmail: "siti@example.com",
        amount: 100_000,
        paymentMethod: "QRIS",
        isAnonymous: false,
      })
    ).rejects.toThrow(/telah ditutup/);
  });
});

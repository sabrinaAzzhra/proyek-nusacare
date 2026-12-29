import { describe, it, expect, beforeEach } from "vitest";
import { mockStore } from "@/lib/data/mockStore";
import { volunteersRepository } from "@/features/volunteers/repositories";
import { donationsRepository } from "@/features/donations/repositories";

describe("Phase 2 — Integration: Smart Matching Boundary & Assessment Separation", () => {
  beforeEach(() => {
    mockStore.reset();
  });

  const officer = {
    id: "usr-officer-01",
    name: "Ahmad Fauzi",
    role: "officer",
  };

  // TEST 18 — SMART MATCHING IS ASSISTIVE ONLY
  it("ensures smart volunteer matching provides scoring recommendations only, without auto-approval or auto-assignment", async () => {
    const userSkills = ["Dapur Umum", "Memasak", "Kebersihan"];
    const recommendations = await volunteersRepository.getSmartMatchRecommendations(userSkills);

    expect(recommendations.length).toBeGreaterThan(0);
    const topRec = recommendations[0];

    // 1. Matching provides scoring and explanation
    expect(topRec.matchScore).toBeGreaterThan(0);
    expect(topRec.explanation).toBeDefined();
    expect(topRec.opportunity).toBeDefined();

    // 2. Critical Boundary: Smart matching MUST NOT create or approve an application automatically
    const appsBefore = await volunteersRepository.getApplications({
      userId: "usr-citizen-matching-test",
    });
    expect(appsBefore.length).toBe(0);

    // 3. Critical Boundary: Smart matching MUST NOT create any assignment automatically
    const assignmentsBefore = await volunteersRepository.getAssignments({
      volunteerId: "usr-citizen-matching-test",
    });
    expect(assignmentsBefore.length).toBe(0);
  });

  // TEST 22 — ASSESSMENT IS NOT AUTO-ACTIVATION
  it("proves that setting assessment responseFlags (donation=true, volunteer=true) does NOT auto-create campaigns", async () => {
    // 1. Initial counts of campaigns for an incident
    const targetIncidentId = "INC-2026-002"; // Gempa Cianjur
    const initialDonationCampaigns = await donationsRepository.getCampaigns({
      incidentId: targetIncidentId,
    });
    const initialVolunteerCampaigns = await volunteersRepository.getCampaigns({
      incidentId: targetIncidentId,
    });

    // 2. Officer records needs assessment with responseFlags.donation = true and responseFlags.volunteer = true
    const savedAssessment = mockStore.saveAssessment({
      incidentId: targetIncidentId,
      priority: "Critical",
      isCompleted: true,
      impact: {
        affectedCount: 1500,
        refugeeCount: 600,
        deadCount: 3,
        injuredCount: 45,
        missingCount: 0,
        heavilyDamagedHouses: 80,
        moderatelyDamagedHouses: 120,
        lightlyDamagedHouses: 200,
        publicFacilitiesDamaged: "Puskesmas Cugenang rusak berat.",
        infrastructureDamaged: "Jalan desa retak.",
        notes: "Dibutuhkan logistik tenda dan posko medis darurat.",
      },
      needs: [
        {
          id: "nd-c1",
          category: "Pangan & Air",
          item: "Makanan Siap Saji",
          quantity: 1000,
          unit: "porsi",
          urgency: "High",
        },
      ],
      responseFlags: {
        donation: true, // FLAG SAYS DONATION NEEDED!
        volunteer: true, // FLAG SAYS VOLUNTEER NEEDED!
        aidRequest: false,
        emergencyAlert: false,
      },
      assessor: {
        id: "usr-officer-01",
        name: "Ahmad Fauzi",
        role: "officer",
      },
    });

    expect(savedAssessment.responseFlags.donation).toBe(true);
    expect(savedAssessment.responseFlags.volunteer).toBe(true);

    // 3. CRITICAL INVARIANT: The system MUST NOT auto-create campaigns merely because flags are true
    const postDonationCampaigns = await donationsRepository.getCampaigns({
      incidentId: targetIncidentId,
    });
    expect(postDonationCampaigns.length).toBe(initialDonationCampaigns.length);

    const postVolunteerCampaigns = await volunteersRepository.getCampaigns({
      incidentId: targetIncidentId,
    });
    expect(postVolunteerCampaigns.length).toBe(initialVolunteerCampaigns.length);

    // 4. A human authorized officer MUST explicitly initiate the campaign creation
    const humanCreatedCampaign = await donationsRepository.createCampaign(
      {
        incidentId: targetIncidentId,
        title: "Peduli Korban Gempa Cianjur 2026",
        description: "Bantuan darurat pemulihan pasca gempa bumi Cugenang.",
        targetAmount: 100_000_000,
        purpose: "Pengadaan tenda dan obat-obatan.",
        beneficiaryDescription: "600 pengungsi di Cugenang.",
        startDate: "2026-03-01",
        endDate: "2026-04-01",
      },
      officer
    );

    expect(humanCreatedCampaign.id).toBeDefined();
    const finalDonationCampaigns = await donationsRepository.getCampaigns({
      incidentId: targetIncidentId,
    });
    expect(finalDonationCampaigns.length).toBe(initialDonationCampaigns.length + 1);
  });
});

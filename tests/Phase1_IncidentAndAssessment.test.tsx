import { describe, it, expect, beforeEach } from "vitest";
import { mockStore } from "@/lib/data/mockStore";

describe("Phase 1: Incident Creation, Lifecycle & Needs Assessment Versioning", () => {
  beforeEach(() => {
    mockStore.reset();
  });

  it("ensures verified incidents transition to ASSESSMENT lifecycle state", () => {
    const inc2 = mockStore.getIncidentById("INC-2026-002");
    expect(inc2).toBeDefined();
    expect(inc2?.status).toBe("ASSESSMENT");

    const inc1 = mockStore.getIncidentById("INC-2026-001");
    expect(inc1).toBeDefined();
    expect(inc1?.status).toBe("VERIFIED");
  });

  it("creates and saves needs assessment with required impact, needs, and response flags", () => {
    // Save assessment for INC-2026-001
    const assessment = mockStore.saveAssessment({
      incidentId: "INC-2026-001",
      priority: "Critical",
      isCompleted: true,
      impact: {
        affectedCount: 450,
        refugeeCount: 120,
        deadCount: 0,
        injuredCount: 12,
        missingCount: 0,
        heavilyDamagedHouses: 10,
        moderatelyDamagedHouses: 65,
        lightlyDamagedHouses: 30,
        publicFacilitiesDamaged: "1 Sekolah Dasar dan 1 Puskesmas Pembantu terendam lumpur.",
        infrastructureDamaged: "Jembatan penghubung desa terputus sebagian.",
        notes: "Akses jalan utama tertutup material lumpur.",
      },
      needs: [
        {
          id: "nd-1",
          category: "Pangan & Air",
          item: "Beras & Makanan Cepat Saji",
          quantity: 200,
          unit: "paket",
          urgency: "High",
        },
        {
          id: "nd-2",
          category: "Medis & Sanitasi",
          item: "Obat-obatan dan Salep Kulit",
          quantity: 100,
          unit: "box",
          urgency: "Medium",
        },
      ],
      responseFlags: {
        donation: true,
        volunteer: true,
        aidRequest: true,
        emergencyAlert: false,
      },
      officer: {
        id: "off-01",
        name: "Petugas Lapangan Jabar",
        role: "NusaCare Officer",
      },
    });

    expect(assessment.incidentId).toBe("INC-2026-001");
    expect(assessment.priority).toBe("Critical");
    expect(assessment.status).toBe("COMPLETED");
    expect(assessment.impact.affectedCount).toBe(450);
    expect(assessment.needs.length).toBe(2);

    // Rule: Response flags are decision flags, and do NOT activate downstream Phase 2+ features
    expect(assessment.responseFlags.donation).toBe(true);
    expect(assessment.responseFlags.volunteer).toBe(true);
  });

  it("preserves previous version history upon reassessment", () => {
    // Initial assessment version 1
    const v1 = mockStore.saveAssessment({
      incidentId: "INC-2026-001",
      priority: "High",
      isCompleted: true,
      impact: {
        affectedCount: 300,
        refugeeCount: 50,
        deadCount: 0,
        injuredCount: 5,
        missingCount: 0,
        heavilyDamagedHouses: 2,
        moderatelyDamagedHouses: 30,
        lightlyDamagedHouses: 10,
        publicFacilitiesDamaged: "Nihil",
        infrastructureDamaged: "Jalan tergenang",
        notes: "Asesmen awal hari ke-1",
      },
      needs: [],
      responseFlags: {
        donation: true,
        volunteer: false,
        aidRequest: false,
        emergencyAlert: false,
      },
      officer: {
        id: "off-01",
        name: "Petugas Jabar",
        role: "NusaCare Officer",
      },
    });

    // Reassessment update -> version 2
    const v2 = mockStore.saveAssessment({
      incidentId: "INC-2026-001",
      priority: "Critical",
      isCompleted: true,
      impact: {
        affectedCount: 500,
        refugeeCount: 150,
        deadCount: 0,
        injuredCount: 15,
        missingCount: 0,
        heavilyDamagedHouses: 15,
        moderatelyDamagedHouses: 80,
        lightlyDamagedHouses: 25,
        publicFacilitiesDamaged: "Puskesmas terendam",
        infrastructureDamaged: "Jembatan ambruk total",
        notes: "Kaji ulang pasca hujan susulan",
      },
      needs: [],
      responseFlags: {
        donation: true,
        volunteer: true,
        aidRequest: true,
        emergencyAlert: true,
      },
      officer: {
        id: "off-01",
        name: "Petugas Jabar",
        role: "NusaCare Officer",
      },
    });

    expect(v2.version).toBe(v1.version + 1);
    // Rule: Old version must be preserved in history
    expect(v2.history).toBeDefined();
    expect(v2.history?.length).toBeGreaterThanOrEqual(1);
    expect(v2.history?.[0].impact.affectedCount).toBe(300);
  });
});

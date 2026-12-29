import { describe, it, expect } from "vitest";
import { getSmartEngineRepository } from "@/features/smart-engine/repositories";

describe("Phase 4: Smart Priority Assistance & Officer Human Override", () => {
  const smartRepo = getSmartEngineRepository();
  const testIncidentId = "INC-2026-001";

  it("calculates explainable priority recommendations based on assessment indicators", async () => {
    const rec = await smartRepo.getPriorityRecommendation(testIncidentId);

    expect(rec.incidentId).toBe(testIncidentId);
    expect(["CRITICAL", "HIGH", "MEDIUM", "LOW"]).toContain(rec.recommendedPriority);
    expect(rec.factors).toBeDefined();
    expect(Array.isArray(rec.factors)).toBe(true);
    expect(rec.factors.length).toBeGreaterThan(0);
    expect(rec.factors[0].name).toBeDefined();
    expect(rec.explanation).toBeDefined();
    expect(rec.isHumanOverridden).toBe(false);
  });

  it("allows authorized officer to override recommended priority with mandatory rationale", async () => {
    const officer = {
      id: "off-komando-01",
      name: "Mayor Inf. Danang",
    };

    const overrideReason =
      "Pusdalops menetapkan status darurat lokal karena potensi hujan lebat 48 jam ke depan dari BMKG.";

    const updated = await smartRepo.overridePriority(
      testIncidentId,
      "CRITICAL",
      overrideReason,
      officer
    );

    expect(updated.isHumanOverridden).toBe(true);
    expect(updated.overriddenPriority).toBe("CRITICAL");
    expect(updated.overrideReason).toBe(overrideReason);
    expect(updated.overriddenBy).toBe(officer.name);
    expect(updated.evaluatedAt).toBeDefined();

    // Verify system recommendation is preserved side-by-side with human override
    expect(updated.recommendedPriority).toBeDefined();
  });

  it("prevents algorithmic priority recommendation from being presented as autonomous final command", async () => {
    const rec = await smartRepo.getPriorityRecommendation("INC-2026-002");
    expect((rec as unknown as Record<string, unknown>).isAutonomousCommand).toBeUndefined();
  });
});

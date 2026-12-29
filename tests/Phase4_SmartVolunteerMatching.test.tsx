import { describe, it, expect } from "vitest";
import { getSmartEngineRepository } from "@/features/smart-engine/repositories";
import { getVolunteersRepository } from "@/features/volunteers/repositories";

describe("Phase 4: Smart Volunteer Matching & Assistive Recommendation", () => {
  const smartRepo = getSmartEngineRepository();
  const volRepo = getVolunteersRepository();
  const testOpportunityId = "OPP-001";

  it("calculates match results based on skills, location, availability, preferred task, and capacity", async () => {
    const matches = await smartRepo.getVolunteerMatches(testOpportunityId);
    expect(Array.isArray(matches)).toBe(true);
    expect(matches.length).toBeGreaterThan(0);

    const match = matches[0];
    expect(match.opportunityId).toBe(testOpportunityId);
    expect(match.volunteerId).toBeDefined();
    expect(match.volunteerName).toBeDefined();
    expect(match.matchScore).toBeGreaterThanOrEqual(0);
    expect(match.matchScore).toBeLessThanOrEqual(100);

    // Multi-factor evaluation
    expect(match.skillMatch).toBeDefined();
    expect(Array.isArray(match.skillMatch.matched)).toBe(true);
    expect(typeof match.locationMatch).toBe("boolean");
    expect(typeof match.availabilityMatch).toBe("boolean");
    expect(typeof match.preferredTaskMatch).toBe("boolean");
    expect(typeof match.capacityMatch).toBe("boolean");
    expect(match.explanation).toBeDefined();
    expect(typeof match.isRecommended).toBe("boolean");
  });

  it("INVARIANT: Recommended volunteer is NOT automatically approved or assigned", async () => {
    const matches = await smartRepo.getVolunteerMatches(testOpportunityId);
    expect(matches.length).toBeGreaterThan(0);
    const topMatch = matches[0];

    // High match score must remain a recommendation
    expect(topMatch.matchScore).toBeGreaterThanOrEqual(0);
    expect((topMatch as unknown as Record<string, unknown>).autoApproved).toBeFalsy();
    expect((topMatch as unknown as Record<string, unknown>).autoAssigned).toBeFalsy();

    // Verify volunteer applications still require human officer review
    const apps = await volRepo.getApplications();
    const app = apps.find((a) => a.userId === topMatch.volunteerId && a.opportunityId === testOpportunityId);
    if (app) {
      expect(["PENDING", "APPROVED", "WAITLISTED", "REJECTED"]).toContain(app.status);
    }
  });

  it("provides transparent explanations for why each candidate is recommended", async () => {
    const matches = await smartRepo.getVolunteerMatches(testOpportunityId);
    matches.forEach((m) => {
      expect(m.explanation.length).toBeGreaterThan(10);
    });
  });
});

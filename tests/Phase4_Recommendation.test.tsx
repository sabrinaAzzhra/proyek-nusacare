import { describe, it, expect } from "vitest";
import { getSmartEngineRepository } from "@/features/smart-engine/repositories";

describe("Phase 4: Smart User Recommendations & Eligibility Safety", () => {
  const smartRepo = getSmartEngineRepository();
  const testUserId = "usr-citizen-01";

  it("provides personalized recommendations across campaigns, opportunities, incidents, and official updates", async () => {
    const recs = await smartRepo.getUserRecommendations(testUserId);
    expect(Array.isArray(recs)).toBe(true);
    expect(recs.length).toBeGreaterThan(0);

    const types = recs.map((r) => r.type);
    expect(types).toContain("CAMPAIGN");
    expect(types).toContain("VOLUNTEER");
    // MANDATORY RELEVANT OFFICIAL UPDATE CHECK:
    expect(types).toContain("UPDATE");
  });

  it("displays transparent relevance explanations for each recommendation", async () => {
    const recs = await smartRepo.getUserRecommendations(testUserId);
    recs.forEach((r) => {
      expect(r.title).toBeDefined();
      expect(r.relevanceReason).toBeDefined();
      expect(r.relevanceReason.length).toBeGreaterThan(5);
      expect(r.targetRoute).toBeDefined();
    });
  });

  it("ensures official update recommendations link to verified incidents, not forum rumors", async () => {
    const recs = await smartRepo.getUserRecommendations(testUserId);
    const updateRecs = recs.filter((r) => r.type === "UPDATE");

    updateRecs.forEach((upd) => {
      expect(upd.targetRoute).toMatch(/^\/app\/incidents\//);
      expect(upd.relevanceReason).toContain("Rilis Resmi");
    });
  });

  it("CRITICAL SAFETY: Prohibits fabricated urgency banners on personalized recommendations", async () => {
    const recs = await smartRepo.getUserRecommendations(testUserId);
    recs.forEach((r) => {
      // Must not use deceitful "URGENT FOR YOU" labels
      expect(r.title).not.toContain("URGENT UNTUK ANDA SENDIRI");
      expect(r.relevanceReason).not.toContain("Sistem memaksa Anda");
    });
  });

  it("removes or marks ineligible recommendations when underlying target is inactive/closed", async () => {
    const recs = await smartRepo.getUserRecommendations(testUserId);
    // All returned recommendations must be eligible
    expect(recs.every((r) => r.isEligible)).toBe(true);
    // No closed/archived items
    recs.forEach((r) => {
      expect(["CLOSED", "ARCHIVED", "COMPLETED"]).not.toContain(r.status);
    });
  });
});

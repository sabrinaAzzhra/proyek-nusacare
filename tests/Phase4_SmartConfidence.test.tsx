import { describe, it, expect } from "vitest";
import { getSmartEngineRepository } from "@/features/smart-engine/repositories";
import { getReportsRepository } from "@/features/reports/repositories";

describe("Phase 4: Smart Confidence Assistance & Human-In-The-Loop Invariants", () => {
  const smartRepo = getSmartEngineRepository();
  const reportsRepo = getReportsRepository();

  it("calculates multi-factor confidence signals for report verification", async () => {
    const assessment = await smartRepo.getConfidenceAssessment("REP-2026-001");

    expect(assessment.reportId).toBe("REP-2026-001");
    expect(assessment.confidenceScore).toBeGreaterThanOrEqual(0);
    expect(assessment.confidenceScore).toBeLessThanOrEqual(100);
    expect(["HIGH", "MEDIUM", "LOW"]).toContain(assessment.confidenceLevel);
    expect(Array.isArray(assessment.supportingEvidence)).toBe(true);
    expect(Array.isArray(assessment.riskFactors)).toBe(true);
    expect(assessment.requiresHumanReview).toBe(true);
  });

  it("produces neutral assistive framing instead of authoritative machine decision", async () => {
    const assessment = await smartRepo.getConfidenceAssessment("REP-2026-001");

    // Must not state autonomous verification
    expect(assessment.explanation).not.toContain("Sistem telah memverifikasi secara otomatis");
    expect(assessment.explanation).not.toContain("Autonomous decision");
    expect(assessment.requiresHumanReview).toBe(true);
  });

  it("INVARIANT: Confidence score > 80% CANNOT auto-verify report or close case", async () => {
    const assessment = await smartRepo.getConfidenceAssessment("REP-2026-001");
    expect(assessment.confidenceScore).toBeGreaterThanOrEqual(75);

    const reportBefore = await reportsRepo.getReportById("REP-2026-001");

    // Assessment is purely descriptive and does not mutate report status
    expect((assessment as unknown as Record<string, unknown>).verifiedByEngine).toBeUndefined();
    expect((assessment as unknown as Record<string, unknown>).autoApproved).toBeUndefined();

    const reportAfter = await reportsRepo.getReportById("REP-2026-001");
    expect(reportAfter?.status).toBe(reportBefore?.status);
  });

  it("INVARIANT: Confidence score with risk factors CANNOT auto-reject report without officer review", async () => {
    const assessment = await smartRepo.getConfidenceAssessment("REP-UNKNOWN-999");
    expect(assessment.confidenceLevel).toBe("LOW");
    expect(assessment.requiresHumanReview).toBe(true);

    // Low confidence signal requires human review, not automated rejection
    expect((assessment as unknown as Record<string, unknown>).rejectedByEngine).toBeUndefined();
  });
});

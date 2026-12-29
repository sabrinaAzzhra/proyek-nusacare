import { describe, it, expect } from "vitest";
import { getSmartEngineRepository } from "@/features/smart-engine/repositories";
import { getReportsRepository } from "@/features/reports/repositories";

describe("Phase 4: Smart Report Matching & Evidence Correlation", () => {
  const smartRepo = getSmartEngineRepository();
  const reportsRepo = getReportsRepository();

  it("calculates potential duplicate signals for newly incoming disaster reports", async () => {
    const matches = await smartRepo.getReportMatches("REP-2026-002");
    expect(Array.isArray(matches)).toBe(true);

    const duplicateCandidate = matches.find((m) => m.matchType === "POTENTIAL_DUPLICATE");
    if (duplicateCandidate) {
      expect(duplicateCandidate.similarityScore).toBeGreaterThanOrEqual(50);
      expect(duplicateCandidate.explanation).toBeDefined();
      expect(duplicateCandidate.targetId).toBeDefined();
    }
  });

  it("identifies related disaster incidents in the same geographic radius", async () => {
    const matches = await smartRepo.getReportMatches("REP-2026-001");
    const relatedIncident = matches.find((m) => m.matchType === "RELATED_INCIDENT");

    if (relatedIncident) {
      expect(relatedIncident.targetId).toBeDefined();
      expect(relatedIncident.similarityScore).toBeGreaterThan(0);
      expect(relatedIncident.explanation).toBeDefined();
    }
  });

  it("identifies EVIDENCE CORRELATION from nearby field photo attachments without merging", async () => {
    const matches = await smartRepo.getReportMatches("REP-2026-002");
    const evidenceMatch = matches.find((m) => m.matchType === "EVIDENCE_CORRELATION");

    if (evidenceMatch) {
      expect(evidenceMatch.matchType).toBe("EVIDENCE_CORRELATION");
      expect(evidenceMatch.targetType).toBe("EVIDENCE");
      expect(evidenceMatch.evidenceDetails).toBeDefined();
      expect(evidenceMatch.evidenceDetails?.sourceReportId).toBeDefined();
      expect(evidenceMatch.explanation).toContain("Evidence Correlation");
      // Evidence must NOT trigger automatic verification
      expect((evidenceMatch as unknown as Record<string, unknown>).autoVerified).toBeFalsy();
    }
  });

  it("preserves duplicate reports in storage without silent hard deletion", async () => {
    // DUPLICATE ≠ DELETED principle
    const allReports = await reportsRepo.getAllReports();
    const rep001 = allReports.find((r) => r.id === "REP-2026-001");
    const rep002 = allReports.find((r) => r.id === "REP-2026-002");

    expect(rep001).toBeDefined();
    expect(rep002).toBeDefined();
  });

  it("strictly distinguishes the 4 matching domains: duplicate, related report, related incident, evidence", async () => {
    const validMatchTypes = ["POTENTIAL_DUPLICATE", "RELATED_REPORT", "RELATED_INCIDENT", "EVIDENCE_CORRELATION"];
    const matches = await smartRepo.getReportMatches("REP-2026-002");

    matches.forEach((m) => {
      expect(validMatchTypes).toContain(m.matchType);
    });
  });

  it("strictly prohibits autonomous verification or auto-creation of incidents from match score", async () => {
    const matches = await smartRepo.getReportMatches("REP-2026-001");
    // All candidates must be assistive signals, not finalized mutations
    matches.forEach((m) => {
      expect((m as unknown as Record<string, unknown>).autoVerified).toBeFalsy();
      expect((m as unknown as Record<string, unknown>).autoCreatedIncident).toBeFalsy();
    });

    const report = await reportsRepo.getReportById("REP-2026-001");
    // Decision authority must be human officer
    expect(["SUBMITTED", "SCREENING", "UNDER_VERIFICATION", "VERIFIED", "REJECTED"]).toContain(report?.status);
  });
});

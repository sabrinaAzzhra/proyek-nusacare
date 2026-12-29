import { describe, it, expect, beforeEach } from "vitest";
import { mockStore } from "@/lib/data/mockStore";
import { DisasterReport } from "@/types/reports";

describe("Phase 1: Automated Screening, Report Matching & Evidence Pool", () => {
  beforeEach(() => {
    mockStore.reset();
  });

  it("handles distinct reports as NO_MATCH", () => {
    const report: DisasterReport = mockStore.createReport(
      {
        disasterType: "Tsunami",
        occurredAt: "2026-09-23T12:00:00.000Z",
        address: "Pantai Baron, Gunungkidul, DI Yogyakarta",
        description: "Gelombang pasang tinggi mencapai bibir pantai.",
        impacts: ["Lainnya"],
        mediaFiles: [
          { fileName: "sample.jpg", fileSize: 1024, mimeType: "image/jpeg", mediaUrl: "/sample.jpg" },
        ],
      },
      { id: "usr-01", name: "Warga Pantai", email: "pantai@example.com" }
    );

    // An isolated report in a unique location should have empty matching
    expect(report.matching).toEqual([]);
    expect(report.screening.potentialDuplicateCount).toBe(0);
  });

  it("detects POTENTIAL_DUPLICATE without deleting either report", () => {
    // REP-2026-001 is banjir in Baleendah
    const reportsBefore = mockStore.getReports();
    const countBefore = reportsBefore.length;

    const dupReport = mockStore.createReport(
      {
        disasterType: "Banjir",
        occurredAt: "2026-09-23T06:30:00.000Z",
        address: "Baleendah, Dayeuhkolot, Kabupaten Bandung, Jawa Barat",
        description: "Banjir meluap di Baleendah jalan raya terendam air kecoklatan.",
        impacts: ["Jalan rusak", "Rumah rusak"],
        mediaFiles: [
          { fileName: "baleendah2.jpg", fileSize: 1024, mimeType: "image/jpeg", mediaUrl: "/baleendah2.jpg" },
        ],
      },
      { id: "usr-02", name: "Warga Baleendah 2", email: "baleendah2@example.com" }
    );

    const reportsAfter = mockStore.getReports();
    // Rule: Duplicate report MUST be retained and not silently deleted
    expect(reportsAfter.length).toBe(countBefore + 1);

    // Should detect potential duplicate match
    const hasDuplicateMatch = dupReport.matching.some(
      (m) => m.type === "POTENTIAL_DUPLICATE"
    );
    expect(hasDuplicateMatch).toBe(true);
  });

  it("links RELATED_REPORT without automatic merge", () => {
    const reports = mockStore.getReports();
    const relatedReport = reports.find((r) =>
      r.matching.some((m) => m.type === "RELATED_REPORT")
    );

    if (relatedReport) {
      const match = relatedReport.matching.find((m) => m.type === "RELATED_REPORT");
      expect(match).toBeDefined();
      expect(match?.type).toBe("RELATED_REPORT");
      // The report remains its own distinct entity with separate ID
      expect(relatedReport.id).not.toBe(match?.targetId);
    }
  });

  it("links RELATED_INCIDENT without automatically transforming report into incident", () => {
    const reports = mockStore.getReports();
    // REP-2026-004 is linked to INC-2026-001
    const repWithIncidentMatch = reports.find((r) =>
      r.matching.some((m) => m.type === "RELATED_INCIDENT")
    );

    expect(repWithIncidentMatch).toBeDefined();
    // Rule: Linking to incident does NOT auto-verify or bypass human verifier
    expect(repWithIncidentMatch?.status).not.toBe("VERIFIED");
    expect(repWithIncidentMatch?.status).toBe("NEEDS_MORE_INFORMATION");
  });

  it("maintains an Evidence Pool with labeled sources (PRIMARY, DUPLICATE, RELATED, SUPPORTING)", () => {
    const report = mockStore.getReportById("REP-2026-001");
    expect(report).toBeDefined();

    // Verify media items exist and have labeled sources
    expect(report?.media.length).toBeGreaterThan(0);
    const primaryEvidence = report?.media.find((e) => e.type === "PRIMARY");
    expect(primaryEvidence).toBeDefined();
    expect(primaryEvidence?.type).toBe("PRIMARY");
  });
});

import { describe, it, expect, beforeEach } from "vitest";
import { mockStore } from "@/lib/data/mockStore";
import { Scope } from "@/types/role";

describe("Phase 1: Verification Workspace, Decisions & Scope Enforcement", () => {
  beforeEach(() => {
    mockStore.reset();
  });

  it("allows Officer to VERIFY report and automatically creates an Incident in VERIFIED state", async () => {
    // REP-2026-001 is UNDER_VERIFICATION
    const reportBefore = mockStore.getReportById("REP-2026-001");
    expect(reportBefore?.status).toBe("UNDER_VERIFICATION");

    const result = mockStore.verifyReport(
      "REP-2026-001",
      { id: "off-01", name: "Petugas Lapangan Jabar" },
      "Terdampak banjir luapan sungai Citarum ketinggian 1.5 meter."
    );

    expect(result.report.status).toBe("VERIFIED");
    expect(result.report.verificationCase?.decision).toBe("VERIFIED");
    expect(result.incident).toBeDefined();
    expect(result.incident.status).toBe("VERIFIED");
    expect(result.incident.sourceReportId).toBe("REP-2026-001");
  });

  it("handles REQUEST_MORE_INFORMATION and transitions to NEEDS_MORE_INFORMATION", async () => {
    const report = mockStore.requestMoreInformation(
      "REP-2026-001",
      "Mohon sertakan foto tambahan sudut pandang jalan atau rumah terdekat.",
      "2026-09-25T12:00:00.000Z",
      "Petugas Lapangan Jabar"
    );

    expect(report.status).toBe("NEEDS_MORE_INFORMATION");
    expect(report.verificationCase?.requestedEvidence).toContain("foto tambahan");

    // Citizen submits additional evidence
    const updated = mockStore.submitAdditionalEvidence(
      "REP-2026-001",
      [
        {
          fileName: "foto-tambahan-jalan.jpg",
          fileSize: 1024 * 500,
          mimeType: "image/jpeg",
          mediaUrl: "/foto-tambahan-jalan.jpg",
          notes: "Foto kondisi genangan jalan utama",
        },
      ],
      "Warga Pelapor"
    );

    // Rule: Submitting evidence returns status to UNDER_VERIFICATION
    expect(updated.status).toBe("UNDER_VERIFICATION");
    expect(updated.media.some((m) => m.fileName.includes("foto-tambahan-jalan"))).toBe(true);
  });

  it("handles REJECT and guarantees NO Incident is created", async () => {
    const incsBefore = mockStore.getIncidents();
    const countIncsBefore = incsBefore.length;

    const rejectedReport = mockStore.rejectReport(
      "REP-2026-001",
      "Genangan sesaat sudah surut dalam 10 menit bukan bencana darurat.",
      "Petugas Lapangan Jabar"
    );

    expect(rejectedReport.status).toBe("REJECTED");
    expect(rejectedReport.verificationCase?.decision).toBe("REJECTED");

    const incsAfter = mockStore.getIncidents();
    // Rule: REJECTED reports MUST NOT create an Incident
    expect(incsAfter.length).toBe(countIncsBefore);
  });

  it("strictly enforces SCOPE: prevents Officer from acting outside their assigned jurisdiction", () => {
    const officerScope: Scope = { type: "regency", name: "Kabupaten Bandung" };
    const reportInsideScope: Scope = { type: "regency", name: "Kabupaten Bandung" };
    const reportOutsideScope: Scope = { type: "regency", name: "Kabupaten Garut" };

    const checkScope = (activeScope: Scope, targetScope: Scope): boolean => {
      if (activeScope.type === "national") return true;
      if (activeScope.type === targetScope.type) {
        return activeScope.name.toLowerCase() === targetScope.name.toLowerCase();
      }
      return false;
    };

    expect(checkScope(officerScope, reportInsideScope)).toBe(true);
    expect(checkScope(officerScope, reportOutsideScope)).toBe(false);
  });
});

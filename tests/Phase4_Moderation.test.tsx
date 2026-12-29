import { describe, it, expect } from "vitest";
import { getForumRepository } from "@/features/forum/repositories";

describe("Phase 4: Forum Content Moderation & Audit Trail", () => {
  const forumRepo = getForumRepository();
  const officer = {
    id: "off-mod-01",
    name: "Petugas Moderasi Posko",
  };

  it("retrieves reports queue for officer review", async () => {
    const reports = await forumRepo.getReports();
    expect(Array.isArray(reports)).toBe(true);
    expect(reports.length).toBeGreaterThan(0);

    const pendingReports = await forumRepo.getReports({ status: "PENDING_REVIEW" });
    expect(pendingReports.every((r) => r.status === "PENDING_REVIEW")).toBe(true);
  });

  it("allows officer to KEEP content when report is dismissed/invalid", async () => {
    const report = await forumRepo.reportContent(
      {
        targetType: "POST",
        targetId: "POST-2026-002",
        reasonCategory: "SPAM",
        reasonDetails: "Tolong dicek apakah ini postingan spam atau bukan.",
      },
      { id: "usr-01", name: "Pelapor Warga" }
    );

    const updatedReport = await forumRepo.moderateContent(
      report.id,
      "KEEP",
      officer,
      "Setelah ditinjau, konten sah merupakan permintaan bantuan logistik dan tidak melanggar ketentuan."
    );

    expect(updatedReport.status).toBe("KEPT");
    expect(updatedReport.moderatorId).toBe(officer.id);
    expect(updatedReport.moderationNote).toContain("tidak melanggar ketentuan");

    // Content should remain published
    const post = await forumRepo.getPostById("POST-2026-002");
    expect(post?.status).toBe("PUBLISHED");
  });

  it("allows officer to HIDE content violating guidelines", async () => {
    const report = await forumRepo.reportContent(
      {
        targetType: "POST",
        targetId: "POST-2026-001",
        reasonCategory: "PANIC_MONGERING",
        reasonDetails: "Menyebarkan kepanikan tanpa konfirmasi data lapangan.",
      },
      { id: "usr-02", name: "Pelapor Warga 2" }
    );

    const updatedReport = await forumRepo.moderateContent(
      report.id,
      "HIDE",
      officer,
      "Disembunyikan sementara menunggu verifikasi teknis tim hidrologi."
    );

    expect(updatedReport.status).toBe("HIDDEN");

    // Post status updated to HIDDEN
    const post = await forumRepo.getPostById("POST-2026-001");
    expect(post?.status).toBe("HIDDEN");
  });

  it("allows officer to REMOVE harmful content without hard deleting data (Zero Silent Deletion)", async () => {
    const report = await forumRepo.reportContent(
      {
        targetType: "POST",
        targetId: "POST-2026-003",
        reasonCategory: "HATE_SPEECH",
        reasonDetails: "Mengandung ujaran kebencian kepada kelompok relawan tertentu.",
      },
      { id: "usr-03", name: "Pelapor Warga 3" }
    );

    const updatedReport = await forumRepo.moderateContent(
      report.id,
      "REMOVE",
      officer,
      "Dihapus permanen dari tayangan publik karena melanggar pedoman komunitas NusaCare pasal 4."
    );

    expect(updatedReport.status).toBe("REMOVED");

    // CRITICAL: Post is marked REMOVED, NOT deleted from database
    const post = await forumRepo.getPostById("POST-2026-003");
    expect(post).toBeDefined();
    expect(post?.status).toBe("REMOVED");

    // Moderation audit log exists and is complete
    const auditLogs = await forumRepo.getModerationAuditLogs(report.id);
    expect(auditLogs.length).toBeGreaterThan(0);
    const log = auditLogs[0];
    expect(log.action).toBe("REMOVE");
    expect(log.moderatorId).toBe(officer.id);
    expect(log.moderatorName).toBe(officer.name);
    expect(log.reason).toContain("Dihapus permanen");
    expect(log.timestamp).toBeDefined();
  });

  it("allows officer to ESCALATE complex report to supervisory team", async () => {
    const report = await forumRepo.reportContent(
      {
        targetType: "COMMENT",
        targetId: "CMT-2026-001",
        reasonCategory: "MISINFORMATION",
        reasonDetails: "Dugaan pelanggaran hukum siber serius.",
      },
      { id: "usr-04", name: "Pelapor Warga 4" }
    );

    const updatedReport = await forumRepo.moderateContent(
      report.id,
      "ESCALATE",
      officer,
      "Dieskalasi ke Tim Advokasi Hukum dan Pimpinan Operasi."
    );

    expect(updatedReport.status).toBe("ESCALATED");
  });
});

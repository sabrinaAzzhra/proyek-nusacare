import { describe, it, expect, beforeEach } from "vitest";
import { mockStore } from "@/lib/data/mockStore";
import { fieldOperationsRepository } from "@/features/field-operations/repositories/fieldOperationsRepository";

describe("Phase 5: Field Operations & Evidence Flow", () => {
  beforeEach(() => {
    mockStore.reset();
  });

  // 15. Create Task
  it("creates a new field operational task linked to an incident", async () => {
    const task = await fieldOperationsRepository.createFieldTask({
      incidentId: "INC-2026-001",
      incidentTitle: "Banjir Luapan Citarum",
      taskType: "VERIFICATION",
      title: "Verifikasi Lapangan Tanggul Jebol",
      description: "Validasi keretakan tanggul di Kampung Bojong Asih",
      assignedActorType: "OFFICER",
      assignedToId: "off-1",
      assignedToName: "Budi Santoso",
      scope: { type: "regency", name: "Kabupaten Bandung" },
      priority: "HIGH",
      dueAt: "2026-09-27T18:00:00Z",
    });

    expect(task.id).toBeDefined();
    expect(task.incidentId).toBe("INC-2026-001");
    expect(task.taskType).toBe("VERIFICATION");
    expect(task.status).toBe("ASSIGNED");
    expect(task.assignedToId).toBe("off-1");
  });

  // 16. Assign Task to Officer or Partner
  it("assigns task to partner preserving actor and organization metadata", async () => {
    const task = await fieldOperationsRepository.createFieldTask({
      incidentId: "INC-2026-001",
      incidentTitle: "Banjir Luapan Citarum",
      taskType: "DISTRIBUTION",
      title: "Distribusi Terpal Posko Pengungsian",
      description: "Penyaluran 50 lembar terpal darurat",
      assignedActorType: "PARTNER",
      assignedToId: "partner-1",
      assignedToName: "PMI Kota Bandung",
      organizationName: "PMI Kota Bandung",
      scope: { type: "regency", name: "Kabupaten Bandung" },
      priority: "HIGH",
    });

    expect(task.assignedToId).toBe("partner-1");
    expect(task.assignedActorType).toBe("PARTNER");
    expect(task.organizationName).toBe("PMI Kota Bandung");
  });

  // 17. Accept Task
  it("allows assigned actor to accept the task transitioning status to ACCEPTED", async () => {
    const tasks = await fieldOperationsRepository.getFieldTasks();
    const task = tasks[0];
    expect(task).toBeDefined();

    const accepted = await fieldOperationsRepository.acceptFieldTask({
      taskId: task.id,
    });

    expect(accepted.status).toBe("ACCEPTED");
    expect(accepted.acceptedAt).toBeDefined();
  });

  // 18. Execute / Upload Evidence & Submit Task
  it("supports submitting completed field work with uploaded photo evidence", async () => {
    const tasks = await fieldOperationsRepository.getFieldTasks();
    const task = tasks[0];

    const submitted = await fieldOperationsRepository.submitFieldTaskReport({
      taskId: task.id,
      findings: "Survei selesai. Jalan desa terputus sepanjang 45 meter. Dibutuhkan alat berat mini.",
      evidence: [
        {
          url: "https://images.unsplash.com/photo-1547683905-f686c993aae5",
          caption: "Dokumentasi timbunan longsor di KM 12",
          mimeType: "image/jpeg",
        },
      ],
    });

    expect(submitted.status).toBe("SUBMITTED");
    expect(submitted.evidence).toHaveLength(1);
    expect(submitted.findings).toContain("Jalan desa terputus");
    expect(submitted.submittedAt).toBeDefined();
  });

  // 19-21. Review Task & Incident Timeline Integration
  it("reviews submitted task and records officer review feedback (review !== final verification)", async () => {
    const tasks = await fieldOperationsRepository.getFieldTasks();
    const task = tasks[0];

    // Submit first
    await fieldOperationsRepository.submitFieldTaskReport({
      taskId: task.id,
      findings: "Kondisi posko terverifikasi aman.",
      evidence: [
        {
          url: "https://example.com/photo.jpg",
          caption: "Kondisi tenda posko",
          mimeType: "image/jpeg",
        },
      ],
    });

    // Review by Officer
    const reviewed = await fieldOperationsRepository.reviewFieldTask({
      taskId: task.id,
      status: "REVIEWED",
      reviewNotes: "Laporan lapangan valid dan data terverifikasi oleh posko induk",
      reviewerId: "off-1",
    });

    expect(reviewed.status).toBe("REVIEWED");
    expect(reviewed.reviewedBy).toBe("off-1");
    expect(reviewed.reviewNotes).toContain("valid");
    expect(reviewed.reviewedAt).toBeDefined();
  });
});

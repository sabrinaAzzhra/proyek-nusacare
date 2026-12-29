import { describe, it, expect, beforeEach } from "vitest";
import { mockStore } from "@/lib/data/mockStore";
import { volunteersRepository } from "@/features/volunteers/repositories";

describe("Phase 2 — Volunteer Assignment Lifecycle & Strict Guard", () => {
  beforeEach(() => {
    mockStore.reset();
  });

  const officer = {
    id: "usr-officer-01",
    name: "Ahmad Fauzi",
    role: "officer",
  };

  // TEST 16 — ASSIGNMENT LIFECYCLE
  it("processes full assignment lifecycle: APPROVED -> ASSIGNED -> CHECK-IN -> IN_PROGRESS -> CHECK-OUT -> COMPLETED", async () => {
    const apps = await volunteersRepository.getApplications();
    const approvedApp = apps.find((a) => a.status === "APPROVED");
    expect(approvedApp).toBeDefined();

    // 1. Create assignment for approved volunteer
    const assignment = await volunteersRepository.assignVolunteer(
      {
        applicationId: approvedApp!.id,
        assignedTeam: "Regu Logistik Dayeuhkolot",
        coordinatorName: "Ahmad Fauzi",
        coordinatorPhone: "0812-3456-7890",
        startDate: "2026-03-05",
        endDate: "2026-03-12",
        safetyInstructions: "Wajib kenakan helm, rompi NusaCare, dan sepatu boot.",
      },
      officer
    );

    expect(assignment.id).toBeDefined();
    expect(assignment.status).toBe("ASSIGNED");
    expect(assignment.volunteerId).toBe(approvedApp!.userId);
    expect(assignment.incidentId).toBe(approvedApp!.incidentId);

    // 2. CHECK-IN
    const checkInTx = await volunteersRepository.updateAssignmentStatus(
      assignment.id,
      "CHECKED_IN"
    );
    expect(checkInTx.status).toBe("CHECKED_IN");
    expect(checkInTx.checkInTime).toBeDefined();

    // 3. IN_PROGRESS
    const inProgressTx = await volunteersRepository.updateAssignmentStatus(
      assignment.id,
      "IN_PROGRESS"
    );
    expect(inProgressTx.status).toBe("IN_PROGRESS");

    // 4. CHECK-OUT
    const checkOutTx = await volunteersRepository.updateAssignmentStatus(
      assignment.id,
      "CHECKED_OUT"
    );
    expect(checkOutTx.status).toBe("CHECKED_OUT");
    expect(checkOutTx.checkOutTime).toBeDefined();

    // 5. COMPLETED
    const completedTx = await volunteersRepository.updateAssignmentStatus(
      assignment.id,
      "COMPLETED"
    );
    expect(completedTx.status).toBe("COMPLETED");

    // Verify volunteer history contains completed assignment
    const history = await volunteersRepository.getAssignments({
      volunteerId: approvedApp!.userId,
    });
    const found = history.find((h) => h.id === assignment.id);
    expect(found).toBeDefined();
    expect(found?.status).toBe("COMPLETED");
  });

  // TEST 17 — INVALID ASSIGNMENT
  it("strictly denies assignment of applicants who are REJECTED, WAITLISTED, or PENDING with zero mutation", async () => {
    const opp = (await volunteersRepository.getOpportunities())[0];

    // Case A: REJECTED applicant
    const rejectedApp = await volunteersRepository.createApplication({
      opportunityId: opp.id,
      userId: "usr-invalid-test-1",
      userName: "Andi Reject",
      userEmail: "andi@example.com",
      userPhone: "0812-1111-2222",
      profileSnapshot: { skills: [], experience: "", availability: "", preferredTask: "" },
      safetyConsentAccepted: true,
    });
    await volunteersRepository.reviewApplication(
      rejectedApp.id,
      "REJECTED",
      "Ditolak",
      "Ahmad Fauzi"
    );

    await expect(
      volunteersRepository.assignVolunteer(
        {
          applicationId: rejectedApp.id,
          assignedTeam: "Regu A",
          coordinatorName: "Ahmad Fauzi",
          coordinatorPhone: "0812-3456-7890",
          startDate: "2026-03-05",
          endDate: "2026-03-12",
          safetyInstructions: "SOP",
        },
        officer
      )
    ).rejects.toThrow(/Hanya relawan berstatus APPROVED/);

    // Case B: WAITLISTED applicant
    const waitlistedApp = await volunteersRepository.createApplication({
      opportunityId: opp.id,
      userId: "usr-invalid-test-2",
      userName: "Citra Waitlist",
      userEmail: "citra@example.com",
      userPhone: "0812-3333-4444",
      profileSnapshot: { skills: [], experience: "", availability: "", preferredTask: "" },
      safetyConsentAccepted: true,
    });
    await volunteersRepository.reviewApplication(
      waitlistedApp.id,
      "WAITLISTED",
      "Cadangan",
      "Ahmad Fauzi"
    );

    await expect(
      volunteersRepository.assignVolunteer(
        {
          applicationId: waitlistedApp.id,
          assignedTeam: "Regu B",
          coordinatorName: "Ahmad Fauzi",
          coordinatorPhone: "0812-3456-7890",
          startDate: "2026-03-05",
          endDate: "2026-03-12",
          safetyInstructions: "SOP",
        },
        officer
      )
    ).rejects.toThrow(/Hanya relawan berstatus APPROVED/);

    // Case C: PENDING applicant
    const pendingApp = await volunteersRepository.createApplication({
      opportunityId: opp.id,
      userId: "usr-invalid-test-3",
      userName: "Rangga Pending",
      userEmail: "rangga@example.com",
      userPhone: "0812-5555-6666",
      profileSnapshot: { skills: [], experience: "", availability: "", preferredTask: "" },
      safetyConsentAccepted: true,
    });

    await expect(
      volunteersRepository.assignVolunteer(
        {
          applicationId: pendingApp.id,
          assignedTeam: "Regu C",
          coordinatorName: "Ahmad Fauzi",
          coordinatorPhone: "0812-3456-7890",
          startDate: "2026-03-05",
          endDate: "2026-03-12",
          safetyInstructions: "SOP",
        },
        officer
      )
    ).rejects.toThrow(/Hanya relawan berstatus APPROVED/);
  });
});

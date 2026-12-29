import { describe, it, expect } from "vitest";
import { getSmartEngineRepository } from "@/features/smart-engine/repositories";
import { getAlertsRepository } from "@/features/alerts/repositories";

describe("Phase 4: Smart Alert Assistance & Strict Non-Autonomous Broadcast Boundary", () => {
  const smartRepo = getSmartEngineRepository();
  const alertsRepo = getAlertsRepository();
  const testIncidentId = "INC-2026-001";

  it("produces candidate alert insights based on critical incident escalation indicators", async () => {
    const insight = await smartRepo.getAlertInsight(testIncidentId);

    expect(insight).toBeDefined();
    expect(insight?.incidentId).toBe(testIncidentId);
    expect(insight?.candidateTitle).toBeDefined();
    expect(insight?.suggestedMessage).toBeDefined();
    expect(insight?.targetArea).toBeDefined();
    expect(["CRITICAL", "HIGH", "MEDIUM", "LOW"]).toContain(insight?.suggestedUrgency);
    expect(insight?.supportingFactors.length).toBeGreaterThan(0);
  });

  it("STRICT BOUNDARY: Smart Disaster Engine NEVER publishes alerts independently", async () => {
    const insight = await smartRepo.getAlertInsight(testIncidentId);

    // Initial generated insight must NEVER be marked published
    expect(insight?.isPublished).toBe(false);

    // Insight object cannot execute broadcast
    expect((insight as unknown as Record<string, unknown>).broadcastImmediately).toBeUndefined();
    expect((insight as unknown as Record<string, unknown>).sentAt).toBeUndefined();

    // The official alert repository must not have an automatically broadcasted alert from this insight
    const allAlerts = await alertsRepo.getAlerts();
    const autoPublished = allAlerts.filter(
      (a) => a.title === insight?.candidateTitle && a.status === "SENT" && !a.sentAt
    );
    expect(autoPublished.length).toBe(0);
  });

  it("requires authorized human officer review to proceed to official alert workflow", async () => {
    const insight = await smartRepo.getAlertInsight(testIncidentId);
    expect(insight).not.toBeNull();

    // Human officer converts insight into alert draft via official workflow
    const officer = {
      id: "off-pusdalops-01",
      name: "Kapten Inf. Wahyu",
    };

    const newDraftAlert = await alertsRepo.createAlert(
      {
        incidentId: insight!.incidentId,
        title: insight!.candidateTitle,
        message: insight!.suggestedMessage,
        targetArea: insight!.targetArea,
        urgency: insight!.suggestedUrgency,
      },
      officer
    );

    expect(newDraftAlert.status).toBe("DRAFT");
    expect(newDraftAlert.authorId).toBe(officer.id);
  });
});

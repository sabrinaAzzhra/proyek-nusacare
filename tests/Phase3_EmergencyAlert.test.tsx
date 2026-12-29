import { describe, it, expect } from "vitest";
import { getAlertsRepository } from "@/features/alerts/repositories";
import { getNotificationRepository } from "@/features/notifications/repositories";
import { CreateEmergencyAlertDTO } from "@/types/alerts";

describe("Phase 3: Emergency Alert Broadcast & Lifecycle", () => {
  const alertsRepo = getAlertsRepository();
  const notifRepo = getNotificationRepository();

  it("creates, approves, broadcasts, and resolves an emergency alert linked to an incident", async () => {
    const dto: CreateEmergencyAlertDTO = {
      incidentId: "INC-2026-001",
      title: "PERINGATAN DINI: SIAGA 1 TANGGUL JEBOL DAYEUHKOLOT",
      message:
        "Tanggul anak sungai Citarum di RW 07 retak parah. Warga bantaran segera evakuasi mandiri ke Gedung Serbaguna Baleendah.",
      targetArea: "Kecamatan Dayeuhkolot & Baleendah, Kab. Bandung",
      urgency: "CRITICAL",
    };

    // 1. Create alert draft
    const alert = await alertsRepo.createAlert(dto, {
      id: "off-01",
      name: "Budi Santoso",
      role: "Komandan Regu Pusdalops",
    });

    expect(alert.id).toContain("ALT-");
    expect(alert.incidentId).toBe("INC-2026-001");
    expect(alert.status).toBe("DRAFT");
    expect(alert.urgency).toBe("CRITICAL");

    // 2. Approve alert
    const approved = await alertsRepo.approveAlert(alert.id, {
      id: "admin-01",
      name: "Kepala Pelaksana BPBD",
    });
    expect(approved.status).toBe("APPROVED");

    // 3. Broadcast / Send alert
    const sent = await alertsRepo.sendAlert(alert.id, {
      id: "off-01",
      name: "Budi Santoso",
    });
    expect(sent.status).toBe("SENT");
    expect(sent.sentAt).toBeDefined();

    // Verify notification delivered with deep link
    const notifs = await notifRepo.getNotifications();
    const alertNotif = notifs.find(
      (n) => (n.sourceType === "alert" || n.sourceType === "emergency_alert") && n.sourceId === alert.id
    );
    expect(alertNotif).toBeDefined();
    expect(alertNotif?.deepLink).toBe(`/app/alerts/${alert.id}`);

    // 4. Resolve alert
    const resolved = await alertsRepo.resolveAlert(
      alert.id,
      "Tanggul darurat berhasil dipasang karung pasir oleh relawan dan TNI. Status kembali Siaga 3.",
      { id: "off-01", name: "Budi Santoso" }
    );
    expect(resolved.status).toBe("RESOLVED");
    expect(resolved.resolutionNote).toContain("Tanggul darurat berhasil dipasang");
  });

  it("records user seen state for emergency alert", async () => {
    const alerts = await alertsRepo.getAlerts();
    expect(alerts.length).toBeGreaterThan(0);

    const firstAlert = alerts[0];
    const seen = await alertsRepo.markAlertSeen(firstAlert.id, "user-citizen-01");
    expect(seen).toBe(true);
  });
});

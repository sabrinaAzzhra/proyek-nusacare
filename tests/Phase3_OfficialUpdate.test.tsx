import { describe, it, expect } from "vitest";
import { getOfficialUpdatesRepository } from "@/features/incidents/repositories";
import { getNotificationRepository } from "@/features/notifications/repositories";
import { CreateOfficialUpdateDTO } from "@/types/updates";

describe("Phase 3: Official Incident Updates", () => {
  const updatesRepo = getOfficialUpdatesRepository();
  const notifRepo = getNotificationRepository();

  it("creates a draft official update and publishes it to the incident timeline", async () => {
    const dto: CreateOfficialUpdateDTO = {
      incidentId: "INC-2026-001",
      title: "Status Ketinggian Muka Air Sungai Citarum Menurun 30cm",
      content:
        "Berdasarkan pengukuran pos duga air Dayeuhkolot pukul 14:00 WIB, debit air mulai surut berkat pengoperasian pompa banjir Bojongsoang.",
      isDraft: true,
      media: ["https://example.com/water-gauge.jpg"],
    };

    const draft = await updatesRepo.createUpdate(dto, {
      id: "off-01",
      name: "Budi Santoso",
      role: "Koordinator Pusdalops BPBD",
    });

    expect(draft.id).toContain("UPD-");
    expect(draft.incidentId).toBe("INC-2026-001");
    expect(draft.status).toBe("DRAFT");
    expect(draft.history.length).toBe(1);
    expect(draft.history[0].action).toBe("Draf dibuat");

    // Publish the update
    const published = await updatesRepo.publishUpdate(
      draft.id,
      { id: "off-01", name: "Budi Santoso", role: "Koordinator Pusdalops BPBD" },
      "Rilis resmi setelah verifikasi pengukuran sensor lapangan"
    );

    expect(published.status).toBe("PUBLISHED");
    expect(published.publishedAt).toBeDefined();
    expect(published.history.length).toBe(2);
    expect(published.history[1].action).toBe("Dipublikasikan resmi");

    // Notification integration verification
    const notifications = await notifRepo.getNotifications();
    const updateNotif = notifications.find(
      (n) => n.sourceType === "incident_update" && n.sourceId === draft.id
    );
    expect(updateNotif).toBeDefined();
    expect(updateNotif?.title).toContain("Update Resmi");
    expect(updateNotif?.deepLink || updateNotif?.targetUrl).toContain(`/app/incidents/${draft.incidentId}`);
  });

  it("filters updates by incident accurately", async () => {
    const list = await updatesRepo.getUpdates("INC-2026-001");
    expect(list.length).toBeGreaterThan(0);
    list.forEach((u) => {
      expect(u.incidentId).toBe("INC-2026-001");
    });
  });
});

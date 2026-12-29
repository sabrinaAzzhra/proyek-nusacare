import { describe, it, expect } from "vitest";
import { getAidRepository } from "@/features/aid/repositories";
import { CreateAidRequestDTO } from "@/types/aid";

describe("Phase 3: Aid Tracking & Fulfillment Timeline", () => {
  const repo = getAidRepository();

  it("progresses fulfillment across all stages and preserves timeline milestone history", async () => {
    // 1. Create and verify
    const dto: CreateAidRequestDTO = {
      incidentId: "INC-2026-001",
      category: "BABY_KIDS_SUPPLIES",
      quantity: 80,
      unit: "Paket Popok & Bubur",
      urgency: "CRITICAL",
      location: "Posko Balita RW 02",
      description: "Kebutuhan balita usia 0-2 tahun",
    };

    const req = await repo.createAidRequest(dto, {
      id: "usr-201",
      name: "Ibu Siti",
      role: "Warga",
    });

    await repo.verifyAidRequest(req.id, { id: "off-01", name: "Officer Budi" });

    // 2. Match
    const matched = await repo.matchAidRequest(
      req.id,
      {
        sourceType: "DONATION_ALLOCATION",
        sourceId: "DON-ALLOC-001",
        sourceName: "Alokasi Donasi Peduli Citarum",
      },
      { id: "off-01", name: "Officer Budi" }
    );
    expect(matched.status).toBe("MATCHED");
    expect(matched.assignedSource?.sourceName).toBe("Alokasi Donasi Peduli Citarum");

    // 3. Assign courier
    const assigned = await repo.assignAidDelivery(
      req.id,
      {
        courierId: "vol-88",
        courierName: "Relawan Logistik Ahmad",
        courierPhone: "08123456789",
        vehicleType: "Pickup 4x4",
      },
      { id: "off-01", name: "Officer Budi" }
    );
    expect(assigned.status).toBe("ASSIGNED");

    // 4. Start delivery
    const inDelivery = await repo.startAidDelivery(req.id, {
      id: "vol-88",
      name: "Relawan Logistik Ahmad",
    });
    expect(inDelivery.status).toBe("IN_DELIVERY");

    // 5. Deliver
    const delivered = await repo.deliverAid(
      req.id,
      "https://example.com/delivery-proof.jpg",
      { id: "vol-88", name: "Relawan Logistik Ahmad" }
    );
    expect(delivered.status).toBe("DELIVERED");

    // 6. Recipient confirms receipt
    const received = await repo.confirmAidReceived(
      req.id,
      { id: "usr-201", name: "Ibu Siti" },
      "Bantuan popok dan bubur bayi telah diterima lengkap oleh posko balita"
    );
    expect(received.status).toBe("RECEIVED");

    // Verify timeline history preservation
    const timeline = await repo.getTrackingTimeline(req.id);
    expect(timeline.length).toBeGreaterThanOrEqual(5);

    const statuses = timeline.map((e) => e.status);
    expect(statuses).toContain("PLANNED");
    expect(statuses).toContain("PREPARING");
    expect(statuses).toContain("IN_TRANSIT");
    expect(statuses).toContain("DELIVERED");
    expect(statuses).toContain("RECEIVED");

    // Ensure earlier timestamps are preserved
    for (let i = 1; i < timeline.length; i++) {
      const prevTime = new Date(timeline[i - 1].timestamp).getTime();
      const currTime = new Date(timeline[i].timestamp).getTime();
      expect(currTime).toBeGreaterThanOrEqual(prevTime);
    }
  });

  it("records ISSUE_REPORTED during delivery without deleting prior milestones", async () => {
    const dto: CreateAidRequestDTO = {
      incidentId: "INC-2026-001",
      category: "CLOTHING_BLANKET",
      quantity: 50,
      unit: "Selimut Tebal",
      urgency: "HIGH",
      location: "Posko Lapangan Futsal",
      description: "Selimut untuk pengungsi malam",
    };

    const req = await repo.createAidRequest(dto, { id: "usr-202", name: "Warga" });
    await repo.verifyAidRequest(req.id, { id: "off-01", name: "Officer" });
    await repo.matchAidRequest(
      req.id,
      { sourceType: "STOCK_GUDANG", sourceName: "Gudang BPBD Soreang" },
      { id: "off-01", name: "Officer" }
    );
    await repo.assignAidDelivery(
      req.id,
      { courierId: "vol-99", courierName: "Relawan Tim B" },
      { id: "off-01", name: "Officer" }
    );
    await repo.startAidDelivery(req.id, { id: "vol-99", name: "Relawan Tim B" });

    // Report issue during transit
    const issueReported = await repo.reportAidIssue(
      req.id,
      "Jembatan akses utama Dayeuhkolot terendam air 1.5 meter, kendaraan putar balik lewat Bojongsoang",
      { id: "vol-99", name: "Relawan Tim B" }
    );
    expect(issueReported.id).toBe(req.id);

    // Verify timeline has ISSUE_REPORTED and all previous events
    const timeline = await repo.getTrackingTimeline(req.id);
    const lastEvent = timeline[timeline.length - 1];
    expect(lastEvent.status).toBe("ISSUE_REPORTED");
    expect(lastEvent.note).toContain("Jembatan akses utama");

    const inTransitEvent = timeline.find((e) => e.status === "IN_TRANSIT");
    expect(inTransitEvent).toBeDefined();
  });
});

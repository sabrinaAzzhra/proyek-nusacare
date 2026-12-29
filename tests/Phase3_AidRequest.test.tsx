import { describe, it, expect, beforeEach } from "vitest";
import { getAidRepository } from "@/features/aid/repositories";
import { CreateAidRequestDTO } from "@/types/aid";

describe("Phase 3: Aid Request Lifecycle & Validation", () => {
  const repo = getAidRepository();

  beforeEach(() => {
    // Reset or use clean mock state if needed
  });

  it("successfully creates an aid request linked to an incident", async () => {
    const dto: CreateAidRequestDTO = {
      incidentId: "INC-2026-001",
      category: "LOGISTICS_MEDIS",
      quantity: 50,
      unit: "Kotak P3K",
      urgency: "HIGH",
      location: "Posko Pengungsian Desa Dayeuhkolot No. 5",
      description: "Dibutuhkan obat diare dan perban steril untuk lansia dan anak-anak",
      attachments: ["https://example.com/p3k-request.jpg"],
    };

    const created = await repo.createAidRequest(dto, {
      id: "usr-101",
      name: "Sabrina Azzahra",
      role: "Warga Terdampak",
    });

    expect(created).toBeDefined();
    expect(created.id).toContain("AID-");
    expect(created.incidentId).toBe("INC-2026-001");
    expect(created.category).toBe("LOGISTICS_MEDIS");
    expect(created.quantity).toBe(50);
    expect(created.unit).toBe("Kotak P3K");
    expect(created.urgency).toBe("HIGH");
    expect(created.status).toBe("SUBMITTED");
    expect(created.requesterId).toBe("usr-101");
  });

  it("allows officer to transition request from SUBMITTED to UNDER_REVIEW then VERIFIED", async () => {
    const dto: CreateAidRequestDTO = {
      incidentId: "INC-2026-001",
      category: "FOOD_BEVERAGE",
      quantity: 100,
      unit: "Paket Nasi Kotak",
      urgency: "CRITICAL",
      location: "Dapur Umum RW 04",
      description: "Kebutuhan makan malam warga evakuasi",
    };

    const req = await repo.createAidRequest(dto, {
      id: "usr-102",
      name: "Pak RW Dedi",
      role: "Perwakilan Warga",
    });

    // 1. Under review
    const reviewed = await repo.reviewAidRequest(req.id, {
      id: "off-01",
      name: "Budi Santoso",
    });
    expect(reviewed.status).toBe("UNDER_REVIEW");

    // 2. Verified
    const verified = await repo.verifyAidRequest(req.id, {
      id: "off-01",
      name: "Budi Santoso",
    });
    expect(verified.status).toBe("VERIFIED");
  });

  it("allows officer to reject aid request with reason", async () => {
    const dto: CreateAidRequestDTO = {
      incidentId: "INC-2026-001",
      category: "SHELTER_EQUIPMENT",
      quantity: 10,
      unit: "Tenda",
      urgency: "LOW",
      location: "Posko Utama",
      description: "Tenda tambahan kantor",
    };

    const req = await repo.createAidRequest(dto, {
      id: "usr-103",
      name: "Pemohon",
    });

    const rejected = await repo.rejectAidRequest(req.id, "Kebutuhan shelter sudah terpenuhi penuh oleh BNPB", {
      id: "off-01",
      name: "Budi Santoso",
    });

    expect(rejected.status).toBe("REJECTED");
    expect(rejected.rejectionReason).toBe("Kebutuhan shelter sudah terpenuhi penuh oleh BNPB");
  });

  it("strictly prevents illegal lifecycle transitions (SUBMITTED -> RECEIVED directly throws error)", async () => {
    const dto: CreateAidRequestDTO = {
      incidentId: "INC-2026-001",
      category: "CLEAN_WATER",
      quantity: 200,
      unit: "Galon Air",
      urgency: "HIGH",
      location: "Posko Air Bersih",
      description: "Air minum",
    };

    const req = await repo.createAidRequest(dto, {
      id: "usr-104",
      name: "Warga",
    });

    // Attempt illegal transition directly to confirm received
    await expect(
      repo.confirmAidReceived(req.id, { id: "usr-104", name: "Warga" }, "Terima kasih")
    ).rejects.toThrow(/Transisi ilegal/i);
  });
});

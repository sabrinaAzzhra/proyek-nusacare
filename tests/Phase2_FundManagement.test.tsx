import { describe, it, expect, beforeEach } from "vitest";
import { mockStore } from "@/lib/data/mockStore";
import { donationsRepository } from "@/features/donations/repositories";

describe("Phase 2 — Fund Management & Financial Integrity", () => {
  beforeEach(() => {
    mockStore.reset();
  });

  const officer = {
    id: "usr-officer-01",
    name: "Ahmad Fauzi",
    role: "officer",
  };

  // TEST 7 — FUND ALLOCATION
  it("allows allocation of collected funds and preserves financial summary invariants", async () => {
    const summaryBefore = await donationsRepository.getFundSummary("CAMP-DON-001");
    expect(summaryBefore.collectedAmount).toBeGreaterThan(0);
    expect(summaryBefore.availableAmount).toBeGreaterThan(0);

    const allocateAmount = 5_000_000;
    expect(allocateAmount).toBeLessThanOrEqual(summaryBefore.availableAmount);

    const allocation = await donationsRepository.createFundAllocation(
      {
        campaignId: "CAMP-DON-001",
        category: "Pangan & Air",
        allocatedAmount: allocateAmount,
        description: "Alokasi tambahan beras dan air mineral posko",
      },
      officer
    );

    expect(allocation.id).toBeDefined();
    expect(allocation.allocatedAmount).toBe(allocateAmount);

    const summaryAfter = await donationsRepository.getFundSummary("CAMP-DON-001");
    expect(summaryAfter.allocatedAmount).toBe(summaryBefore.allocatedAmount + allocateAmount);
    expect(summaryAfter.availableAmount).toBe(summaryBefore.availableAmount - allocateAmount);
  });

  // TEST 8 — FUND OVER-ALLOCATION
  it("denies over-allocation exceeding available collected funds with zero mutation", async () => {
    const summary = await donationsRepository.getFundSummary("CAMP-DON-001");
    const excessiveAmount = summary.availableAmount + 100_000_000;

    await expect(
      donationsRepository.createFundAllocation(
        {
          campaignId: "CAMP-DON-001",
          category: "Pangan & Air",
          allocatedAmount: excessiveAmount,
          description: "Alokasi fiktif melebihi dana tersedia",
        },
        officer
      )
    ).rejects.toThrow(/Alokasi ditolak/);

    // Verify zero mutation
    const summaryAfter = await donationsRepository.getFundSummary("CAMP-DON-001");
    expect(summaryAfter.allocatedAmount).toBe(summary.allocatedAmount);
    expect(summaryAfter.availableAmount).toBe(summary.availableAmount);
  });

  it("enforces fund usage invariants: used amount cannot exceed allocated funds for that category", async () => {
    const allocations = await donationsRepository.getFundAllocations("CAMP-DON-001");
    const panganAllocation = allocations.find((a) => a.category === "Pangan & Air");
    expect(panganAllocation).toBeDefined();

    // 1. Valid usage within allocation
    const usage = await donationsRepository.createFundUsage(
      {
        campaignId: "CAMP-DON-001",
        allocationId: panganAllocation!.id,
        category: "Pangan & Air",
        amount: 2_000_000,
        description: "Pembelian beras 50 karung dan air minum",
        transactionDate: new Date().toISOString(),
      },
      officer
    );

    expect(usage.id).toBeDefined();
    expect(usage.amount).toBe(2_000_000);

    // 2. Excessive usage exceeding total allocation for category
    await expect(
      donationsRepository.createFundUsage(
        {
          campaignId: "CAMP-DON-001",
          allocationId: panganAllocation!.id,
          category: "Pangan & Air",
          amount: 999_000_000,
          description: "Pengeluaran fiktif tanpa alokasi",
          transactionDate: new Date().toISOString(),
        },
        officer
      )
    ).rejects.toThrow(/Pencatatan penggunaan ditolak/);
  });
});

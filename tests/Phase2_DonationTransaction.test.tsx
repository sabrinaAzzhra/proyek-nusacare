import { describe, it, expect, beforeEach } from "vitest";
import { mockStore } from "@/lib/data/mockStore";
import { donationsRepository } from "@/features/donations/repositories";

describe("Phase 2 — Donation Transaction Lifecycle & Invariants", () => {
  beforeEach(() => {
    mockStore.reset();
  });

  // TEST 3 — DONATION TRANSACTION SUCCESS
  it("processes a successful donation transaction from PENDING to PAID and updates collected balance", async () => {
    const campaignBefore = await donationsRepository.getCampaignById("CAMP-DON-001");
    expect(campaignBefore).toBeDefined();
    const initialCollected = campaignBefore!.collectedAmount;

    // 1. Create transaction (starts as PENDING)
    const transaction = await donationsRepository.createTransaction({
      campaignId: "CAMP-DON-001",
      donorId: "usr-citizen-01",
      donorName: "Siti Rahma",
      donorEmail: "siti@example.com",
      amount: 500_000,
      paymentMethod: "QRIS",
      isAnonymous: false,
      message: "Semoga lekas surut",
    });

    expect(transaction.id).toBeDefined();
    expect(transaction.status).toBe("PENDING");
    expect(transaction.amount).toBe(500_000);
    expect(transaction.reference).toBeDefined();

    // In PENDING state, collected amount MUST NOT increase yet
    const campaignPending = await donationsRepository.getCampaignById("CAMP-DON-001");
    expect(campaignPending!.collectedAmount).toBe(initialCollected);

    // 2. Process payment to PAID
    const paidTransaction = await donationsRepository.processPayment(transaction.id, "PAID");
    expect(paidTransaction.status).toBe("PAID");
    expect(paidTransaction.paidAt).toBeDefined();

    // Collected amount MUST now increase by exactly 500_000
    const campaignAfter = await donationsRepository.getCampaignById("CAMP-DON-001");
    expect(campaignAfter!.collectedAmount).toBe(initialCollected + 500_000);

    // Verify user donation history
    const userDonations = await donationsRepository.getTransactions({ donorId: "usr-citizen-01" });
    const foundInHistory = userDonations.find((tx) => tx.id === transaction.id);
    expect(foundInHistory).toBeDefined();
    expect(foundInHistory?.status).toBe("PAID");
  });

  // TEST 4 — DONATION FAILURE
  it("marks failed payment as FAILED and ensures NO increase in collected donation balance", async () => {
    const campaignBefore = await donationsRepository.getCampaignById("CAMP-DON-001");
    const initialCollected = campaignBefore!.collectedAmount;

    const transaction = await donationsRepository.createTransaction({
      campaignId: "CAMP-DON-001",
      donorId: "usr-citizen-02",
      donorName: "Budi Pratama",
      donorEmail: "budi@example.com",
      amount: 1_000_000,
      paymentMethod: "BANK_TRANSFER",
      isAnonymous: false,
    });

    expect(transaction.status).toBe("PENDING");

    // Process payment failure
    const failedTx = await donationsRepository.processPayment(transaction.id, "FAILED");
    expect(failedTx.status).toBe("FAILED");

    // Balance MUST NOT increase
    const campaignAfter = await donationsRepository.getCampaignById("CAMP-DON-001");
    expect(campaignAfter!.collectedAmount).toBe(initialCollected);
  });

  // TEST 5 — DONATION EXPIRED
  it("marks expired payment as EXPIRED and ensures funds are NOT counted as collected", async () => {
    const campaignBefore = await donationsRepository.getCampaignById("CAMP-DON-001");
    const initialCollected = campaignBefore!.collectedAmount;

    const transaction = await donationsRepository.createTransaction({
      campaignId: "CAMP-DON-001",
      donorId: "usr-citizen-03",
      donorName: "Dewi Lestari",
      donorEmail: "dewi@example.com",
      amount: 250_000,
      paymentMethod: "EWALLET",
      isAnonymous: true,
    });

    const expiredTx = await donationsRepository.processPayment(transaction.id, "EXPIRED");
    expect(expiredTx.status).toBe("EXPIRED");

    // Balance MUST remain unchanged
    const campaignAfter = await donationsRepository.getCampaignById("CAMP-DON-001");
    expect(campaignAfter!.collectedAmount).toBe(initialCollected);
  });

  // TEST 6 — DONATION REFUND
  it("represents refunded donation distinctly with status REFUNDED", async () => {
    // 1. Create and pay
    const transaction = await donationsRepository.createTransaction({
      campaignId: "CAMP-DON-001",
      donorId: "usr-citizen-01",
      donorName: "Siti Rahma",
      amount: 300_000,
      paymentMethod: "QRIS",
      isAnonymous: false,
    });
    await donationsRepository.processPayment(transaction.id, "PAID");

    const campaignPaid = await donationsRepository.getCampaignById("CAMP-DON-001");
    const collectedAfterPay = campaignPaid!.collectedAmount;

    // 2. Refund transaction
    const refundedTx = await donationsRepository.processPayment(transaction.id, "REFUNDED");
    expect(refundedTx.status).toBe("REFUNDED");

    // Collected amount adjusts back
    const campaignRefunded = await donationsRepository.getCampaignById("CAMP-DON-001");
    expect(campaignRefunded!.collectedAmount).toBe(collectedAfterPay - 300_000);
  });
});

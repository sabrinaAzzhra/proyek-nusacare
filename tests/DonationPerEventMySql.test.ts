import { describe, it, expect, afterAll } from "vitest";
import { ensureUserSchemaReady } from "@/lib/db/migrations";
import { query } from "@/lib/db/mysql";
import {
  createDonationTransaction,
  DuplicateEventDonationError,
  listDonationCampaigns,
  submitCitizenPaymentConfirmation,
  verifyDonationTransactionByAdminOrOfficer,
} from "@/lib/db/domains/reliefDomain";
import type { AuthenticatedDbUser } from "@/lib/api/http";

function makeTestUser(id: string, name: string, email: string): AuthenticatedDbUser {
  return {
    id,
    name,
    email,
    phone: "08120000000",
    role: "user",
    status: "ACTIVE",
    isActive: true,
    location: "Bandung",
    profileArea: "Jawa Barat",
    bio: "",
    avatarUrl: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    volunteerProfile: {
      skills: [],
      availability: "",
      experience: "",
      preferredTasks: [],
    },
    settings: {},
    permissions: ["campaign.view"],
    scopes: [],
  };
}

describe("MySQL Real Constraint & Concurrency: 1 Account = 1 Donation Per Event", () => {
  const testUserA = makeTestUser("__test_user_sabrina__", "Sabrina Uji", "sabrina.uji@example.test");
  const testUserB = makeTestUser("__test_user_budi__", "Budi Uji", "budi.uji@example.test");

  afterAll(async () => {
    await query(
      "DELETE FROM audit_logs WHERE actor_id IN ('__test_user_sabrina__', '__test_user_budi__', '__test_officer__')"
    );
    await query(
      "DELETE FROM donation_transactions WHERE donor_id IN ('__test_user_sabrina__', '__test_user_budi__')"
    );
  });

  it("applies UNIQUE(donor_id, campaign_id) in MySQL and enforces 1 donation per user per event including concurrency & REJECTED", async () => {
    await ensureUserSchemaReady(true);

    // Verify UNIQUE composite index & verified_at column exist on donation_transactions
    const idxRows = await query<{ Key_name: string }[]>(
      "SHOW INDEX FROM donation_transactions WHERE Key_name = 'uq_donation_user_event'"
    );
    expect(idxRows.length).toBeGreaterThanOrEqual(2); // 2 columns in composite index

    const colRows = await query<{ Field: string }[]>(
      "SHOW COLUMNS FROM donation_transactions LIKE 'verified_at'"
    );
    expect(colRows.length).toBe(1);

    const activeCampaigns = await listDonationCampaigns({ status: "ACTIVE" });
    expect(activeCampaigns.length).toBeGreaterThanOrEqual(3);
    const [campA, campB, campC] = activeCampaigns;

    // Cleanup any leftovers before starting
    await query(
      "DELETE FROM donation_transactions WHERE donor_id IN ('__test_user_sabrina__', '__test_user_budi__')"
    );

    // 1. User A donates to Event A -> succeeds
    const txA = await createDonationTransaction(testUserA, {
      campaignId: campA.id,
      amount: 50000,
      paymentMethod: "QRIS",
    });
    expect(txA?.campaignId).toBe(campA.id);

    // 2. User A tries Event A again -> rejected with DuplicateEventDonationError
    await expect(
      createDonationTransaction(testUserA, {
        campaignId: campA.id,
        amount: 50000,
        paymentMethod: "QRIS",
      })
    ).rejects.toBeInstanceOf(DuplicateEventDonationError);

    // 3. User A donates to Event B -> succeeds
    const txB = await createDonationTransaction(testUserA, {
      campaignId: campB.id,
      amount: 75000,
      paymentMethod: "BCA_VA",
    });
    expect(txB?.campaignId).toBe(campB.id);

    // 4. User B donates to Event A -> succeeds
    const otherTxA = await createDonationTransaction(testUserB, {
      campaignId: campA.id,
      amount: 60000,
      paymentMethod: "QRIS",
    });
    expect(otherTxA?.campaignId).toBe(campA.id);

    // 5. Concurrent requests for User A on Event C -> only 1 succeeds, 1 throws DuplicateEventDonationError
    const concurrent = await Promise.allSettled([
      createDonationTransaction(testUserA, {
        campaignId: campC.id,
        amount: 50000,
        paymentMethod: "QRIS",
      }),
      createDonationTransaction(testUserA, {
        campaignId: campC.id,
        amount: 50000,
        paymentMethod: "QRIS",
      }),
    ]);
    const fulfilled = concurrent.filter((r) => r.status === "fulfilled");
    const rejected = concurrent.filter((r) => r.status === "rejected");
    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    expect((rejected[0] as PromiseRejectedResult).reason).toBeInstanceOf(DuplicateEventDonationError);

    // 6. Real MySQL citizen confirmation sets WAITING_VERIFICATION, then Officer reject -> REJECTED still blocks duplicate
    const createdC = (fulfilled[0] as PromiseFulfilledResult<typeof txA>).value!;
    const waitingC = await submitCitizenPaymentConfirmation(
      createdC.id,
      "/uploads/donations/test_qris_proof.jpg",
      { id: testUserA.id, name: testUserA.name, role: "user" }
    );
    expect(waitingC?.status).toBe("WAITING_VERIFICATION");
    expect(waitingC?.paymentProofUrl).toBe("/uploads/donations/test_qris_proof.jpg");

    const rejectedC = await verifyDonationTransactionByAdminOrOfficer(
      createdC.id,
      { id: "__test_officer__", name: "Petugas Uji", role: "officer" },
      "REJECT",
      "Bukti uji ditolak"
    );
    expect(rejectedC?.status).toBe("REJECTED");
    expect(rejectedC?.verifiedBy).toBe("__test_officer__");
    expect(rejectedC?.verifiedAt).toBeDefined();

    await expect(
      createDonationTransaction(testUserA, {
        campaignId: campC.id,
        amount: 50000,
        paymentMethod: "QRIS",
      })
    ).rejects.toBeInstanceOf(DuplicateEventDonationError);

    // 7. Verify Ponhub QRIS metadata is stored cleanly on QRIS transaction
    expect(txA?.paymentDetails).toMatchObject({
      type: "QRIS",
      merchantName: "BERDONASI DI PONHUB",
      provider: "GoPay Merchant",
      nmid: "ID1026534004290",
    });
  });
});

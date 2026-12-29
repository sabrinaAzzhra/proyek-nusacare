import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const store = vi.hoisted(() => ({
  campaigns: new Map<string, { id: string; title: string; status: string; collectedAmount: number }>(),
  transactions: new Map<
    string,
    {
      id: string;
      campaignId: string;
      campaignTitle: string;
      donorId: string;
      donorName: string;
      donorEmail: string;
      donorPhone?: string;
      amount: number;
      paymentMethod: string;
      status: string;
      isAnonymous: boolean;
      reference: string;
      createdAt: string;
      paidAt?: string;
      verifiedAt?: string;
      proofUrl?: string;
      verificationNote?: string;
      verifiedBy?: string;
      verifiedByName?: string;
    }
  >(),
  auditLogs: [] as Array<Record<string, unknown>>,
  currentUser: null as null | {
    id: string;
    name: string;
    email: string;
    role: string;
  },
}));

vi.mock("@/lib/api/http", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/http")>("@/lib/api/http");
  return {
    ...actual,
    resolveAuthenticatedUser: vi.fn(async () => store.currentUser),
    authorizeDbUser: vi.fn((user: { role?: string }, perm: string) => ({
      allowed: user.role === "admin" || (user.role === "officer" && (perm === "audit.view" || perm === "donation_finance.manage")),
    })),
  };
});

vi.mock("@/lib/db/domains/reliefDomain", () => {
  const PUBLIC_STATUSES = new Set([
    "PENDING",
    "WAITING_VERIFICATION",
    "CONFIRMED",
    "PAID",
    "SUCCESS",
    "ALLOCATED",
    "USED",
    "REPORTED",
  ]);

  class DuplicateEventDonationError extends Error {
    existingTransaction: unknown;
    constructor(existingTransaction: unknown) {
      super("Kamu sudah melakukan donasi untuk event ini.");
      this.name = "DuplicateEventDonationError";
      this.existingTransaction = existingTransaction;
    }
  }

  class InactiveCampaignError extends Error {
    constructor(message?: string) {
      super(message || "Kampanye donasi sudah tidak aktif.");
      this.name = "InactiveCampaignError";
    }
  }

  const findExisting = (donorId: string, campaignId: string, email?: string) => {
    const cleanEmail = (email || "").trim().toLowerCase();
    for (const tx of store.transactions.values()) {
      if (tx.campaignId !== campaignId) continue;
      if (tx.donorId === donorId || (cleanEmail && tx.donorEmail.toLowerCase() === cleanEmail)) {
        return tx;
      }
    }
    return null;
  };

  return {
    DuplicateEventDonationError,
    DuplicateAccountDonationError: DuplicateEventDonationError,
    InactiveCampaignError,
    findDonationForUserAndCampaign: vi.fn(async (userId: string, campaignId: string, email?: string) =>
      findExisting(userId, campaignId, email)
    ),
    listDonationTransactions: vi.fn(async (filters?: { donorId?: string; campaignId?: string; status?: string }) => {
      return Array.from(store.transactions.values()).filter((tx) => {
        if (filters?.donorId && tx.donorId !== filters.donorId) return false;
        if (filters?.campaignId && tx.campaignId !== filters.campaignId) return false;
        if (filters?.status && tx.status !== filters.status) return false;
        return true;
      });
    }),
    listPublicCampaignDonations: vi.fn(async (campaignId: string, viewerUserId?: string) => {
      return Array.from(store.transactions.values())
        .filter((tx) => tx.campaignId === campaignId && PUBLIC_STATUSES.has(tx.status))
        .map((tx) => ({
          ...tx,
          donorEmail: viewerUserId && tx.donorId === viewerUserId ? tx.donorEmail : "",
          donorPhone: viewerUserId && tx.donorId === viewerUserId ? tx.donorPhone : "",
        }));
    }),
    getDonationTransactionById: vi.fn(async (id: string) => store.transactions.get(id) ?? null),
    createDonationTransaction: vi.fn(
      async (
        user: { id: string; name: string; email: string },
        body: { campaignId: string; amount: number; paymentMethod?: string; isAnonymous?: boolean }
      ) => {
        const campaign = store.campaigns.get(body.campaignId);
        if (!campaign) return null;
        if (campaign.status !== "ACTIVE") {
          throw new InactiveCampaignError();
        }
        // Atomic synchronous check simulates UNIQUE(donor_id, campaign_id)
        const existing = findExisting(user.id, campaign.id, user.email);
        if (existing) {
          throw new DuplicateEventDonationError(existing);
        }
        const id = `tx-${store.transactions.size + 1}`;
        const created = {
          id,
          campaignId: campaign.id,
          campaignTitle: campaign.title,
          donorId: user.id,
          donorName: user.name,
          donorEmail: user.email,
          donorPhone: "08123456789",
          amount: body.amount,
          paymentMethod: body.paymentMethod || "QRIS",
          status: "PENDING",
          isAnonymous: Boolean(body.isAnonymous),
          reference: `NC-DON-${id.toUpperCase()}`,
          createdAt: new Date().toISOString(),
        };
        store.transactions.set(id, created);
        return created;
      }
    ),
    confirmDonationTransaction: vi.fn(async (id: string, proofUrl?: string) => {
      const tx = store.transactions.get(id);
      if (!tx) return null;
      const now = new Date().toISOString();
      tx.status = "SUCCESS";
      tx.paidAt = now;
      tx.verifiedAt = now;
      if (proofUrl) tx.proofUrl = proofUrl;
      return tx;
    }),
    submitCitizenPaymentConfirmation: vi.fn(async (id: string, proofUrl?: string) => {
      const tx = store.transactions.get(id);
      if (!tx) return null;
      const effectiveProof = proofUrl || tx.proofUrl;
      if (!effectiveProof) throw new Error("Bukti pembayaran wajib diunggah sebelum konfirmasi.");
      tx.proofUrl = effectiveProof;
      tx.status = "WAITING_VERIFICATION";
      return tx;
    }),
    verifyDonationTransactionByAdminOrOfficer: vi.fn(
      async (
        id: string,
        verifier: { id: string; name: string; role: string },
        decision: "APPROVE" | "REJECT",
        note?: string
      ) => {
        const tx = store.transactions.get(id);
        if (!tx) return null;
        const now = new Date().toISOString();
        tx.verifiedAt = now;
        tx.verifiedBy = verifier.id;
        tx.verifiedByName = verifier.name;
        tx.verificationNote = note;
        tx.status = decision === "APPROVE" ? "SUCCESS" : "REJECTED";
        store.auditLogs.push({
          action: decision === "APPROVE" ? "DONATION_PAYMENT_APPROVED" : "DONATION_PAYMENT_REJECTED",
          objectId: id,
          actorId: verifier.id,
        });
        return tx;
      }
    ),
    attachDonationPaymentProof: vi.fn(async (id: string, proofUrl: string, autoVerify?: boolean) => {
      const tx = store.transactions.get(id);
      if (!tx) return null;
      tx.proofUrl = proofUrl;
      tx.status = autoVerify ? "PAID" : "WAITING_VERIFICATION";
      return tx;
    }),
    cancelDonationTransaction: vi.fn(
      async (id: string, actor?: { id: string; name: string; role: string }, reason?: string) => {
        const tx = store.transactions.get(id);
        if (!tx) return null;
        tx.status = "CANCELLED";
        if (actor) {
          store.auditLogs.push({ action: "DONATION_TRANSACTION_CANCELLED", objectId: id, actorId: actor.id, reason });
        }
        return tx;
      }
    ),
    deleteDonationTransactionByAdmin: vi.fn(
      async (id: string, adminUser: { id: string; name: string; role: string }, reason?: string) => {
        const tx = store.transactions.get(id);
        if (!tx) return null;
        store.transactions.delete(id);
        store.auditLogs.push({ action: "DONATION_TRANSACTION_DELETED", objectId: id, actorId: adminUser.id, reason });
        return tx;
      }
    ),
  };
});

import { GET, POST } from "@/app/api/donations/transactions/route";
import { DELETE as TX_DELETE } from "@/app/api/donations/transactions/[id]/route";
import { POST as TX_CONFIRM } from "@/app/api/donations/transactions/[id]/confirm/route";
import { POST as TX_VERIFY } from "@/app/api/donations/transactions/[id]/verify/route";

describe("Per-Account Per-Event Donation API Contract", () => {
  beforeEach(() => {
    store.campaigns.clear();
    store.transactions.clear();
    store.auditLogs.length = 0;
    store.campaigns.set("event-a", { id: "event-a", title: "Banjir Bandung", status: "ACTIVE", collectedAmount: 0 });
    store.campaigns.set("event-b", { id: "event-b", title: "Gempa Cianjur", status: "ACTIVE", collectedAmount: 0 });
    store.campaigns.set("event-c", { id: "event-c", title: "Erupsi Semeru", status: "ACTIVE", collectedAmount: 0 });
    store.currentUser = {
      id: "usr-sabrina",
      name: "Sabrina",
      email: "sabrina@nusacare.id",
      role: "user",
    };
  });

  it("enforces 1 donation per event (409 DUPLICATE_EVENT_DONATION), allows other events & other users, handles concurrent requests & REJECTED status", async () => {
    // 1. Sabrina donates to Event A -> 201
    const resA1 = await POST(
      new NextRequest("http://localhost:3000/api/donations/transactions", {
        method: "POST",
        body: JSON.stringify({ campaignId: "event-a", amount: 50000, paymentMethod: "QRIS" }),
      })
    );
    expect(resA1.status).toBe(201);

    // 2. Sabrina tries Event A again -> 409 DUPLICATE_EVENT_DONATION
    const resA2 = await POST(
      new NextRequest("http://localhost:3000/api/donations/transactions", {
        method: "POST",
        body: JSON.stringify({ campaignId: "event-a", amount: 50000, paymentMethod: "QRIS" }),
      })
    );
    expect(resA2.status).toBe(409);
    const jsonA2 = await resA2.json();
    expect(jsonA2).toMatchObject({
      success: false,
      message: "Kamu sudah melakukan donasi untuk event ini.",
      code: "DUPLICATE_EVENT_DONATION",
    });

    // 3 & 4. Sabrina donates to Event B and Event C -> both 201
    const resB = await POST(
      new NextRequest("http://localhost:3000/api/donations/transactions", {
        method: "POST",
        body: JSON.stringify({ campaignId: "event-b", amount: 75000, paymentMethod: "BCA_VA" }),
      })
    );
    expect(resB.status).toBe(201);

    const resC = await POST(
      new NextRequest("http://localhost:3000/api/donations/transactions", {
        method: "POST",
        body: JSON.stringify({ campaignId: "event-c", amount: 100000, paymentMethod: "QRIS" }),
      })
    );
    expect(resC.status).toBe(201);

    // 5. Sabrina's full history includes all 3 events
    const histRes = await GET(new NextRequest("http://localhost:3000/api/donations/transactions?mine=true"));
    expect((await histRes.json()).data).toHaveLength(3);

    // 6. Another user donates to Event A -> 201
    store.currentUser = {
      id: "usr-other",
      name: "Budi",
      email: "budi@nusacare.id",
      role: "user",
    };
    const resOtherA = await POST(
      new NextRequest("http://localhost:3000/api/donations/transactions", {
        method: "POST",
        body: JSON.stringify({ campaignId: "event-a", amount: 50000, paymentMethod: "QRIS" }),
      })
    );
    expect(resOtherA.status).toBe(201);

    // 7. Two concurrent requests for same user and same event -> 1 wins (201), 1 gets 409
    const [conc1, conc2] = await Promise.all([
      POST(
        new NextRequest("http://localhost:3000/api/donations/transactions", {
          method: "POST",
          body: JSON.stringify({ campaignId: "event-b", amount: 50000, paymentMethod: "QRIS" }),
        })
      ),
      POST(
        new NextRequest("http://localhost:3000/api/donations/transactions", {
          method: "POST",
          body: JSON.stringify({ campaignId: "event-b", amount: 50000, paymentMethod: "QRIS" }),
        })
      ),
    ]);
    const statuses = [conc1.status, conc2.status].sort();
    expect(statuses).toEqual([201, 409]);

    // 8. REJECTED transaction still blocks donating again to the same event
    const rejRes = await POST(
      new NextRequest("http://localhost:3000/api/donations/transactions", {
        method: "POST",
        body: JSON.stringify({ campaignId: "event-c", amount: 50000, paymentMethod: "QRIS" }),
      })
    );
    const rejId = (await rejRes.json()).data.id as string;
    store.transactions.get(rejId)!.status = "REJECTED";

    const retryRejected = await POST(
      new NextRequest("http://localhost:3000/api/donations/transactions", {
        method: "POST",
        body: JSON.stringify({ campaignId: "event-c", amount: 50000, paymentMethod: "QRIS" }),
      })
    );
    expect(retryRejected.status).toBe(409);

    // Citizen cannot verify (403); proof+confirm transitions to WAITING_VERIFICATION (not SUCCESS)
    const unauthConfirm = await TX_CONFIRM(
      new NextRequest(`http://localhost:3000/api/donations/transactions/${rejId}/confirm`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
      { params: Promise.resolve({ id: rejId }) }
    );
    expect(unauthConfirm.status).toBe(400);

    const confirmRes = await TX_CONFIRM(
      new NextRequest(`http://localhost:3000/api/donations/transactions/${rejId}/confirm`, {
        method: "POST",
        body: JSON.stringify({ proofUrl: "/uploads/donations/bukti.jpg" }),
      }),
      { params: Promise.resolve({ id: rejId }) }
    );
    expect(confirmRes.status).toBe(200);
    expect((await confirmRes.json()).data.status).toBe("WAITING_VERIFICATION");

    const citizenVerify = await TX_VERIFY(
      new NextRequest(`http://localhost:3000/api/donations/transactions/${rejId}/verify`, {
        method: "POST",
        body: JSON.stringify({ decision: "APPROVE" }),
      }),
      { params: Promise.resolve({ id: rejId }) }
    );
    expect(citizenVerify.status).toBe(403);

    store.currentUser = {
      id: "usr-officer",
      name: "Petugas Keuangan",
      email: "officer@nusacare.id",
      role: "officer",
    };
    const officerApprove = await TX_VERIFY(
      new NextRequest(`http://localhost:3000/api/donations/transactions/${rejId}/verify`, {
        method: "POST",
        body: JSON.stringify({ decision: "APPROVE", note: "Valid Ponhub QRIS" }),
      }),
      { params: Promise.resolve({ id: rejId }) }
    );
    expect(officerApprove.status).toBe(200);
    expect((await officerApprove.json()).data.status).toBe("SUCCESS");

    // Admin delete still records audit log & blocks citizen (403)
    store.currentUser = {
      id: "usr-other",
      name: "Budi",
      email: "budi@nusacare.id",
      role: "user",
    };
    const citizenDel = await TX_DELETE(
      new NextRequest(`http://localhost:3000/api/donations/transactions/${rejId}`, { method: "DELETE" }),
      { params: Promise.resolve({ id: rejId }) }
    );
    expect(citizenDel.status).toBe(403);

    store.currentUser = {
      id: "usr-admin",
      name: "Admin NusaCare",
      email: "admin@nusacare.id",
      role: "admin",
    };
    const adminDel = await TX_DELETE(
      new NextRequest(`http://localhost:3000/api/donations/transactions/${rejId}`, {
        method: "DELETE",
        body: JSON.stringify({ reason: "Uji hapus admin" }),
      }),
      { params: Promise.resolve({ id: rejId }) }
    );
    expect(adminDel.status).toBe(200);
    expect(store.auditLogs.some((l) => l.action === "DONATION_TRANSACTION_DELETED" && l.objectId === rejId)).toBe(true);
  });
});

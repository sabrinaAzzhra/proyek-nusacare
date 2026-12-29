import { describe, it, expect, beforeEach } from "vitest";
import { mockStore } from "@/lib/data/mockStore";
import { notificationsRepository } from "@/features/notifications/repositories";
import { NotificationDeliveryService } from "@/features/notifications/services/notificationService";
import { donationsRepository } from "@/features/donations/repositories";

describe("Phase 2 — Notification Center & Delivery Layer", () => {
  beforeEach(() => {
    mockStore.reset();
  });

  // TEST 19 — NOTIFICATION TRIGGER & DEEP-LINK
  it("delivers notification with valid source object reference and deep link when donation succeeds", async () => {
    // 1. User initiates and completes donation
    const transaction = await donationsRepository.createTransaction({
      campaignId: "CAMP-DON-001",
      donorId: "usr-citizen-01",
      donorName: "Siti Rahma",
      amount: 250_000,
      paymentMethod: "QRIS",
      isAnonymous: false,
    });

    const paidTx = await donationsRepository.processPayment(transaction.id, "PAID");

    // 2. Deliver notification via notification service
    const notif = await NotificationDeliveryService.notifyPaymentResult(
      "usr-citizen-01",
      paidTx.id,
      paidTx.campaignTitle,
      paidTx.amount,
      "PAID"
    );

    expect(notif.id).toBeDefined();
    expect(notif.userId).toBe("usr-citizen-01");
    expect(notif.category).toBe("Donation");
    expect(notif.sourceType).toBe("donation");
    expect(notif.sourceId).toBe(paidTx.id);
    expect(notif.deepLink).toBe(`/app/donations/${paidTx.id}`);
    expect(notif.status).toBe("UNREAD");

    // Verify it is in user's notification list
    const userNotifs = await notificationsRepository.getNotifications("usr-citizen-01");
    const found = userNotifs.find((n) => n.id === notif.id);
    expect(found).toBeDefined();
    expect(found?.title).toContain("Pembayaran Donasi Berhasil");
  });

  // TEST 20 — NOTIFICATION ACCESS / PRIVACY BOUNDARY
  it("strictly enforces recipient boundary: User A cannot read or mark User B's notification", async () => {
    // Notification for User B (usr-citizen-02)
    const notifB = await notificationsRepository.createNotification({
      userId: "usr-citizen-02",
      category: "Donation",
      title: "Pemberitahuan Khusus User B",
      message: "Data transaksi rahasia User B",
      sourceType: "donation",
      sourceId: "trx-001",
      deepLink: "/app/activity",
    });

    // User A (usr-citizen-01) attempts to fetch their notifications
    const userANotifs = await notificationsRepository.getNotifications("usr-citizen-01");
    const containsB = userANotifs.some((n) => n.id === notifB.id);
    expect(containsB).toBe(false);

    // If User A attempts to mark User B's notification as read, it should reject with Access Denied
    await expect(
      notificationsRepository.markAsRead(notifB.id, "usr-citizen-01")
    ).rejects.toThrow(/Akses ditolak/);
  });

  // TEST 21 — NOTIFICATION LIFECYCLE & SOURCE PRESERVATION
  it("transitions UNREAD -> READ -> ARCHIVED while preserving underlying business source object intact", async () => {
    const notif = await notificationsRepository.createNotification({
      userId: "usr-citizen-01",
      category: "Volunteer",
      title: "Pendaftaran Relawan Diterima",
      message: "Selamat, Anda dinyatakan lolos seleksi.",
      sourceType: "volunteer_application",
      sourceId: "APP-VOL-001",
      deepLink: "/app/activity?tab=volunteers",
    });

    expect(notif.status).toBe("UNREAD");

    // 1. Transition UNREAD -> READ
    await notificationsRepository.markAsRead(notif.id, "usr-citizen-01");
    const afterReadNotifs = await notificationsRepository.getNotifications("usr-citizen-01");
    const readItem = afterReadNotifs.find((n) => n.id === notif.id);
    expect(readItem?.status).toBe("READ");
    expect(readItem?.readAt).toBeDefined();

    // 2. Transition READ -> ARCHIVED
    await notificationsRepository.archiveNotification(notif.id, "usr-citizen-01");
    const afterArchiveNotifs = await notificationsRepository.getNotifications("usr-citizen-01");
    const archivedItem = afterArchiveNotifs.find((n) => n.id === notif.id);
    expect(archivedItem?.status).toBe("ARCHIVED");

    // 3. Verify underlying business source object was NOT deleted or altered
    const appSource = mockStore.getVolunteerApplicationById("APP-VOL-001");
    expect(appSource).toBeDefined();
    expect(appSource?.id).toBe("APP-VOL-001");
  });
});

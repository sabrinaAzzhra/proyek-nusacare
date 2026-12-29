import { notificationsRepository } from "../repositories";
import { CreateNotificationDTO } from "@/types/notifications";

export class NotificationDeliveryService {
  static async notifyPaymentResult(
    userId: string,
    transactionId: string,
    campaignTitle: string,
    amount: number,
    status: "PAID" | "FAILED" | "EXPIRED" | "REFUNDED" | "CANCELLED"
  ) {
    const formattedAmount = new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount);

    let title = "Status Pembayaran Donasi";
    let message = `Donasi Anda sebesar ${formattedAmount} untuk "${campaignTitle}" telah diperbarui ke status: ${status}.`;

    if (status === "PAID") {
      title = "Pembayaran Donasi Berhasil";
      message = `Terima kasih! Donasi sebesar ${formattedAmount} untuk "${campaignTitle}" telah berhasil diterima.`;
    } else if (status === "FAILED") {
      title = "Pembayaran Donasi Gagal";
      message = `Pembayaran donasi sebesar ${formattedAmount} untuk "${campaignTitle}" gagal. Silakan coba kembali.`;
    } else if (status === "EXPIRED") {
      title = "Pembayaran Donasi Kedaluwarsa";
      message = `Batas waktu pembayaran donasi sebesar ${formattedAmount} telah berakhir.`;
    } else if (status === "REFUNDED") {
      title = "Pengembalian Dana Donasi";
      message = `Dana donasi sebesar ${formattedAmount} untuk "${campaignTitle}" telah dikembalikan.`;
    }

    const dto: CreateNotificationDTO = {
      userId,
      category: "Donation",
      title,
      message,
      sourceType: "donation",
      sourceId: transactionId,
      deepLink: `/app/donations/${transactionId}`,
    };

    return notificationsRepository.createNotification(dto);
  }

  static async notifyVolunteerApplication(
    userId: string,
    applicationId: string,
    opportunityTitle: string,
    status: "SUBMITTED" | "APPROVED" | "REJECTED" | "WAITLISTED"
  ) {
    let title = "Pendaftaran Relawan";
    let message = `Pendaftaran Anda untuk posisi "${opportunityTitle}" sedang diproses.`;

    if (status === "APPROVED") {
      title = "Pendaftaran Relawan Diterima!";
      message = `Selamat! Anda telah disetujui sebagai relawan untuk "${opportunityTitle}". Petugas akan segera memproses penugasan Anda.`;
    } else if (status === "REJECTED") {
      title = "Status Pendaftaran Relawan";
      message = `Mohon maaf, pendaftaran Anda untuk "${opportunityTitle}" belum dapat diterima pada kesempatan ini.`;
    } else if (status === "WAITLISTED") {
      title = "Pendaftaran Dalam Antrean (Waitlist)";
      message = `Posisi "${opportunityTitle}" saat ini penuh. Anda telah dimasukkan ke daftar tunggu cadangan.`;
    }

    const dto: CreateNotificationDTO = {
      userId,
      category: "Volunteer",
      title,
      message,
      sourceType: "volunteer_application",
      sourceId: applicationId,
      deepLink: `/app/volunteer/${applicationId}`,
    };

    return notificationsRepository.createNotification(dto);
  }

  static async notifyVolunteerAssignment(
    userId: string,
    assignmentId: string,
    taskTitle: string,
    location: string,
    startDate: string
  ) {
    const dto: CreateNotificationDTO = {
      userId,
      category: "Assignment",
      title: "Penugasan Relawan Baru",
      message: `Anda memiliki penugasan baru untuk "${taskTitle}" di ${location} mulai ${startDate}. Harap periksa instruksi operasional.`,
      sourceType: "volunteer_assignment",
      sourceId: assignmentId,
      deepLink: `/app/volunteer/${assignmentId}`,
    };

    return notificationsRepository.createNotification(dto);
  }
}
